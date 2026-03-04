# Full-Stack Learning Project

A beginner-friendly full-stack project to learn **authentication**, **authorization (RBAC)**, **CRUD operations**, and **dashboard structure**.

- **Backend:** NestJS + PostgreSQL + Prisma + JWT (HTTP-only cookie) + RBAC
- **Frontend:** Next.js (App Router) + simple CSS

## Project structure

```
full-stack/
├── backend/          # NestJS API
│   ├── prisma/       # Schema, migrations, seed
│   └── src/
│       ├── auth/     # Register, Login, JWT, Guards, Decorators
│       ├── users/    # List users (ADMIN only)
│       ├── tasks/    # Task CRUD (role-based)
│       └── prisma/   # PrismaService
├── frontend/         # Next.js app
│   ├── app/          # App Router: login, register, dashboard
│   ├── contexts/     # Auth context
│   └── lib/          # API client
└── README.md
```

## Prerequisites

- Node.js 18+
- PostgreSQL running locally (or Docker)
- npm or yarn

## Setup

### 1. Database

Create a PostgreSQL database, e.g.:

```bash
createdb fullstack_learning
```

### 2. Backend

```bash
cd backend
cp .env.example .env
# Edit .env and set DATABASE_URL and JWT_SECRET
npm install
npx prisma generate
npx prisma migrate dev --name init
    npm run prisma:seed   # optional: creates admin@example.com / admin123, user@example.com / user123
npm run start:dev
```

Backend runs at **<http://localhost:4000>**.

### 3. Frontend

```bash
cd frontend
cp .env.example .env.local
# Set NEXT_PUBLIC_API_URL=http://localhost:4000 if different
npm install
npm run dev
```

Frontend runs at **<http://localhost:3000>**.

## Environment variables

### Backend (`.env`)

| Variable        | Description                          | Example                    |
|----------------|--------------------------------------|----------------------------|
| `DATABASE_URL` | PostgreSQL connection string         | `postgresql://user:pass@localhost:5432/fullstack_learning` |
| `JWT_SECRET`   | Secret for signing JWTs              | Long random string         |
| `JWT_EXPIRES_IN` | Token expiry (optional)            | `7d`                       |
| `FRONTEND_URL` | Allowed CORS origin (for cookies)    | `http://localhost:3000`    |
| `PORT`         | Server port (optional)               | `4000`                     |

### Frontend (`.env.local`)

| Variable               | Description        | Example                 |
|------------------------|--------------------|-------------------------|
| `NEXT_PUBLIC_API_URL`  | Backend base URL   | `http://localhost:4000` |

## Features

### Authentication

- **POST /auth/register** – Register (email, password). JWT stored in HTTP-only cookie.
- **POST /auth/login** – Login. Same cookie.
- **POST /auth/logout** – Clear cookie.
- **GET /auth/me** – Current user (requires JWT).

### Authorization (RBAC)

- **Roles:** `USER`, `ADMIN`
- **JWT Guard** – Protects routes; validates token from cookie or `Authorization: Bearer`.
- **Role Guard** – Restricts by role (e.g. `@Roles(Role.ADMIN)`).
- **Tasks:** USER sees only own tasks; ADMIN sees all.
- **Users list:** Only ADMIN can call **GET /users**.

### Task CRUD

- **POST /tasks** – Create (title, description?, status?)
- **GET /tasks** – List (own tasks for USER, all for ADMIN)
- **GET /tasks/:id** – One task (owner or ADMIN)
- **PATCH /tasks/:id** – Update (owner or ADMIN)
- **DELETE /tasks/:id** – Delete (owner or ADMIN)

### Frontend

- **Login / Register** – Forms call backend; cookie set automatically.
- **Dashboard** – After login: user info, create task form, task list with edit/delete.
- **ADMIN** – Dashboard also shows “All users” and “All tasks” with owner email.
- **Protected routes** – Redirect to `/login` if not authenticated.

## API summary

| Method | Endpoint        | Auth   | Role  | Description      |
|--------|-----------------|--------|-------|------------------|
| POST   | /auth/register  | No     | -     | Register         |
| POST   | /auth/login     | No     | -     | Login            |
| POST   | /auth/logout    | No     | -     | Logout           |
| GET    | /auth/me        | JWT    | -     | Current user     |
| GET    | /users          | JWT    | ADMIN | List all users   |
| GET    | /tasks          | JWT    | -     | List tasks       |
| POST   | /tasks          | JWT    | -     | Create task      |
| GET    | /tasks/:id      | JWT    | -     | Get one task     |
| PATCH  | /tasks/:id      | JWT    | -     | Update task      |
| DELETE | /tasks/:id      | JWT    | -     | Delete task      |

## Seed users (after `npm run prisma:seed`)

- **Admin:** `admin@example.com` / `admin123`
- **User:** `user@example.com` / `user123`

Use these to test USER vs ADMIN behavior on the dashboard.
