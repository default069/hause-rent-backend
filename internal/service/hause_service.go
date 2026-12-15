package service

import (
	"errors"
	"hause-rent/internal/dto"
	"hause-rent/internal/models"
	"hause-rent/internal/repository"

	"gorm.io/gorm"
)

type HauseService struct {
	repo *repository.HauseRepository
}

func NewHauseService(repo *repository.HauseRepository) *HauseService {
	return &HauseService{repo: repo}
}

var ErrAlreadyExistsHause = errors.New("hause with this login or phone already exists")

func (s *HauseService) Create(input dto.CreteHouse) (*models.Hause, error) {
	if input.Title == "" || input.Price == 0 || input.Room == 0 || input.Img == "" {
		return nil, errors.New("reqired fileds are missing")
	}

	hause := &models.Hause{
		Img:          input.Img,
		Room:         input.Room,
		Title:        input.Title,
		Price:        input.Price,
		Descriptions: input.Description,
	}
	if err := s.repo.Create(hause); err != nil {
		if errors.Is(err,gorm.ErrDuplicatedKey){
			return nil, ErrAlreadyExistsHause
		}
		return nil, err
	} 
	return hause, nil
}

func (s *HauseService) GetByID(id uint) (dto.HauseResponse, error){
	hs, err := s.repo.GetByID(id)
	if err != nil {
		return dto.HauseResponse{}, err
	}

	return dto.HauseResponse{
		ID: hs.ID,
		Title: hs.Title,
		Price: hs.Price,
		Description: hs.Descriptions,
		Room: hs.Room,
		Img: hs.Img,
	}, nil 
}

func (s *HauseService) Update(id uint, input dto.UpdateHauseRequest) error {
	hauseUpdates := make(map[string]interface{})

	if input.Title != nil {
		hauseUpdates["title"] = *input.Title
	}
	if input.Price != nil {
		hauseUpdates["price"] = *input.Price
	}
	if input.Img != nil {
		hauseUpdates["img"] = *input.Img
	}
	if input.Description != nil {
		hauseUpdates["descriptions"] = *input.Description
	}

	if len(hauseUpdates) == 0 {
		return ErrNoFields
	}
	return s.repo.Update(id, hauseUpdates)
	
}

//delate
func (s *HauseService) Delete(id uint) error{
	return s.repo.Delete(id)
}