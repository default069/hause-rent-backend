package dto

import "hause-rent/internal/models"

type ErrorResponse struct {
	Error string `json:"error" example:"invalid user id"`
}

type MessageResponse struct {
	Message string `json:"message" example:"user updated successfully"`
}

type UserDataResponse struct {
	Data models.Users `json:"data"`
}

// В хендлере ключ называется "date" (опечатка), документация описывает фактический ответ.
type HauseDataResponse struct {
	Date models.Hause `json:"date"`
}

type HauseListResponse struct {
	Data []HauseResponse `json:"data"`
}
