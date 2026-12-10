package handler

import (
	"errors"
	"hause-rent/internal/dto"
	"hause-rent/internal/service"
	"net/http"
	"strconv"

	"github.com/gin-gonic/gin"
	"gorm.io/gorm"
)

type HauseHandler struct {
	service *service.HauseService
}

func NewHauseHandler(service service.HauseService) *HauseHandler {
	return &HauseHandler{service: &service}
}

func (h *HauseHandler) Create(c *gin.Context) {
	var req dto.CreteHouse
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"errro": err.Error(),
		})
		return
	}
	hause, err := h.service.Create(req)
	if err != nil {
		if errors.Is(err, service.ErrAlreadyExistsHause) {
			c.JSON(http.StatusConflict, gin.H{"error": err.Error()})
			return
		}
		c.JSON(http.StatusInternalServerError, gin.H{
			"error": err.Error()})
		return
	}
	c.JSON(http.StatusCreated, dto.ToHauseResponse(*hause))
}

//GetById 
func (h *HauseHandler) GetById(c *gin.Context) {
	id, err := strconv.ParseUint(c.Param("id"),10,64)
	if err != nil {
		c.JSON(http.StatusBadRequest,gin.H{"error":"invalid hause id",})
		return
	}
	hause, err := h.service.GetByID(uint(id))
	if err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound){
			c.JSON(http.StatusNotFound,gin.H{"error":"user not found",})
			return
		}
		c.JSON(http.StatusInternalServerError, gin.H{"error":"failed to get user",})
		return
	}
	c.JSON(http.StatusOK, gin.H{"date": hause})
}

//Upate date hause 
func (h *HauseHandler) Update(c *gin.Context) {
	id, err := strconv.ParseUint(c.Param("id"),10,64)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error":err.Error(),})
		return
	}
	var input dto.UpdateHauseRequest

	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest,gin.H{"error":err.Error(),})
		return
	}
	if err := h.service.Update(uint(id), input); err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound){
			c.JSON(http.StatusNotFound, gin.H{"error":"hause not found",})
			return
		}
	}
	c.JSON(http.StatusOK,gin.H{"message":"hause update success",})
}