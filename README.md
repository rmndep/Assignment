# Task Master - Full Stack Task Management System

A comprehensive Task Management System built with a Node.js/Express backend and Next.js frontend.
This project allows users to register, log in, and fully manage their personal tasks.

## 🚀 Features

### Authentication
- **Secure Registration & Login**: Uses `bcrypt` for password hashing and `JWT` (Access + Refresh tokens) for session management.
- **Auto-Refresh**: Seamlessly rotates access tokens using secure http-only logic (simulated in API util).

### Task Dashboard
- **Create**: Add new tasks with titles and descriptions.
- **Read**: View tasks with pagination support.
- **Update**: Edit task details.
- **Delete**: Remove tasks with confirmation.
- **Toggle**: Mark tasks as "Done" or "To Do".
- **Search & Filter**: Find tasks by title or filter by status.

## 🛠 Tech Stack

### Backend
- **Runtime**: Node.js
- **Framework**: Express
- **Language**: TypeScript
- **Database**: SQLite (via Prisma ORM)
- **Auth**: JSON Web Tokens (JWT)

### Frontend
- **Framework**: Next.js (App Router)
- **Language**: TypeScript
- **Styling**: Vanilla CSS (Scoped Modules & Global Variables) - *Premium UI Design*

## 📦 Getting Started

### Prerequisites
- Node.js (v18+)

### 1. Setup Backend
```bash
cd backend
npm install
npx prisma migrate dev --name init # Set up SQLite DB
npm run dev
```
Runs on `http://localhost:4000`.

### 2. Setup Frontend
```bash
cd frontend
npm install
npm run dev
```
Runs on `http://localhost:3001` (or 3000 if available).

## 🛡️ API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/auth/register` | Register a new user |
| POST | `/auth/login` | Login and receive tokens |
| POST | `/auth/refresh` | Refresh access token |
| GET | `/tasks` | List tasks (pagination, filter, search) |
| POST | `/tasks` | Create a new task |
| GET | `/tasks/:id` | Get single task |
| PATCH | `/tasks/:id` | Update task details |
| DELETE | `/tasks/:id` | Delete a task |
| PATCH | `/tasks/:id/toggle` | Toggle task status |
