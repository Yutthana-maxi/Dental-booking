package repository

import (
	"database/sql"
	"dental-booking/internal/model"
)

type DoctorRepository struct {
	db *sql.DB
}

func NewDoctorRepository(db *sql.DB) *DoctorRepository {
	return &DoctorRepository{db: db}
}

type IDoctorRepository interface {
	GetAll() ([]model.Doctor, error)
	GetByID(id string) (*model.Doctor, error)
}

func (r *DoctorRepository) GetAll() ([]model.Doctor, error) {
	rows, err := r.db.Query("SELECT dentist_id, name, specialization, is_active, created_at FROM dentists WHERE is_active = true")
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	doctors := make([]model.Doctor, 0)
	for rows.Next() {
		var doctor model.Doctor
		if err := rows.Scan(&doctor.ID, &doctor.Name, &doctor.Specialty, &doctor.IsActive, &doctor.CreatedAt); err != nil {
			return nil, err
		}
		doctors = append(doctors, doctor)
	}

	if err := rows.Err(); err != nil {
		return nil, err
	}

	return doctors, nil
}

func (r *DoctorRepository) GetByID(id string) (*model.Doctor, error) {
	row := r.db.QueryRow("SELECT dentist_id, name, specialization, is_active, created_at FROM dentists WHERE dentist_id = $1 AND is_active = true", id)
	var doctor model.Doctor
	if err := row.Scan(&doctor.ID, &doctor.Name, &doctor.Specialty, &doctor.IsActive, &doctor.CreatedAt); err != nil {
		if err == sql.ErrNoRows {
			return nil, nil
		}
		return nil, err
	}
	return &doctor, nil
}
