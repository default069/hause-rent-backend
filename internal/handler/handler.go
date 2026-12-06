package handler

import (
	"errors"
	"house-rent/internal/dto"
	"house-rent/internal/service"
	"net/http"

	"github.com/gin-gonic/gin"
)

type EmployeeHandler struct{
	service * service.EmployeeService
}

func NewEmployeeHandler(service *service.EmployeeService,) *EmployeeHandler {
	return &EmployeeHandler{service: service}
}

func (h *EmployeeHandler) Create(c *gin.Context) {
	var req dto.Createemployee

	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"error": err.Error(),
		})
		return
	} 
	employee, err := h.service.Create(req)
	if err != nil {
		if errors.Is(err, service.ErrAlreadyExists) {
			c.JSON(http.StatusConflict, gin.H{"error": err.Error()})
			return
		}
		c.JSON(http.StatusInternalServerError,gin.H{
			"errro": err.Error(),})
	 	return
	}
	
	c.JSON(http.StatusCreated, dto.ToEmployeeResponse(*employee))
}