package handler

import (
	"errors"
	"hause-rent/internal/dto"
	"hause-rent/internal/repository"
	"hause-rent/internal/service"
	"log"
	"mime/multipart"
	"net/http"

	"github.com/gin-gonic/gin"
)

type ImageHandler struct {
	service *service.ImageService
}

func NewImageHandler(service *service.ImageService) *ImageHandler {
	return &ImageHandler{service: service}
}

// Import godoc
// @Summary      Загрузить фото по ссылке
// @Description  Скачивает фото, сохраняет в Garage и возвращает адрес на этом сервере.
// @Tags         images
// @Accept       json
// @Produce      json
// @Param        input  body      dto.ImportImageRequest  true  "Ссылка на фото"
// @Success      201    {object}  dto.ImportImageResponse
// @Failure      400    {object}  dto.ErrorResponse
// @Failure      500    {object}  dto.ErrorResponse
// @Router       /image-import [post]
func (h *ImageHandler) Import(c *gin.Context) {
	var req dto.ImportImageRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "url is required"})
		return
	}

	name, err := h.service.Import(c.Request.Context(), req.URL)
	if err != nil {
		if errors.Is(err, service.ErrBadImage) {
			c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
			return
		}
		log.Print(err)
		c.JSON(http.StatusInternalServerError, gin.H{"error": "could not save the image"})
		return
	}
	c.JSON(http.StatusCreated, dto.ImportImageResponse{URL: service.ImagePath + name})
}

// Upload godoc
// @Summary      Загрузить фото файлом
// @Description  Принимает файл с устройства, сохраняет в Garage и возвращает адрес на этом сервере.
// @Tags         images
// @Accept       multipart/form-data
// @Produce      json
// @Param        image  formData  file  true  "JPG, PNG, WEBP или GIF до 5 МБ"
// @Success      201    {object}  dto.ImportImageResponse
// @Failure      400    {object}  dto.ErrorResponse
// @Failure      500    {object}  dto.ErrorResponse
// @Router       /image-upload [post]
func (h *ImageHandler) Upload(c *gin.Context) {
	c.Request.Body = http.MaxBytesReader(c.Writer, c.Request.Body, 6<<20)
	file, err := c.FormFile("image")
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "send a file up to 5 MB in the \"image\" field"})
		return
	}

	paths, err := h.service.UploadFiles(c.Request.Context(), []*multipart.FileHeader{file})
	if err != nil {
		if writeImageError(c, err) {
			return
		}
		log.Print(err)
		c.JSON(http.StatusInternalServerError, gin.H{"error": "could not save the image"})
		return
	}
	c.JSON(http.StatusCreated, dto.ImportImageResponse{URL: paths[0]})
}

// writeImageError answers 400 when the photo sent by the client is wrong.
func writeImageError(c *gin.Context, err error) bool {
	if errors.Is(err, service.ErrBadImage) || errors.Is(err, service.ErrUnknownImage) ||
		errors.Is(err, service.ErrTooManyPhotos) {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return true
	}
	return false
}

// Get godoc
// @Summary      Получить фото
// @Description  Отдаёт фото из Redis, а если его там нет, из Garage.
// @Tags         images
// @Produce      image/jpeg,image/png,image/webp,image/gif
// @Param        name  path      string  true  "Имя файла"
// @Success      200   {file}    file
// @Failure      404   {object}  dto.ErrorResponse
// @Failure      500   {object}  dto.ErrorResponse
// @Router       /images/{name} [get]
func (h *ImageHandler) Get(c *gin.Context) {
	data, hit, err := h.service.Get(c.Request.Context(), c.Param("name"))
	if err != nil {
		if errors.Is(err, repository.ErrImageNotFound) {
			c.JSON(http.StatusNotFound, gin.H{"error": err.Error()})
			return
		}
		log.Print(err)
		c.JSON(http.StatusInternalServerError, gin.H{"error": "could not read the image"})
		return
	}

	cache := "MISS"
	if hit {
		cache = "HIT"
	}
	c.Header("X-Cache", cache)
	c.Header("X-Content-Type-Options", "nosniff")
	// A name always means the same bytes, so browsers and a CDN may keep it for a year.
	c.Header("Cache-Control", "public, max-age=31536000, immutable")
	c.Data(http.StatusOK, http.DetectContentType(data), data)
}
