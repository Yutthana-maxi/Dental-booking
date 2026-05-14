package repository

import (
	"database/sql"
	"dental-booking/internal/model"
)

type ServiceRepository struct {
	db *sql.DB
}

func NewRepository(db *sql.DB) *ServiceRepository {
	return &ServiceRepository{db: db}
}

func (r *ServiceRepository) GetAll() ([]model.Service, error) {
	rows, err := r.db.Query("SELECT service_id, service_name, duration_minutes, price FROM services")
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	var services []model.Service
	for rows.Next() {
		var s model.Service
		if err := rows.Scan(&s.ID, &s.ServiceName, &s.DurationMinutes, &s.Price); err != nil {
			return nil, err
		}
		services = append(services, s)
	}
	return services, nil
}
