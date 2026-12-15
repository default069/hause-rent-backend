package database

import (
	"fmt"
	"hause-rent/internal/models"
	"log"

	"gorm.io/driver/postgres"
	"gorm.io/gorm"
)

func InitPostgres()(*gorm.DB, error) {
	dsn := "postgres://postgres:1111@localhost:5432/hause_db?sslmode=disable"

	db, err := gorm.Open(postgres.Open(dsn),&gorm.Config{TranslateError: true})
	if err != nil {
		return nil, fmt.Errorf("connected data base: %w",err) 
	}
	if err := db.AutoMigrate(&models.Users{}, &models.Hause{}); err != nil {
		return nil, fmt.Errorf("migrate database: %w", err)
	}
	// One account per login and per phone. Old rows with an empty login are skipped.
	indexes := []string{
		`CREATE UNIQUE INDEX IF NOT EXISTS idx_users_login_unique ON users (login) WHERE login <> '' AND deleted_at IS NULL`,
		`CREATE UNIQUE INDEX IF NOT EXISTS idx_users_phone_unique ON users (phone) WHERE deleted_at IS NULL`,
	}
	for _, query := range indexes {
		if err := db.Exec(query).Error; err != nil {
			// The server still starts; remove the duplicate users and restart.
			log.Printf("unique index not created: %v", err)
		}
	}
	return db, nil
}