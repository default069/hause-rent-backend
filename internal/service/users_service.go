package service

import (
	"context"
	"errors"
	"hause-rent/internal/dto"
	"hause-rent/internal/models"
	"hause-rent/internal/repository"

	"golang.org/x/crypto/bcrypt"
	"gorm.io/gorm"
)

type UserService struct {
	repo   *repository.UsersRepository
	images *ImageService
}

func NewEmployeeService(repo *repository.UsersRepository, images *ImageService) *UserService {
	return &UserService{repo: repo, images: images}
}

var ErrAlreadyExists = errors.New("employee with this login or phone already exists")
var ErrNoFields = errors.New("no fields to update")

func (s *UserService) Create(ctx context.Context, input dto.CreateUser) (*models.Users, error) {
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
	avatar, err := s.images.ResolveAvatar(ctx, input.Avatar)
	if err != nil {
		return nil, err
	}
	user := &models.Users{
		FullName: input.FullName,
		Password: string(hashedPassword),
		Phone:    input.Phone,
		Login:    input.Login,
		Avatar:   avatar,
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

//UpdateUser date
func (s *UserService)UserUpdate(ctx context.Context, id uint, input  dto.UpdateUserRequest) error{
	userUpdates := make(map[string]interface{})

	if input.FullName != nil {
		userUpdates["full_name"] = *input.FullName
	}
	if input.Phone != nil {
		userUpdates["phone"] = *input.Phone
	}
	if input.Password != nil {
		hashed, err := bcrypt.GenerateFromPassword([]byte(*input.Password), bcrypt.DefaultCost)
		if err != nil {
			return err
		}
		userUpdates["password"] = string(hashed)
	}
	if input.Role != nil {
		userUpdates["role"] = *input.Role
	}
	if input.Avatar != nil {
		avatar, err := s.images.ResolveAvatar(ctx, *input.Avatar)
		if err != nil {
			return err
		}
		userUpdates["avatar"] = avatar
	}
	if len(userUpdates) == 0 {
		return ErrNoFields
	}
	return s.repo.Update(id, userUpdates)
}

//get by id user date
func (s *UserService)GetById(id uint)(dto.UserResponse, error){
	us, err := s.repo.GetbyId(id)
	if err != nil {
		return dto.UserResponse{},err
	}
	return dto.UserResponse{
		ID: us.ID,
		FullName: us.FullName,
		Phone: us.Phone,
		Role: string(us.Role),
		Login: us.Login,
		Avatar: us.Avatar,
	},nil
}


//update Profile Avatar photo
func (s *UserService) UpdateProfileAvatar(id uint, input dto.UpdateUserRequest) error{
	updates := make(map[string]interface{})

	if input.Avatar != nil {
		updates["avatar"] = *input.Avatar
	}
	if len(updates) == 0 {
		return errors.New("no fields to update")
	}
	return s.repo.Update(id, updates)
}