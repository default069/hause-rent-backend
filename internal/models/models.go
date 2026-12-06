package models

import (
	"time"

	"gorm.io/gorm"
)

type Role string

const (
	RoleAdmin Role = "admin"
	RoleUser  Role = "user"
)

type Employees struct {
	ID        uint           `gorm:"primaryKey;autoIncrement" json:"id"`
	FullName  string         `gorm:"type:varchar(255);not null" json:"full_name"`
	Phone     string         `gorm:"type:varchar(20);uniqueIndexl;nul null" json:"phone"`
	Login     string         `gorm:"type:varchar(30);uniqueIndexl;nul null" json:"login"`
	Password  string         `gorm:"type:varchar(30);not nul" json:"-"`
	Avatar    string         `gorm:"type:text" json:"avatar"`
	Role      Role           `gorm:"type:varchar(20);not null;default:'user';check:role IN ('admin','user',)" json:"role" `
	IsActive  bool           `gorm:"not null;default:true" json:"is_active"`

	CreatedAt time.Time      `json:"created_at"`
	UpdatedAt time.Time      `json:"updated_at"`
	DeletedAt gorm.DeletedAt `gorm:"index" json:"-"`
}
