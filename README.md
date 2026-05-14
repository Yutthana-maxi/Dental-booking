# Dental Booking

A full-stack dental clinic booking system that allows patients to browse services, create appointments online, and lets admins manage appointment statuses from a dashboard.

## Features

- Browse available dental services
- Create appointments online
- Select dentist, service, and appointment time
- Manage appointments from an admin dashboard
- Update appointment status to `pending`, `confirmed`, `completed`, or `cancelled`

## Tech Stack

- Frontend: Next.js, React, TypeScript, Tailwind CSS
- Backend: Go, Gin
- Database: PostgreSQL
- Local orchestration: Docker Compose

## Project Structure

```text
backend/   Go API, handlers, repositories, database setup
frontend/  Next.js application for patient and admin interfaces
```

## Environment Variables

Create a `.env` file in the project root based on [\.env.example](C:\Users\iamla\Dental-booking\.env.example).

Example:

```env
JWT_SECRET=replace-with-a-long-random-secret
DEFAULT_ADMIN_USERNAME=admin
DEFAULT_ADMIN_PASSWORD=replace-with-a-strong-password
APP_TIMEZONE=Asia/Bangkok
```

## Running with Docker

From the project root:

```bash
docker compose up --build
```

To run in the background:

```bash
docker compose up --build -d
```

To stop everything:

```bash
docker compose down
```

If your PostgreSQL volume was created by an older major version and Docker reports a version mismatch, reset the local database volume:

```bash
docker compose down -v
docker compose up --build
```

## Application URLs

- Frontend: [http://localhost:3000](http://localhost:3000)
- Backend health check: [http://localhost:8080/api/ping](http://localhost:8080/api/ping)
- Admin login: [http://localhost:3000/admin/login](http://localhost:3000/admin/login)

## Admin Login

Use the values defined in your `.env` file:

- Username: `DEFAULT_ADMIN_USERNAME`
- Password: `DEFAULT_ADMIN_PASSWORD`

## Local Development Without Docker

### Frontend

```bash
cd frontend
npm install
npm run dev
```

### Backend

```bash
cd backend
go run ./cmd/api
```

## Build Checks

Frontend:

```bash
cd frontend
npm run lint
npm run build
```

Backend:

```bash
cd backend
go build ./...
```

## Notes

- The frontend admin area depends on the same `JWT_SECRET` as the backend.
- Default admin creation only happens when both `DEFAULT_ADMIN_USERNAME` and `DEFAULT_ADMIN_PASSWORD` are provided.
- Appointment conflict detection checks for overlapping times, not only identical start times.
- The project currently includes some legacy files under `frontend/src/Page/` that are not the main route entrypoints in the Next.js `app/` router.

## Future Improvements

- Add automated integration tests for booking and admin authentication flows
- Clean up remaining legacy frontend files
- Replace deprecated Next.js `middleware` convention with `proxy`
- Improve error handling and validation coverage across the stack
