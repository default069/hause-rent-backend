# Flex Living — фронтенд (`hause-rent-frontend`)

React + TypeScript + Tailwind, подключён к бэкенду на Go (Gin + GORM).

## Запуск

```bash
# 1. бэкенд (из корня проекта, PostgreSQL должен работать)
go run ./cmd

# 2. фронтенд
cd hause-rent-frontend
npm install
npm run dev        # http://localhost:5173
```

Запросы идут на `/api/v1/...`, а Vite пересылает их на `BACKEND_URL` из `.env`, поэтому CORS настраивать не нужно.
В продакшене так же нужен reverse proxy для `/api` (или CORS в Go).

## API (`src/api/endpoints.ts`)

| Метод | Путь | Где используется |
| --- | --- | --- |
| GET | `/hause/:id` | главная, страница дома, редактирование |
| POST | `/hause-create` | Landlords → New listing |
| POST | `/hause-update/:id` | Landlords → Edit listing |
| GET | `/user/:id` | User Profile |
| POST | `/user-create` | User Profile, страница дома |
| POST | `/user-update/:id` | User Profile |

## Ограничения из-за API

- Нет списка домов: главная читает их по ID пачками по 8, пока не встретит пустую пачку. Лучше добавить `GET /hauses`.
- Нет логина: в браузере запоминается только ID профиля.
- Нет бронирования и оплаты: на странице дома создаётся только профиль гостя.
- `role` и `password` в форме редактирования не показаны: сервер не проверяет, кто меняет, и сохраняет пароль без хеширования.
- `room` при обновлении сервер не принимает.
