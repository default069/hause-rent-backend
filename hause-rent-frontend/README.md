# Flex Living — Frontend (`hause-rent-frontend`)

React + TypeScript + Tailwind CSS frontend integrated with `hause-rent-backend` (Go + Gin + GORM).

## Quick Start

1. Install dependencies:
   ```bash
   npm install
   ```
2. Configure environment variables:
   ```bash
   cp .env.example .env
   ```
3. Run development server:
   ```bash
   npm run dev
   ```

## Connected API Endpoints (`src/api/endpoints.ts`)

| Action | Method | Endpoint |
| :--- | :--- | :--- |
| Get User | `GET` | `/user/:id` |
| Create User | `POST` | `/user-create` |
| Update User | `PUT` / `PATCH` | `/user-update/:id` |
| Get Hause | `GET` | `/hause/:id` |
| Create Hause | `POST` | `/hause-create` |
| Update Hause | `PUT` / `PATCH` | `/hause-update/:id` |

> **Note:** Check `src/api/endpoints.ts` if your Go Gin router mounts routes under `/api/v1` or expects specific JSON struct field names (`snake_case` vs `camelCase`). Both conventions are supported cleanly in the API client layer.
