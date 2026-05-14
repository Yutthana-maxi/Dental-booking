package handlers

import (
	"database/sql"
	"fmt"
	"net/http"

	"github.com/gin-gonic/gin"
)

func GetAppointments(c *gin.Context, db *sql.DB) {
	status := c.Query("status")

	query := `
		SELECT 
			a.app_id,
			COALESCE(a.patient_name, '') as patient_name,
			d.name AS doctor_name,
			s.service_name,
			a.app_date,
			a.start_time,
			a.end_time,
			a.status
		FROM appointments a
		JOIN dentists d ON a.dentist_id = d.dentist_id
		JOIN services s ON a.service_id = s.service_id
	`

	args := []interface{}{}
	if status != "" {
		query += " WHERE a.status = $1"
		args = append(args, status)
	}
	query += " ORDER BY a.app_date DESC, a.start_time DESC"

	rows, err := db.Query(query, args...)
	if err != nil {
		fmt.Println("Query error:", err)
		c.JSON(http.StatusInternalServerError, gin.H{"error": "ไม่สามารถดึงข้อมูลได้"})
		return
	}
	defer rows.Close()

	type AppointmentRow struct {
		ID          string `json:"id"`
		PatientName string `json:"patient_name"`
		DoctorName  string `json:"doctor_name"`
		ServiceName string `json:"service_name"`
		AppDate     string `json:"app_date"`
		StartTime   string `json:"start_time"`
		EndTime     string `json:"end_time"`
		Status      string `json:"status"`
	}

	results := []AppointmentRow{}
	for rows.Next() {
		var row AppointmentRow
		if err := rows.Scan(
			&row.ID, &row.PatientName, &row.DoctorName,
			&row.ServiceName, &row.AppDate, &row.StartTime,
			&row.EndTime, &row.Status,
		); err != nil {
			fmt.Println("Scan error:", err)
			continue
		}
		results = append(results, row)
	}

	c.JSON(http.StatusOK, results)
}

// UpdateAppointmentStatus - PATCH /api/appointments/:id/status
func UpdateAppointmentStatus(c *gin.Context, db *sql.DB) {
	id := c.Param("id")

	var body struct {
		Status string `json:"status" binding:"required"`
	}
	if err := c.ShouldBindJSON(&body); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "ข้อมูลไม่ถูกต้อง"})
		return
	}

	allowed := map[string]bool{"confirmed": true, "cancelled": true, "completed": true}
	if !allowed[body.Status] {
		c.JSON(http.StatusBadRequest, gin.H{"error": "สถานะไม่ถูกต้อง"})
		return
	}

	result, err := db.Exec(
		`UPDATE appointments SET status = $1 WHERE app_id = $2`,
		body.Status, id,
	)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "ไม่สามารถอัปเดตสถานะได้"})
		return
	}

	rows, _ := result.RowsAffected()
	if rows == 0 {
		c.JSON(http.StatusNotFound, gin.H{"error": "ไม่พบนัดหมาย"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "อัปเดตสถานะสำเร็จ"})
}
