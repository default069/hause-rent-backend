package service

import (
	"context"
	"crypto/sha256"
	"encoding/hex"
	"errors"
	"hause-rent/internal/repository"
	"io"
	"log"
	"mime/multipart"
	"net"
	"net/http"
	"net/netip"
	"net/url"
	"regexp"
	"slices"
	"strings"
	"syscall"
	"time"
)

const (
	maxImageSize = 5 << 20 // 5 MB
	MaxPhotos    = 10      // photos in one request

	// ImagePath is how a photo kept in Garage is written in the database.
	ImagePath = "/api/v1/images/"
)

var (
	ErrBadImage      = errors.New("photo must be a JPG, PNG, WEBP or GIF image up to 5 MB")
	ErrUnknownImage  = errors.New("photo is not in the storage, upload it first")
	ErrTooManyPhotos = errors.New("no more than 10 photos are allowed")
)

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

	return s.Upload(ctx, data)
}

// Upload stores the bytes of a photo in Garage and returns its name.
func (s *ImageService) Upload(ctx context.Context, data []byte) (string, error) {
	contentType, ext, err := checkImage(data)
	if err != nil {
		return "", err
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

// UploadFiles stores files sent as multipart/form-data and returns their paths.
// All files are checked first, so one bad file means nothing is stored.
func (s *ImageService) UploadFiles(ctx context.Context, files []*multipart.FileHeader) ([]string, error) {
	if len(files) > MaxPhotos {
		return nil, ErrTooManyPhotos
	}
	contents := make([][]byte, 0, len(files))
	for _, file := range files {
		data, err := readFile(file)
		if err != nil {
			return nil, err
		}
		contents = append(contents, data)
	}

	paths := make([]string, 0, len(contents))
	for _, data := range contents {
		name, err := s.Upload(ctx, data)
		if err != nil {
			return nil, err
		}
		paths = append(paths, ImagePath+name)
	}
	return paths, nil
}

// Resolve turns what the client sent into a path of a photo that is in Garage.
// A photo that is already there is only checked; an external link is downloaded
// and copied into Garage, so the database never keeps links to other sites.
func (s *ImageService) Resolve(ctx context.Context, ref string) (string, error) {
	ref = strings.TrimSpace(ref)
	u, err := url.Parse(ref)
	if err != nil || ref == "" {
		return "", ErrBadImage
	}
	external := u.Scheme == "http" || u.Scheme == "https"

	name := strings.TrimPrefix(u.Path, ImagePath)
	if imageName.MatchString(name) {
		found, err := s.repo.Exists(ctx, name)
		if err != nil {
			return "", err
		}
		if found {
			return ImagePath + name, nil
		}
		if !external {
			return "", ErrUnknownImage
		}
	}
	if !external {
		return "", ErrBadImage
	}

	name, err = s.Import(ctx, ref)
	if err != nil {
		return "", err
	}
	return ImagePath + name, nil
}

// ResolveAll resolves every reference and drops repeated photos.
func (s *ImageService) ResolveAll(ctx context.Context, refs []string) ([]string, error) {
	if len(refs) > MaxPhotos {
		return nil, ErrTooManyPhotos
	}
	paths := make([]string, 0, len(refs))
	for _, ref := range refs {
		path, err := s.Resolve(ctx, ref)
		if err != nil {
			return nil, err
		}
		if !slices.Contains(paths, path) {
			paths = append(paths, path)
		}
	}
	return paths, nil
}

// ResolveAvatar is Resolve, but it keeps an empty value and the small SVG with
// initials that the site builds itself.
func (s *ImageService) ResolveAvatar(ctx context.Context, ref string) (string, error) {
	if ref == "" || strings.HasPrefix(ref, "data:image/svg+xml") {
		return ref, nil
	}
	return s.Resolve(ctx, ref)
}

func readFile(file *multipart.FileHeader) ([]byte, error) {
	if file.Size > maxImageSize {
		return nil, ErrBadImage
	}
	f, err := file.Open()
	if err != nil {
		return nil, err
	}
	defer f.Close()

	data, err := io.ReadAll(io.LimitReader(f, maxImageSize+1))
	if err != nil {
		return nil, err
	}
	if _, _, err := checkImage(data); err != nil {
		return nil, err
	}
	return data, nil
}

// checkImage looks at the real content, not at the file name or the headers.
func checkImage(data []byte) (contentType, ext string, err error) {
	contentType = http.DetectContentType(data)
	ext, ok := imageExtensions[contentType]
	if !ok || len(data) > maxImageSize {
		return "", "", ErrBadImage
	}
	return contentType, ext, nil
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
