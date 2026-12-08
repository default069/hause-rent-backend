package repository

import (
	"house-rent/internal/models"

	"gorm.io/gorm"
)

type HauseRepository struct {
	db * gorm.DB
}

func NewHauseRepository(db *gorm.DB) *HauseRepository {
	return &HauseRepository{db: db}
}

func (h *HauseRepository) Create(hause *models.Hause) error {
	return h.db.Create(hause).Error
}