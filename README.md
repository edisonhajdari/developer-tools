# Developer Tools Landing Page (Node.js + MongoDB)

A containerized Node.js application for an internal developer tools landing page.

## Features

- Public landing page showing links configured in MongoDB (no hardcoded links).
- Admin authentication (username/password).
- Admin CRUD for links.
- Icon support:
  - visual icon picker with selectable icon names
  - upload custom icon image (max 1MB, optional endpoint still available)
- Extensible link model attributes (`title`, `icon`, `description`, `category`, `metadata`, etc.).
- Docker and Kubernetes deployment configuration.
- GitHub Actions CI pipeline.

## Architecture

- **Backend:** Express.js (Node.js 20)
- **Database:** MongoDB (NoSQL) with Mongoose
- **Auth:** JWT stored in HTTP-only cookie
- **Frontend:** React (Vite) + Tailwind CSS

## Project Structure

- `frontend/`: React + Vite + Tailwind frontend
- `src/server.js`: app bootstrap
- `src/app.js`: middleware + routes
- `src/models/`: MongoDB schemas
- `src/controllers/`: business logic
- `src/routes/`: API routes
- `docker-compose.yml`: local container stack
- `k8s/`: Kubernetes manifests
- `.github/workflows/ci.yml`: CI pipeline

## Local Development

1. Copy env file:
   ```bash
   cp .env.example .env
   ```
2. Set secure values in `.env`.
3. Install dependencies:
   ```bash
   npm install
   ```
4. Run application:
   ```bash
   npm run dev
   ```
5. Open:
   - Landing page: `http://localhost:3000`
   - Admin page: `http://localhost:3000/admin`

On first startup, the app bootstraps one admin user from `ADMIN_USERNAME` and `ADMIN_PASSWORD`.

## Docker

### Build and run with Docker Compose

```bash
docker compose up --build
```

This starts:
- app on `http://localhost:3000`
- MongoDB on `localhost:27017`

## Kubernetes

Edit `k8s/app.yaml` image reference:
- `ghcr.io/your-org/developer-tools:latest`

Then deploy:

```bash
kubectl apply -f k8s/namespace.yaml
kubectl apply -f k8s/mongo.yaml
kubectl apply -f k8s/app.yaml
```

## API Summary

### Public

- `GET /api/links` - list active links

### Auth

- `POST /api/auth/login` - login admin
- `POST /api/auth/logout` - logout
- `GET /api/auth/me` - current admin profile

### Admin

- `GET /api/admin/links` - list all links
- `POST /api/admin/links` - create link
- `PUT /api/admin/links/:id` - update link
- `DELETE /api/admin/links/:id` - delete link
- `POST /api/admin/icons/upload` - upload icon image (base64 data URL payload)

## Security Notes

- Helmet headers enabled.
- Login endpoint rate-limited.
- Passwords hashed with bcrypt.
- JWT in HTTP-only cookie with strict same-site policy.
- Input validation with Joi.

## CI Pipeline

`/.github/workflows/ci.yml`:
- Installs dependencies
- Runs lint checks
- Runs tests
- Builds Docker image

## Testing

- Run lint locally:
  ```bash
  npm run lint
  ```
- Run backend tests locally:
  ```bash
  npm test
  ```
