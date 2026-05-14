package internal

import "time"

type Service struct {
	ID              int     `json:"id"`
	ServiceName     string  `json:"service_name"`
	DurationMinutes int     `json:"duration_minutes"`
	Price           float64 `json:"price"`
}

type Appointment struct {
	ID              int       `json:"id"`
	DoctorID        int       `json:"doctor_id" binding:"required"`
	ServiceID       int       `json:"service_id" binding:"required"`
	PatientName     string    `json:"patient_name" binding:"required"`
	AppointmentTime time.Time `json:"appointment_time" binding:"required"`
	Status          string    `json:"status"`
}
