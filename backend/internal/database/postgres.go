package database

import (
	"database/sql"
	"fmt"
	"log"
	"os"

	_ "github.com/lib/pq"
)

func InitDB() *sql.DB {
	Host := os.Getenv("DB_HOST")
	Port := os.Getenv("DB_PORT")
	User := os.Getenv("DB_USER")
	Password := os.Getenv("DB_PASSWORD")
	Name := os.Getenv("DB_NAME")
	SSLMode := os.Getenv("DB_SSLMODE")

	// Debug logging
	log.Printf("DB_HOST: %s", Host)
	log.Printf("DB_PORT: %s", Port)
	log.Printf("DB_USER: %s", User)
	log.Printf("DB_NAME: %s", Name)
	log.Printf("DB_SSLMODE: %s", SSLMode)

	dsn := fmt.Sprintf("host=%s port=%s user=%s password=%s dbname=%s sslmode=%s",
		Host, Port, User, Password, Name, SSLMode)

	conn, err := sql.Open("postgres", dsn)
	if err != nil {
		panic(fmt.Sprintf("Failed to connect to database: %v", err))
	}
	err = conn.Ping()
	if err != nil {
		log.Fatalf("Failed to ping database: %v", err)
	}
	fmt.Println("Successfully connected to the database")
	return conn
}
