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

// Create godoc
// @Summary      Создать пользователя
// @Description  Регистрирует нового пользователя. Логин и телефон должны быть уникальными.
// @Tags         users
// @Accept       json
// @Produce      json
// @Param        input  body      dto.CreateUser  true  "Данные пользователя"
// @Success      201    {object}  dto.UserResponse
// @Failure      400    {object}  dto.ErrorResponse
// @Failure      409    {object}  dto.ErrorResponse
// @Failure      500    {object}  dto.ErrorResponse
// @Router       /user-create [post]
func (h *UserHandler) Create(c *gin.Context) {
	var req dto.CreateUser

	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"error": err.Error(),
		})
		return
	} 
	user, err := h.service.Create(c.Request.Context(), req)
	if err != nil {
		if writeImageError(c, err) {
			return
		}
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
// GetById godoc
// @Summary      Получить пользователя по ID
// @Description  Возвращает пользователя по ID (без пароля).
// @Tags         users
// @Produce      json
// @Param        id   path      int  true  "ID пользователя"
// @Success      200  {object}  dto.UserDataResponse
// @Failure      400  {object}  dto.ErrorResponse
// @Failure      404  {object}  dto.ErrorResponse
// @Failure      500  {object}  dto.ErrorResponse
// @Router       /user/{id} [get]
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
// Update godoc
// @Summary      Обновить пользователя
// @Description  Частичное обновление: передавайте только те поля, которые нужно изменить.
// @Tags         users
// @Accept       json
// @Produce      json
// @Param        id     path      int                    true  "ID пользователя"
// @Param        input  body      dto.UpdateUserRequest  true  "Поля для обновления"
// @Success      200    {object}  dto.MessageResponse
// @Failure      400    {object}  dto.ErrorResponse
// @Failure      404    {object}  dto.ErrorResponse
// @Router       /user-update/{id} [post]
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
	
	if err := h.service.UserUpdate(c.Request.Context(), uint(id), input); err != nil {
		if writeImageError(c, err) {
			return
		}
		if errors.Is(err, gorm.ErrRecordNotFound){
			c.JSON(http.StatusNotFound, gin.H{"error":"user not found",})
			return
		}
		status := http.StatusInternalServerError
		if errors.Is(err, service.ErrNoFields) {
			status = http.StatusBadRequest
		} else if errors.Is(err, gorm.ErrDuplicatedKey) {
			status, err = http.StatusConflict, service.ErrAlreadyExists
		}
		c.JSON(status, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK,gin.H{"message": "user updated successfully",})
}