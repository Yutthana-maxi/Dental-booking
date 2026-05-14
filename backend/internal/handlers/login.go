package handlers

import (
	"database/sql"
	"log"
	"net/http"
	"os"
	"strings"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/golang-jwt/jwt/v5"
	"golang.org/x/crypto/bcrypt"
)

type LoginInput struct {
	Username string `json:"username" binding:"required"`
	Password string `json:"password" binding:"required"`
}

type AuthClaims struct {
	Role string `json:"role"`
	jwt.RegisteredClaims
}

func shouldUseSecureCookie() bool {
	return strings.EqualFold(os.Getenv("COOKIE_SECURE"), "true") ||
		strings.EqualFold(os.Getenv("APP_ENV"), "production")
}

func Login(db *sql.DB) gin.HandlerFunc {
	return func(c *gin.Context) {
		var input LoginInput
		if err := c.ShouldBindJSON(&input); err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": "กรุณากรอกข้อมูลให้ครบ"})
			return
		}

		jwtKey := []byte(os.Getenv("JWT_SECRET"))
		if len(jwtKey) == 0 {
			log.Println("ERROR: JWT_SECRET is not set in .env")
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Server Configuration Error"})
			return
		}

		var (
			hashedPassword string
			userID         int
			role           string
		)

		query := "SELECT id, password, role FROM users WHERE username = $1"
		err := db.QueryRow(query, strings.TrimSpace(input.Username)).Scan(&userID, &hashedPassword, &role)
		if err != nil {
			if err == sql.ErrNoRows {
				c.JSON(http.StatusUnauthorized, gin.H{"error": "ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง"})
			} else {
				log.Printf("Database Error: %v", err)
				c.JSON(http.StatusInternalServerError, gin.H{"error": "เกิดข้อผิดพลาดภายในระบบ"})
			}
			return
		}

		if err := bcrypt.CompareHashAndPassword(
			[]byte(strings.TrimSpace(hashedPassword)),
			[]byte(strings.TrimSpace(input.Password)),
		); err != nil {
			c.JSON(http.StatusUnauthorized, gin.H{"error": "ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง"})
			return
		}

		expirationTime := time.Now().Add(12 * time.Hour)
		claims := &AuthClaims{
			Role: role,
			RegisteredClaims: jwt.RegisteredClaims{
				Subject:   input.Username,
				ExpiresAt: jwt.NewNumericDate(expirationTime),
				IssuedAt:  jwt.NewNumericDate(time.Now()),
			},
		}

		token := jwt.NewWithClaims(jwt.SigningMethodHS256, claims)
		tokenString, err := token.SignedString(jwtKey)
		if err != nil {
			log.Printf("JWT Creation Error: %v", err)
			c.JSON(http.StatusInternalServerError, gin.H{"error": "ไม่สามารถสร้าง Token ได้"})
			return
		}

		secureCookie := shouldUseSecureCookie()
		c.SetSameSite(http.SameSiteLaxMode)
		c.SetCookie("auth_token", tokenString, int((12 * time.Hour).Seconds()), "/", "", secureCookie, true)

		c.JSON(http.StatusOK, gin.H{
			"message": "เข้าสู่ระบบสำเร็จ",
			"token":   tokenString,
			"role":    role,
		})
	}
}
