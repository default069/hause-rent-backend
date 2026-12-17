package models

import (
	"time"

	"gorm.io/gorm"
)

type Hause struct {
	ID           uint           `gorm:"primaryKey;autoIncrement" json:"id"`
	Title        string         `gorm:"type:varchar(300);not null" json:"title"`
	Price        int            `gorm:"not null" json:"price"`
	Room         int            `gorm:"not null" json:"room"`
	Img          string         `gorm:"type:varchar(300);not null" json:"img"`
	Images       []string       `gorm:"type:text;serializer:json" json:"images"` // all photos, Img is the cover
	Descriptions string         `gorm:"type:varchar(1500);not null" json:"descriptions"`
	
	CretedAt     time.Time      `json:"created_at"`
	UpdatedAt    time.Time      `json:"update_at"`
	DeletedAt    gorm.DeletedAt `gorm:"index" json:"-"`
}
