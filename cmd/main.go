package main

import (
	"hause-rent/internal/database"
	"hause-rent/internal/handler"
	"hause-rent/internal/repository"
	"hause-rent/internal/routes"
	"hause-rent/internal/service"
	"log"

	"github.com/gin-gonic/gin"
)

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

	if err := router.Run(":8080"); err != nil{
		log.Fatal(err)
	}
}
