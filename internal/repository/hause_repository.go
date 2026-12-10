package repository

import (
	"hause-rent/internal/models"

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

func (h *HauseRepository)GetByID(id uint) (*models.Hause, error) {
	var hause models.Hause

	if err :=h.db.First(&hause, id).Error; err != nil {
		return nil, err
	}
	return &hause, nil
}
//Update hause date 
func (h *HauseRepository) Update(id uint, updates map[string]interface{}) error{
	return h.db.Model(&models.Hause{}).Where("id == ?", id).Updates(updates).Error
}