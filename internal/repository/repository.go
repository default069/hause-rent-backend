package repository

import (
	"house-rent/internal/models"

	"gorm.io/gorm"
)

type EmployeeRepository struct {
	db * gorm.DB
}

func NewEmployeeRepository(db *gorm.DB) *EmployeeRepository {
	return &EmployeeRepository{db: db}
}

func (r *EmployeeRepository) Create(employee *models.Employees) error{
	return r.db.Create(employee).Error
}