package service

import (
	"context"
	"encoding/json"
	"errors"
	"hause-rent/internal/dto"
	"hause-rent/internal/models"
	"hause-rent/internal/repository"
	"mime/multipart"
	"slices"

	"gorm.io/gorm"
)

type HauseService struct {
	repo   *repository.HauseRepository
	images *ImageService
}

func NewHauseService(repo *repository.HauseRepository, images *ImageService) *HauseService {
	return &HauseService{repo: repo, images: images}
}

var ErrAlreadyExistsHause = errors.New("hause with this login or phone already exists")
var ErrMissingFields = errors.New("reqired fileds are missing")

// Create saves a listing. Photos can be files, paths from /image-upload and
// /image-import, or links; all of them end up in Garage. The first one is the cover.
func (s *HauseService) Create(ctx context.Context, input dto.CreteHouse, files []*multipart.FileHeader) (*models.Hause, error) {
	var refs []string
	if input.Img != "" {
		refs = append(refs, input.Img)
	}
	refs = append(refs, input.Images...)

	if input.Title == "" || input.Price == 0 || input.Room == 0 || len(files)+len(refs) == 0 {
		return nil, ErrMissingFields
	}

	linked, err := s.images.ResolveAll(ctx, refs)
	if err != nil {
		return nil, err
	}
	uploaded, err := s.images.UploadFiles(ctx, files)
	if err != nil {
		return nil, err
	}
	photos := unique(append(uploaded, linked...))
	if len(photos) > MaxPhotos {
		return nil, ErrTooManyPhotos
	}

	hause := &models.Hause{
		Img:          photos[0],
		Images:       photos,
		Room:         input.Room,
		Title:        input.Title,
		Price:        input.Price,
		Descriptions: input.Description,
	}
	if err := s.repo.Create(hause); err != nil {
		if errors.Is(err, gorm.ErrDuplicatedKey) {
			return nil, ErrAlreadyExistsHause
		}
		return nil, err
	}
	return hause, nil
}

func (s *HauseService) GetAll() ([]dto.HauseResponse, error) {
	hauses, err := s.repo.GetAll()
	if err != nil {
		return nil, err
	}
	res := make([]dto.HauseResponse, 0, len(hauses))
	for _, h := range hauses {
		res = append(res, dto.ToHauseResponse(h))
	}
	return res, nil
}

func (s *HauseService) GetByID(id uint) (dto.HauseResponse, error) {
	hs, err := s.repo.GetByID(id)
	if err != nil {
		return dto.HauseResponse{}, err
	}
	return dto.ToHauseResponse(*hs), nil
}

func (s *HauseService) Update(ctx context.Context, id uint, input dto.UpdateHauseRequest) error {
	hauseUpdates := make(map[string]interface{})

	if input.Title != nil {
		hauseUpdates["title"] = *input.Title
	}
	if input.Price != nil {
		hauseUpdates["price"] = *input.Price
	}
	if input.Description != nil {
		hauseUpdates["descriptions"] = *input.Description
	}
	if input.Img != nil || input.Images != nil {
		if err := s.photoUpdates(ctx, id, input, hauseUpdates); err != nil {
			return err
		}
	}

	if len(hauseUpdates) == 0 {
		return ErrNoFields
	}
	return s.repo.Update(id, hauseUpdates)
}

// photoUpdates fills the "img" and "images" columns. "images" replaces the whole
// list; "img" alone replaces only the cover.
func (s *HauseService) photoUpdates(ctx context.Context, id uint, input dto.UpdateHauseRequest, updates map[string]interface{}) error {
	current, err := s.repo.GetByID(id)
	if err != nil {
		return err
	}

	var refs []string
	if input.Img != nil {
		refs = append(refs, *input.Img)
	}
	if input.Images != nil {
		refs = append(refs, *input.Images...)
	}
	if len(refs) == 0 {
		return ErrMissingFields
	}
	photos, err := s.images.ResolveAll(ctx, refs)
	if err != nil {
		return err
	}
	if input.Images == nil {
		for _, old := range current.Images {
			if old != current.Img {
				photos = append(photos, old)
			}
		}
		photos = unique(photos)
	}

	// GORM does not apply the json serializer to a map, so encode the list here.
	list, err := json.Marshal(photos)
	if err != nil {
		return err
	}
	updates["img"] = photos[0]
	updates["images"] = string(list)
	return nil
}

// unique drops repeated paths and keeps the order.
func unique(paths []string) []string {
	result := make([]string, 0, len(paths))
	for _, path := range paths {
		if !slices.Contains(result, path) {
			result = append(result, path)
		}
	}
	return result
}

//delate
func (s *HauseService) Delete(id uint) error{
	return s.repo.Delete(id)
}