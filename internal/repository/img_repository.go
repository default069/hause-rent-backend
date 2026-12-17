package repository

import (
	"bytes"
	"context"
	"errors"
	"fmt"
	"io"
	"log"
	"time"

	"github.com/minio/minio-go/v7"
	"github.com/redis/go-redis/v9"
)

const cacheTTL = 24 * time.Hour

var ErrImageNotFound = errors.New("image not found")

type ImageRepository struct {
	s3     *minio.Client
	bucket string
	rdb    *redis.Client
}

func NewImageRepository(s3 *minio.Client, bucket string, rdb *redis.Client) *ImageRepository {
	return &ImageRepository{s3: s3, bucket: bucket, rdb: rdb}
}

// Save stores the file in Garage.
func (r *ImageRepository) Save(ctx context.Context, name, contentType string, data []byte) error {
	_, err := r.s3.PutObject(ctx, r.bucket, name, bytes.NewReader(data), int64(len(data)),
		minio.PutObjectOptions{ContentType: contentType})
	if err != nil {
		return fmt.Errorf("upload to garage: %w", err)
	}
	return nil
}

// Exists reports whether Garage has a file with this name.
func (r *ImageRepository) Exists(ctx context.Context, name string) (bool, error) {
	_, err := r.s3.StatObject(ctx, r.bucket, name, minio.StatObjectOptions{})
	if err != nil {
		if minio.ToErrorResponse(err).Code == "NoSuchKey" {
			return false, nil
		}
		return false, fmt.Errorf("check in garage: %w", err)
	}
	return true, nil
}

// GetFromStorage reads the file from Garage.
func (r *ImageRepository) GetFromStorage(ctx context.Context, name string) ([]byte, error) {
	object, err := r.s3.GetObject(ctx, r.bucket, name, minio.GetObjectOptions{})
	if err != nil {
		return nil, fmt.Errorf("read from garage: %w", err)
	}
	defer object.Close()

	data, err := io.ReadAll(object)
	if err != nil {
		if minio.ToErrorResponse(err).Code == "NoSuchKey" {
			return nil, ErrImageNotFound
		}
		return nil, fmt.Errorf("read from garage: %w", err)
	}
	return data, nil
}

// GetFromCache reads the file from Redis; false means it is not there.
func (r *ImageRepository) GetFromCache(ctx context.Context, name string) ([]byte, bool) {
	data, err := r.rdb.Get(ctx, "img:"+name).Bytes()
	if err != nil {
		if !errors.Is(err, redis.Nil) {
			log.Printf("redis get: %v", err)
		}
		return nil, false
	}
	return data, true
}

// SaveToCache keeps the file in Redis for 24 hours.
func (r *ImageRepository) SaveToCache(ctx context.Context, name string, data []byte) {
	if err := r.rdb.Set(ctx, "img:"+name, data, cacheTTL).Err(); err != nil {
		log.Printf("redis set: %v", err)
	}
}
