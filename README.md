# CSE343 Web Development — Lab 10 (Docker, Railway & GitHub Actions CI/CD)

**Student:** Tasneem Mohamed Shaban  
**ID:** 24P0443

A full-stack **Cloud Task Tracker** built with **React (Vite)**, **Node.js / Express**, and **MongoDB (Mongoose)** demonstrating containerization with Docker & Docker Compose, cloud PaaS deployment on Railway, and automated CI/CD gating with GitHub Actions.

## Architecture

- **`/server`** — Express REST API (`app.js` + `server.js` split for testing), Mongoose `Todo` model, `/api/health` & `/api/todos` CRUD endpoints, Jest + Supertest test suite, production `Dockerfile` (`node:22-alpine`, non-root `USER node`).
- **`/client`** — React 18 + Vite frontend displaying live API/MongoDB health status and persistent task CRUD. Multi-stage `Dockerfile` builds `dist/` with `VITE_API_URL` and serves it via `nginx:alpine` on Railway's `$PORT`.
- **`compose.yaml`** — Orchestrates `mongo` (with healthcheck + persistent volume), `backend` (`:5000`), and `frontend` (`:3000`).
- **`.github/workflows/ci.yml`** — Runs on every push and pull request to `main`:
  - `test`: installs server dependencies (`npm ci`), runs Jest + Supertest (`npm test`), and verifies the backend Docker image builds.
  - `client-build`: builds the React app and verifies the frontend Docker image builds.

## Lab Tasks Completed

1. **Dockerize backend** and run with `docker run -p 5000:5000 cse343-lab10-backend`
2. **Add MongoDB with Docker Compose** and run `docker compose up --build`
3. **Read `PORT` and `MONGO_URI` from environment variables** (with `.env` excluded in `.gitignore` & `.dockerignore`)
4. **Deploy backend + MongoDB on Railway** with a generated public HTTPS domain
5. **Add `/api/health` test + GitHub Actions CI workflow** and enable **Wait for CI** on Railway
6. **Verify CI gating** — break the test intentionally, push (red ✗, Railway skips deploy), then fix it (green ✓, Railway deploys)
7. **Bonus** — deploy the React frontend as a second Railway service backed by `VITE_API_URL`

## Local Commands

```bash
# Run backend unit/API tests
cd server && npm install && npm test

# Build & run backend container alone (Task 1)
cd server
docker build -t cse343-lab10-backend .
docker run -p 5000:5000 cse343-lab10-backend

# Run backend container with .env file (Task 3)
docker run --env-file .env -p 5000:5000 cse343-lab10-backend

# Run MongoDB + backend + frontend together (Task 2)
docker compose up --build
```
