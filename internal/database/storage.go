package database

import (
	"errors"
	"fmt"
	"os"

	"github.com/minio/minio-go/v7"
	"github.com/minio/minio-go/v7/pkg/credentials"
	"github.com/redis/go-redis/v9"
)

func env(key, fallback string) string {
	if v := os.Getenv(key); v != "" {
		return v
	}
	return fallback
}

// InitGarage connects to the S3 storage and returns the client and bucket name.
func InitGarage() (*minio.Client, string, error) {
	accessKey := os.Getenv("GARAGE_DEFAULT_ACCESS_KEY")
	secretKey := os.Getenv("GARAGE_DEFAULT_SECRET_KEY")
	if accessKey == "" || secretKey == "" {
		return nil, "", errors.New("GARAGE_DEFAULT_ACCESS_KEY / GARAGE_DEFAULT_SECRET_KEY are not set")
	}

	client, err := minio.New(env("GARAGE_ENDPOINT", "localhost:3900"), &minio.Options{
		Creds:        credentials.NewStaticV4(accessKey, secretKey, ""),
		Secure:       false,
		Region:       "garage", // must match s3_region in garage.toml
		BucketLookup: minio.BucketLookupPath,
	})
	if err != nil {
		return nil, "", fmt.Errorf("garage client: %w", err)
	}
	return client, env("GARAGE_DEFAULT_BUCKET", "images"), nil
}

// InitRedis creates the cache client. The site keeps working if Redis is down.
func InitRedis() *redis.Client {
	return redis.NewClient(&redis.Options{Addr: env("REDIS_ADDR", "localhost:6379")})
}
