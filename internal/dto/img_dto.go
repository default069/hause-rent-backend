package dto

type ImportImageRequest struct {
	URL string `json:"url" binding:"required"`
}

type ImportImageResponse struct {
	URL string `json:"url"`
}
