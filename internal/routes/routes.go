package routes

import (
	"hause-rent/internal/handler"
	"hause-rent/internal/repository"

	"github.com/gin-gonic/gin"
)

func Register(
	router *gin.Engine,
	userHandler *handler.UserHandler,
	hauseHandler *handler.HauseHandler,
	repoUser *repository.UsersRepository,
	repoHause *repository.HauseRepository,
) {
	api := router.Group("/api/v1")

	{
		api.GET("user/:id",userHandler.GetById)
		api.GET("/hause/:id", hauseHandler.GetById)
		api.POST("/user-create", userHandler.Create)
		api.POST("/hause-create", hauseHandler.Create)
		api.POST("user-update/:id", userHandler.Update)
	}
}
