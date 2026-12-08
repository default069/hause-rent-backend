package repository

import (
	"house-rent/internal/models"

	"gorm.io/gorm"
)

type UsersRepository struct {
	db * gorm.DB
}

func NewEmployeeRepository(db *gorm.DB) *UsersRepository {
	return &UsersRepository{db: db}
}

func (r *UsersRepository) Create(employee *models.Users) error{
	return r.db.Create(employee).Error
}