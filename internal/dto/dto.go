package dto

import "house-rent/internal/models"

type Createemployee struct {
	FullName string `json:"full_name" binding:"required"`
	Phone    string `json:"phone" binding:"required"`
	Login    string `json:"login" binding:"required"`
	Password string `json:"password" binding:"required"`
	Avatar   string `json:"avatar" binding:"required"`
}

type EmployeeResponse struct {
	ID       uint   `json:"id"`
	FullName string `json:"full_name"`
	Phone    string `json:"phone"`
	Role     string `json:"role"`
	Login    string `json:"login"`
	Avatar   string `json:"avatar"`
}

func ToEmployeeResponse(em models.Employees) EmployeeResponse {
	return EmployeeResponse{
		ID:       em.ID,
		Phone:    em.Phone,
		Login:    em.Login,
		Avatar:   em.Avatar,
		FullName: em.FullName,
		Role:     string(em.Role),
	}
}
