# TaskFlow

Full-stack kanban task tracker with drag-and-drop. Built with Node.js, Express, SQLite, and vanilla JavaScript.

## Features

- **JWT Authentication** — Register and login with secure token-based auth
- **Project Management** — Create and organize multiple projects
- **Kanban Board** — Drag-and-drop task cards between To Do, In Progress, and Done columns
- **Task Details** — Title, description, priority (low/medium/high), and due date
- **Responsive Design** — Works on desktop and mobile
- **Zero Frontend Dependencies** — Pure HTML/CSS/JS, no framework bloat

## Tech Stack

**Backend:** Node.js, Express, better-sqlite3, JWT, bcrypt
**Frontend:** Vanilla HTML/CSS/JS with native Drag & Drop API
**Database:** SQLite (zero config, file-based)

## Setup

```bash
npm install
npm start
```

App runs at `http://localhost:3000`.

### Seed Demo Data

```bash
npm run seed
npm start
```

Login with `demo@taskflow.app` / `demo123` — two projects with 10 sample tasks pre-loaded.

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Create account |
| POST | `/api/auth/login` | Get JWT token |
| GET | `/api/projects` | List user projects |
| POST | `/api/projects` | Create project |
| PUT | `/api/projects/:id` | Update project |
| DELETE | `/api/projects/:id` | Delete project + tasks |
| GET | `/api/tasks?project_id=X` | List tasks (filterable) |
| POST | `/api/tasks` | Create task |
| PUT | `/api/tasks/:id` | Update task (status, priority, etc.) |
| DELETE | `/api/tasks/:id` | Delete task |

## License

MIT
