package main

import (
	_ "hause-rent/docs" 
	"hause-rent/internal/database"
	"hause-rent/internal/handler"
	"hause-rent/internal/repository"
	"hause-rent/internal/routes"
	"hause-rent/internal/service"
	"log"

	"github.com/gin-gonic/gin"
	"github.com/joho/godotenv"
	
	swaggerFiles "github.com/swaggo/files"
	ginSwagger "github.com/swaggo/gin-swagger"
)

// @title           Hause Rent API
// @version         1.0
// @description     REST API для аренды жилья (пользователи и дома).
// @host            localhost:8080
// @BasePath        /api/v1
// @schemes         http
func main() {
	// reads GARAGE_* variables from .env in the project root
	if err := godotenv.Load(); err != nil {
		log.Print(".env not loaded: ", err)
	}

	//database
	db, err := database.InitPostgres()

	if err != nil {
		log.Fatal(err)
	}
	
	//photo storage and cache
	garage, bucket, err := database.InitGarage()
	if err != nil {
		log.Fatal(err)
	}
	rdb := database.InitRedis()

	//repo
	repo := repository.NewHauseRepository(db)
	repoUser := repository.NewUserRepository(db)
	repoImage := repository.NewImageRepository(garage, bucket, rdb)
	
	//service
	imageService := service.NewImageService(repoImage)
	hauseService := service.NewHauseService(repo, imageService)
	userService := service.NewEmployeeService(repoUser, imageService)
	
	//handler
	hauseHandler := handler.NewHauseHandler(*hauseService)
	userHandler := handler.NewUserHandler(userService)
	imageHandler := handler.NewImageHandler(imageService)
	//router
	router := gin.Default()

	routes.Register(
		router,
		userHandler,
		hauseHandler,
		imageHandler,
		repoImage,		
		repoUser,
		repo,
	)

	// Swagger UI: http://localhost:8080/swagger/index.html
	router.GET("/swagger/*any", ginSwagger.WrapHandler(swaggerFiles.Handler))
	
	if err := router.Run(":8080"); err != nil{
		log.Fatal(err)
	}
}
