package repository

import (
	"hause-rent/internal/models"

	"gorm.io/gorm"
)

type UsersRepository struct {
	db * gorm.DB
}

func NewUserRepository(db *gorm.DB) *UsersRepository {
	return &UsersRepository{db: db}
}

func (r *UsersRepository) Create(user *models.Users) error{
	return r.db.Create(user).Error
}

func (r *UsersRepository) Update(id uint, updates map[string]interface{}) error{
	return r.db.Model(&models.Users{}).Where("id == ?", id).Updates(updates).Error
}