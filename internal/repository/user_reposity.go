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
	res := r.db.Model(&models.Users{}).Where("id = ?", id).Updates(updates)
	if res.Error == nil && res.RowsAffected == 0 {
		return gorm.ErrRecordNotFound
	}
	return res.Error
}

func (r *UsersRepository) GetbyId(id uint) (*models.Users, error) {
	var ur  models.Users

	if err := r.db.First(&ur, id).Error; err != nil {
		return nil, err
	}
	return &ur, nil
}