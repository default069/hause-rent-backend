package handler

import (
	"errors"
	"hause-rent/internal/dto"
	"hause-rent/internal/service"
	"mime/multipart"
	"net/http"
	"strconv"

	"github.com/gin-gonic/gin"
	"github.com/gin-gonic/gin/binding"
	"gorm.io/gorm"
)

type HauseHandler struct {
	service *service.HauseService
}

func NewHauseHandler(service service.HauseService) *HauseHandler {
	return &HauseHandler{service: &service}
}

// Create godoc
// @Summary      Создать дом
// @Description  Создаёт объявление. JSON (img — путь или ссылка) или multipart/form-data (файлы в поле images). Фото сохраняются в Garage.
// @Tags         hause
// @Accept       json,multipart/form-data
// @Produce      json
// @Param        input  body      dto.CreteHouse  true  "Данные дома"
// @Success      201    {object}  dto.HauseResponse
// @Failure      400    {object}  dto.ErrorResponse
// @Failure      409    {object}  dto.ErrorResponse
// @Failure      500    {object}  dto.ErrorResponse
// @Router       /hause-create [post]
func (h *HauseHandler) Create(c *gin.Context) {
	var req dto.CreteHouse
	var files []*multipart.FileHeader

	if c.ContentType() == binding.MIMEMultipartPOSTForm {
		c.Request.Body = http.MaxBytesReader(c.Writer, c.Request.Body, service.MaxPhotos*(5<<20)+(1<<20))
		if err := c.ShouldBindWith(&req, binding.FormMultipart); err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
			return
		}
		form := c.Request.MultipartForm
		files = form.File["images"]
		req.Images = form.Value["img"]
	} else if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	hause, err := h.service.Create(c.Request.Context(), req, files)
	if err != nil {
		if writeImageError(c, err) {
			return
		}
		status := http.StatusInternalServerError
		if errors.Is(err, service.ErrAlreadyExistsHause) {
			status = http.StatusConflict
		} else if errors.Is(err, service.ErrMissingFields) {
			status = http.StatusBadRequest
		}
		c.JSON(status, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusCreated, dto.ToHauseResponse(*hause))
}

// GetAll godoc
// @Summary      Список домов
// @Description  Возвращает все не удалённые дома, новые сначала (ORDER BY id DESC).
// @Tags         hause
// @Produce      json
// @Success      200  {object}  dto.HauseListResponse
// @Failure      500  {object}  dto.ErrorResponse
// @Router       /hauses [get]
func (h *HauseHandler) GetAll(c *gin.Context) {
	hauses, err := h.service.GetAll()
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to get hauses"})
		return
	}
	c.JSON(http.StatusOK, gin.H{"data": hauses})
}

//GetById 
// GetById godoc
// @Summary      Получить дом по ID
// @Description  Возвращает дом по ID. Данные приходят под ключом "date".
// @Tags         hause
// @Produce      json
// @Param        id   path      int  true  "ID дома"
// @Success      200  {object}  dto.HauseDataResponse
// @Failure      400  {object}  dto.ErrorResponse
// @Failure      404  {object}  dto.ErrorResponse
// @Failure      500  {object}  dto.ErrorResponse
// @Router       /hause/{id} [get]
func (h *HauseHandler) GetById(c *gin.Context) {
	id, err := strconv.ParseUint(c.Param("id"),10,64)
	if err != nil {
		c.JSON(http.StatusBadRequest,gin.H{"error":"invalid hause id",})
		return
	}
	hause, err := h.service.GetByID(uint(id))
	if err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound){
			c.JSON(http.StatusNotFound,gin.H{"error":"hause not found",})
			return
		}
		c.JSON(http.StatusInternalServerError, gin.H{"error":"failed to get hause",})
		return
	}
	c.JSON(http.StatusOK, gin.H{"date": hause})
}
//Upate date hause 
// Update godoc
// @Summary      Обновить дом
// @Description  Частичное обновление: передавайте только нужные поля.
// @Tags         hause
// @Accept       json
// @Produce      json
// @Param        id     path      int                     true  "ID дома"
// @Param        input  body      dto.UpdateHauseRequest  true  "Поля для обновления"
// @Success      200    {object}  dto.MessageResponse
// @Failure      400    {object}  dto.ErrorResponse
// @Failure      404    {object}  dto.ErrorResponse
// @Router       /hause-update/{id} [post]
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
	if err := h.service.Update(c.Request.Context(), uint(id), input); err != nil {
		if writeImageError(c, err) {
			return
		}
		if errors.Is(err, gorm.ErrRecordNotFound){
			c.JSON(http.StatusNotFound, gin.H{"error":"hause not found",})
			return
		}
		status := http.StatusInternalServerError
		if errors.Is(err, service.ErrNoFields) || errors.Is(err, service.ErrMissingFields) {
			status = http.StatusBadRequest
		}
		c.JSON(status, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK,gin.H{"message":"hause update success",})
}

//Delete
// Delete godoc
// @Summary      Удалить дом
// @Description  Удаляет запись о доме по его уникальному идентификатору.
// @Tags         hause
// @Produce      json
// @Param        id   path      int  true  "ID дома"
// @Success      200  {object}  dto.MessageResponse
// @Failure      400  {object}  dto.ErrorResponse
// @Failure      404  {object}  dto.ErrorResponse
// @Failure      500  {object}  dto.ErrorResponse
// @Router       /hause/{id} [delete]
func (h *HauseHandler) Delete(c *gin.Context){
	id, err := strconv.ParseUint(c.Param("id"), 10,64)
	if err != nil{
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid house ID",})
		return
	}
	if err := h.service.Delete(uint(id)); err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			c.JSON(http.StatusNotFound,gin.H{"error":"house not found",})
			return
		}
		c.JSON(http.StatusInternalServerError,gin.H{"erro":"faild to delete house",})
		return
	}
	c.JSON(http.StatusOK,gin.H{"message":"house deleted successfully",})
}