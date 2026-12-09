package database

import (
	"fmt"
	"hause-rent/internal/models"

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
	return db, nil
}