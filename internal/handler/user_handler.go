package handler

import (
	"errors"
	"hause-rent/internal/dto"
	"hause-rent/internal/service"
	"net/http"

	"github.com/gin-gonic/gin"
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

//Update user date by id