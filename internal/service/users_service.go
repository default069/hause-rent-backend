package service

import (
	"errors"
	"house-rent/internal/dto"
	"house-rent/internal/models"
	"house-rent/internal/repository"

	"golang.org/x/crypto/bcrypt"
	"gorm.io/gorm"
)

type EmployeeService struct {
	repo *repository.UsersRepository
}

func NewEmployeeService(repo *repository.UsersRepository) *EmployeeService {
	return &EmployeeService{repo: repo}
}

var ErrAlreadyExists = errors.New("employee with this login or phone already exists")

func (s *EmployeeService) Create(input dto.CreateUser) (*models.Users, error) {
	if input.FullName == "" || input.Password == "" || input.Phone == "" {
		return nil, errors.New("reqired fileds are missing")
	}
	hashedPassword, err := bcrypt.GenerateFromPassword(
		[]byte(input.Password),
		bcrypt.DefaultCost,
	)
	if err != nil {
		return nil, err
	}
	user := &models.Users{
		FullName: input.FullName,
		Password: string(hashedPassword),
		Phone:    input.Phone,
		Avatar:   input.Avatar,
		Role:     models.RoleUser,
	}
	if err := s.repo.Create(user); err != nil {
		if errors.Is(err, gorm.ErrDuplicatedKey){			
		return nil, ErrAlreadyExists
		}
		return nil,err
	}
	return user, nil
}
