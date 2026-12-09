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

type UserHandler struct{
	service * service.UserService
}

func NewUserHandler(service *service.UserService,) *UserHandler {
	return &UserHandler{service: service}
}

func (h *UserHandler) Create(c *gin.Context) {
	var req dto.CreateUser

	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"error": err.Error(),
		})
		return
	} 
	user, err := h.service.Create(req)
	if err != nil {
		if errors.Is(err, service.ErrAlreadyExists) {
			c.JSON(http.StatusConflict, gin.H{"error": err.Error()})
			return
		}
		c.JSON(http.StatusInternalServerError,gin.H{
			"errro": err.Error(),})
	 	return
	}
	
	c.JSON(http.StatusCreated, dto.ToUserResponse(*user))
}

//Get by user date
func(h *UserHandler) GetById(c *gin.Context){
	id,err := strconv.ParseUint(c.Param("id"), 10, 64)
	if err != nil{
		c.JSON(http.StatusBadRequest,gin.H{"error":"invalid user id",})
		return
	}
	user, err := h.service.GetById(uint(id))
	if err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			c.JSON(http.StatusNotFound,gin.H{"error":"user not found",})
			return
		}
		c.JSON(http.StatusInternalServerError, gin.H{"error":"failed to get user",})
		return
	}
	c.JSON(http.StatusOK, gin.H{"data": user})
}

//Update user date by id
func (h *UserHandler) Update(c *gin.Context){
	id, err := strconv.ParseUint(c.Param("id"),10,64)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error":err.Error(),})
		return
	}

	var input dto.UpdateUserRequest

	if err := c.ShouldBindJSON(&input); err != nil{
		c.JSON(http.StatusBadRequest,gin.H{"error": err.Error(),})
		return
	}
	
	if err := h.service.UserUpdate(uint(id), input); err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound){
			c.JSON(http.StatusNotFound, gin.H{"error":"user not found",})
			return
		}
	}
	c.JSON(http.StatusOK,gin.H{"message": "user updated successfully",})
}