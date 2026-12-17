package dto

import "hause-rent/internal/models"

// CreteHouse is sent as JSON or as multipart/form-data. In multipart the files go
// in the "images" field, and "img" can be repeated for photos already uploaded.
type CreteHouse struct {
	Room        int      `json:"room" form:"room" binding:"required"`
	Price       int      `json:"price" form:"price" binding:"required"`
	Img         string   `json:"img" form:"-"`
	Images      []string `json:"images" form:"-"`
	Title       string   `json:"title" form:"title" binding:"required"`
	Description string   `json:"description" form:"description" binding:"required"`
}
type HauseResponse struct {
	ID          uint   `json:"id"`
	Title       string `json:"title"`
	Price       int    `json:"price"`
	Img         string `json:"img"`
	Room        int    `json:"room"`
	Images      []string `json:"images"`
	Description string `json:"description"`
}

func ToHauseResponse(hause models.Hause) HauseResponse {
	images := hause.Images
	if len(images) == 0 && hause.Img != "" {
		images = []string{hause.Img} // rows created before the "images" column
	}
	return HauseResponse{
		ID:          hause.ID,
		Img:         hause.Img,
		Images:      images,
		Room:        hause.Room,
		Title:       hause.Title,
		Price:       hause.Price,
		Description: hause.Descriptions,
	}
}

// Get Hause by ID
type HauseByID struct {
	ID          *uint   `json:"id"`
	Img         *string `json:"img"`
	Room        *int    `json:"room"`
	Title       *string `json:"title"`
	Price       *int    `json:"price"`
	Description *string `json:"description"`
}

type UpdateHauseRequest struct {
	Img         *string `json:"img"`
	Images      *[]string `json:"images"`
	Title       *string `json:"title"`
	Price       *int    `json:"price"`
	Description *string `json:"description"`
}
