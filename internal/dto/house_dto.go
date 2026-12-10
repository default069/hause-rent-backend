package dto

import "hause-rent/internal/models"

type CreteHouse struct {
	Room        int    `json:"room" binding:"required"`
	Price       int    `json:"price" binding:"required"`
	Img         string `json:"img" binding:"required" `
	Title       string `json:"title" binding:"required"`
	Description string `json:"description" binding:"required"`
}
type HauseResponse struct {
	ID          uint   `json:"id"`
	Title       string `json:"title"`
	Price       int    `json:"price"`
	Img         string `json:"img"`
	Room        int    `json:"room"`
	Description string `json:"description"`
}

func ToHauseResponse(hause models.Hause) HauseResponse {
	return HauseResponse{
		ID:          hause.ID,
		Img:         hause.Img,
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
	Title       *string `json:"title"`
	Price       *int    `json:"price"`
	Description *string `json:"description"`
}
