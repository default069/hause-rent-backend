package service

import (
	"context"
	"crypto/sha256"
	"encoding/hex"
	"errors"
	"hause-rent/internal/repository"
	"io"
	"log"
	"net"
	"net/http"
	"net/netip"
	"regexp"
	"syscall"
	"time"
)

const maxImageSize = 5 << 20 // 5 MB

var ErrBadImage = errors.New("link must point to a JPG, PNG, WEBP or GIF image up to 5 MB")

var (
	imageName       = regexp.MustCompile(`^[0-9a-f]{32}\.(jpg|png|webp|gif)$`)
	imageExtensions = map[string]string{
		"image/jpeg": ".jpg",
		"image/png":  ".png",
		"image/webp": ".webp",
		"image/gif":  ".gif",
	}
)

type ImageService struct {
	repo *repository.ImageRepository
	http *http.Client // downloads the pasted links
}

func NewImageService(repo *repository.ImageRepository) *ImageService {
	return &ImageService{repo: repo, http: safeHTTPClient()}
}

// safeHTTPClient refuses to connect to private and local addresses, so that
// nobody can use the import endpoint to reach services inside your network.
func safeHTTPClient() *http.Client {
	cgnat := netip.MustParsePrefix("100.64.0.0/10")
	dialer := &net.Dialer{
		Timeout: 5 * time.Second,
		Control: func(_, address string, _ syscall.RawConn) error {
			addr, err := netip.ParseAddrPort(address)
			if err != nil {
				return err
			}
			ip := addr.Addr().Unmap()
			if !ip.IsGlobalUnicast() || ip.IsPrivate() || cgnat.Contains(ip) {
				return errors.New("address is not allowed")
			}
			return nil
		},
	}
	return &http.Client{
		Timeout:   15 * time.Second,
		Transport: &http.Transport{DialContext: dialer.DialContext},
	}
}

// Import downloads the link, stores the file and returns its name.
func (s *ImageService) Import(ctx context.Context, link string) (string, error) {
	req, err := http.NewRequestWithContext(ctx, http.MethodGet, link, nil)
	if err != nil || (req.URL.Scheme != "http" && req.URL.Scheme != "https") {
		return "", ErrBadImage
	}
	req.Header.Set("User-Agent", "hause-rent/1.0")

	res, err := s.http.Do(req)
	if err != nil {
		log.Printf("image download: %v", err)
		return "", ErrBadImage
	}
	defer res.Body.Close()
	if res.StatusCode != http.StatusOK {
		return "", ErrBadImage
	}

	data, err := io.ReadAll(io.LimitReader(res.Body, maxImageSize+1))
	if err != nil || len(data) > maxImageSize {
		return "", ErrBadImage
	}

	// Check the real content, not the file name or the headers.
	contentType := http.DetectContentType(data)
	ext, ok := imageExtensions[contentType]
	if !ok {
		return "", ErrBadImage
	}

	// The name comes from the content: the same photo is stored only once.
	sum := sha256.Sum256(data)
	name := hex.EncodeToString(sum[:16]) + ext

	if err := s.repo.Save(ctx, name, contentType, data); err != nil {
		return "", err
	}
	s.repo.SaveToCache(ctx, name, data)
	return name, nil
}

// Get returns the image from Redis, or from Garage if it is not cached yet.
func (s *ImageService) Get(ctx context.Context, name string) (data []byte, hit bool, err error) {
	if !imageName.MatchString(name) {
		return nil, false, repository.ErrImageNotFound
	}
	if data, ok := s.repo.GetFromCache(ctx, name); ok {
		return data, true, nil
	}
	data, err = s.repo.GetFromStorage(ctx, name)
	if err != nil {
		return nil, false, err
	}
	s.repo.SaveToCache(ctx, name, data)
	return data, false, nil
}
