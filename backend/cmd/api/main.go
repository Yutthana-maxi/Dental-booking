package main

import (
	"dental-booking/internal/database"
	"dental-booking/internal/handlers"
	"dental-booking/internal/repository"
	"dental-booking/middleware"
	"log"
	"os"
	"strings"
	"time"

	"github.com/gin-contrib/cors"
	"github.com/gin-gonic/gin"
	"github.com/joho/godotenv"
)

func main() {
	err := godotenv.Load(".env")
	if err != nil {
		log.Println("Error loading .env file, using default system env")
	}

	db := database.InitDB()
	defer func() {
		if err := db.Close(); err != nil {
			log.Printf("Error closing database: %v", err)
		}
	}()

	if err := database.EnsureDefaultAdmin(db); err != nil {
		log.Fatalf("Failed to seed default admin: %v", err)
	}

	doctorRepo := repository.NewDoctorRepository(db)
	doctorHandler := handlers.NewDoctorHandler(doctorRepo)
	serviceRepo := repository.NewRepository(db)
	serviceHandler := handlers.NewServiceHandler(serviceRepo)
	frontendOrigin := os.Getenv("FRONTEND_ORIGIN")
	if frontendOrigin == "" {
		frontendOrigin = "http://localhost:3000"
	}

	r := gin.Default()
	r.Use(cors.New(cors.Config{
		AllowOrigins:     strings.Split(frontendOrigin, ","),
		AllowMethods:     []string{"GET", "POST", "PATCH", "PUT", "DELETE", "OPTIONS"},
		AllowHeaders:     []string{"Origin", "Content-Type", "Authorization"},
		AllowCredentials: true,
		MaxAge:           12 * time.Hour,
	}))

	api := r.Group("/api")
	{
		api.GET("/ping", func(c *gin.Context) {
			c.JSON(200, gin.H{"message": "Server is running"})
		})

		api.POST("/login", handlers.Login(db))
		api.POST("/logout", handlers.Logout())
		api.POST("/appointment", func(c *gin.Context) {
			handlers.CreateAppointment(c, db)
		})
		api.GET("/doctors", doctorHandler.GetAllDoctors)
		api.GET("/services", serviceHandler.GetAllServices)
	}

	admin := r.Group("/api/admin")
	admin.Use(middleware.AuthRequired())
	{
		admin.GET("/appointments", func(c *gin.Context) {
			handlers.GetAppointments(c, db)
		})
		admin.PATCH("/appointments/:id/status", func(c *gin.Context) {
			handlers.UpdateAppointmentStatus(c, db)
		})
	}

	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}
	log.Printf("Starting server on port %s", port)

	if err := r.Run(":" + port); err != nil {
		log.Fatalf("Failed to run server: %v", err)
	}
}
