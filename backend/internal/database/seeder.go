package database

import (
	"database/sql"
	"log"
	"os"

	"golang.org/x/crypto/bcrypt"
)

func SeedData(db *sql.DB) error {
	services := []struct {
		name     string
		duration int
		price    float64
	}{
		{"เธเธนเธ”เธซเธดเธเธเธนเธ", 45, 1200},
		{"เธเธญเธเธชเธตเธเธฑเธ", 60, 2000},
		{"เธเธถเนเธเน€เธซเธเธทเธญเธ", 30, 800},
	}

	for _, svc := range services {
		query := `INSERT INTO services (service_name, duration_minutes, price)
		          VALUES ($1, $2, $3)`
		_, err := db.Exec(query, svc.name, svc.duration, svc.price)
		if err != nil {
			log.Printf("Service %s already exists or error: %v", svc.name, err)
		}
	}
	log.Println("Seeding completed successfully")
	return nil
}

func EnsureDefaultAdmin(db *sql.DB) error {
	username := os.Getenv("DEFAULT_ADMIN_USERNAME")
	if username == "" {
		log.Println("DEFAULT_ADMIN_USERNAME is not set; skipping automatic admin creation")
		return nil
	}

	password := os.Getenv("DEFAULT_ADMIN_PASSWORD")
	if password == "" {
		log.Println("DEFAULT_ADMIN_PASSWORD is not set; skipping automatic admin creation")
		return nil
	}

	var existingID int
	err := db.QueryRow("SELECT id FROM users WHERE username = $1", username).Scan(&existingID)
	if err == nil {
		log.Printf("Default admin account ready: username=%s", username)
		return nil
	}
	if err != sql.ErrNoRows {
		return err
	}

	hashedPassword, err := bcrypt.GenerateFromPassword([]byte(password), bcrypt.DefaultCost)
	if err != nil {
		return err
	}

	query := `
		INSERT INTO users (username, password, role)
		VALUES ($1, $2, 'doctor')
	`

	if _, err := db.Exec(query, username, string(hashedPassword)); err != nil {
		return err
	}

	log.Printf("Default admin account created: username=%s", username)
	return nil
}
