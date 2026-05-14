package handlers

import (
	"database/sql"
	"net/http"
	"os"

	"github.com/gin-gonic/gin"
	"golang.org/x/crypto/bcrypt"
)

func RegisterAdmin(db *sql.DB) gin.HandlerFunc {
	return func(c *gin.Context) {
		// กั้นชั้นที่ 1: ต้องมี Admin Secret จาก .env ถึงจะสมัครได้
		adminSecret := c.GetHeader("X-Admin-Secret")
		if adminSecret != os.Getenv("ADMIN_REGISTRATION_SECRET") {
			c.JSON(http.StatusForbidden, gin.H{"error": "Unauthorized to create admin"})
			return
		}

		var input struct {
			Username string `json:"username" binding:"required"`
			Password string `json:"password" binding:"required"`
		}

		if err := c.ShouldBindJSON(&input); err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid data"})
			return
		}

		// 2. Hash Password (Senior Level: แยก Function ออกมาเป็น Utility)
		hashedPassword, _ := bcrypt.GenerateFromPassword([]byte(input.Password), 12)

		// 3. Save to DB
		query := "INSERT INTO users (username, password, role) VALUES ($1, $2, 'doctor')"
		_, err := db.Exec(query, input.Username, hashedPassword)

		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Could not create user"})
			return
		}

		c.JSON(http.StatusCreated, gin.H{"message": "Admin created successfully"})
	}
}
