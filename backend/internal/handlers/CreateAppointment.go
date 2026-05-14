package handlers

import (
	"database/sql"
	"fmt"
	"net/http"
	"os"
	"time"

	"github.com/gin-gonic/gin"
)

type AppointmentInput struct {
	DentistID   string `json:"doctor_id" binding:"required"`
	ServiceID   int    `json:"service_id" binding:"required"`
	PatientName string `json:"patient_name" binding:"required"`
	AppDate     string `json:"appointment_time" binding:"required"`
}

func appointmentLocation() *time.Location {
	locationName := os.Getenv("APP_TIMEZONE")
	if locationName == "" {
		locationName = "Asia/Bangkok"
	}

	location, err := time.LoadLocation(locationName)
	if err != nil {
		return time.Local
	}

	return location
}

func parseTime(value string) (time.Time, error) {
	location := appointmentLocation()
	localFormats := []string{
		"2006-01-02 15:04:05",
		"2006-01-02 15:04",
		"2006-01-02T15:04:05",
		"2006-01-02T15:04",
	}
	for _, format := range localFormats {
		if t, err := time.ParseInLocation(format, value, location); err == nil {
			return t, nil
		}
	}

	timezoneFormats := []string{
		time.RFC3339,
		"2006-01-02T15:04:05Z07:00",
	}
	for _, format := range timezoneFormats {
		if t, err := time.Parse(format, value); err == nil {
			return t.In(location), nil
		}
	}

	return time.Time{}, fmt.Errorf("invalid time format: %s", value)
}

func CreateAppointment(c *gin.Context, db *sql.DB) {
	var input AppointmentInput
	if err := c.ShouldBindJSON(&input); err != nil {
		fmt.Println("Bind error:", err)
		c.JSON(http.StatusBadRequest, gin.H{"error": "ข้อมูลไม่ถูกต้อง"})
		return
	}

	fmt.Println("Received appointment_time:", input.AppDate)

	appTime, err := parseTime(input.AppDate)
	if err != nil {
		fmt.Println("Parse error:", err)
		c.JSON(http.StatusBadRequest, gin.H{"error": "รูปแบบวันที่ไม่ถูกต้อง"})
		return
	}

	if appTime.Before(time.Now().In(appointmentLocation())) {
		c.JSON(http.StatusBadRequest, gin.H{"error": "ไม่สามารถจองวันย้อนหลังได้"})
		return
	}

	appDate := appTime.Format("2006-01-02")
	startTime := appTime.Format("15:04:05")

	var duration int
	err = db.QueryRow(`SELECT duration_minutes FROM services WHERE service_id = $1`,
		input.ServiceID).Scan(&duration)
	if err != nil {
		fmt.Println("Service error:", err)
		c.JSON(http.StatusBadRequest, gin.H{"error": "ไม่พบบริการที่เลือก"})
		return
	}
	endTime := appTime.Add(time.Duration(duration) * time.Minute).Format("15:04:05")

	var exists bool
	err = db.QueryRow(`
		SELECT EXISTS(
			SELECT 1 FROM appointments 
			WHERE dentist_id = $1
				AND app_date = $2
				AND status <> 'cancelled'
				AND $3::time < end_time
				AND $4::time > start_time
		)`, input.DentistID, appDate, startTime, endTime).Scan(&exists)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Database error"})
		return
	}
	if exists {
		c.JSON(http.StatusConflict, gin.H{"error": "คุณหมอมีนัดหมายในเวลานี้แล้ว"})
		return
	}

	// ← เพิ่ม patient_name เข้าไปใน INSERT
	queryInsert := `
		INSERT INTO appointments (dentist_id, service_id, patient_name, app_date, start_time, end_time, status)
		VALUES ($1, $2, $3, $4, $5, $6, 'pending') RETURNING app_id`

	var newID string
	err = db.QueryRow(queryInsert,
		input.DentistID, input.ServiceID, input.PatientName,
		appDate, startTime, endTime).Scan(&newID)
	if err != nil {
		fmt.Println("Insert error:", err)
		c.JSON(http.StatusInternalServerError, gin.H{"error": "ไม่สามารถบันทึกการจองได้"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "จองนัดหมายสำเร็จ", "booking_id": newID})
}
