package dto

import "hause-rent/internal/models"

type CreateUser struct {
	FullName string `json:"full_name" binding:"required"`
	Phone    string `json:"phone" binding:"required"`
	Login    string `json:"login" binding:"required"`
	Password string `json:"password" binding:"required"`
	Avatar   string `json:"avatar" binding:"required"`
}

type UserResponse struct {
	ID       uint   `json:"id"`
	FullName string `json:"full_name"`
	Phone    string `json:"phone"`
	Role     string `json:"role"`
	Login    string `json:"login"`
	Avatar   string `json:"avatar"`
}

func ToUserResponse(us models.Users) UserResponse {
	return UserResponse{
		ID:       us.ID,
		Phone:    us.Phone,
		Login:    us.Login,
		Avatar:   us.Avatar,
		FullName: us.FullName,
		Role:     string(us.Role),
	}
}

// Update users
type UpdateUserRequest struct {
	FullName *string `json:"full_name"`
	Phone    *string `json:"phone"`
	Role     *string `json:"role"`
	Password *string `json:"password"`
	Avatar   *string `json:"avatar"`
}
