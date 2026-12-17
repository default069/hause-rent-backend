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
	imageHandler *handler.ImageHandler,
	repoImg *repository.ImageRepository,
	repoUser *repository.UsersRepository,
	repoHause *repository.HauseRepository,
) {
	api := router.Group("/api/v1")

	{
		//User API
		api.GET("user/:id", userHandler.GetById)
		api.POST("/user-create", userHandler.Create)
		api.POST("user-update/:id", userHandler.Update)

		//Hause API
		api.GET("/hauses", hauseHandler.GetAll)
		api.GET("/hause/:id", hauseHandler.GetById)
		api.POST("/hause-create", hauseHandler.Create)
		api.POST("hause-update/:id", hauseHandler.Update)
		api.POST("/hause-delete/:id", hauseHandler.Delete)

		//Image API
		api.POST("/image-import", imageHandler.Import)
		api.GET("/images/:name", imageHandler.Get)
	}
}
