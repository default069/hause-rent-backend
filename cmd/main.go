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
	
	swaggerFiles "github.com/swaggo/files"
	ginSwagger "github.com/swaggo/gin-swagger"
)

// @title           Hause Rent API
// @version         1.0
// @description     REST API для аренды жилья (пользователи и дома).
// @host            localhost:8080
// @BasePath        /api/v1
// @schemes         http4
func main() {
	//database
	db, err := database.InitPostgres()

	if err != nil {
		log.Fatal(err)
	}
	
	//repo
	repo := repository.NewHauseRepository(db)
	repoUser := repository.NewUserRepository(db)
	
	//service
	hauseService := service.NewHauseService(repo)
	userService := service.NewEmployeeService(repoUser)
	
	//handler
	hauseHandler := handler.NewHauseHandler(*hauseService)
	userHandler := handler.NewUserHandler(userService)
	
	//router
	router := gin.Default()

	routes.Register(
		router,
		userHandler,
		hauseHandler,		
		repoUser,
		repo,
	)

	// Swagger UI: http://localhost:8080/swagger/index.html
	router.GET("/swagger/*any", ginSwagger.WrapHandler(swaggerFiles.Handler))
	
	if err := router.Run(":8080"); err != nil{
		log.Fatal(err)
	}
}
