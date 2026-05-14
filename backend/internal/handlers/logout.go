package handlers

import (
	"net/http"

	"github.com/gin-gonic/gin"
)

func Logout() gin.HandlerFunc {
	return func(c *gin.Context) {
		c.SetSameSite(http.SameSiteLaxMode)
		c.SetCookie("auth_token", "", -1, "/", "", shouldUseSecureCookie(), true)
		c.JSON(http.StatusOK, gin.H{"message": "ออกจากระบบสำเร็จ"})
	}
}
