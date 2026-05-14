package handlers

import (
	"dental-booking/internal/repository"
	"net/http"

	"github.com/gin-gonic/gin"
)

type DoctorHandler struct {
	repo repository.IDoctorRepository
}

func NewDoctorHandler(repo repository.IDoctorRepository) *DoctorHandler {
	return &DoctorHandler{repo: repo}
}

func (h *DoctorHandler) GetAllDoctors(c *gin.Context) {
	doctors, err := h.repo.GetAll()
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to retrieve doctors"})
		return
	}
	c.JSON(http.StatusOK, doctors)
}
