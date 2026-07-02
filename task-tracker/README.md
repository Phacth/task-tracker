# Ledger — MERN Task Tracker

A full-stack task tracker built with MongoDB, Express, React (Vite) and Node.js.
Tasks are created, filtered, sorted, edited and deleted through a REST API, with
optimistic-feeling UI updates and no page reloads.

```
task-tracker/
├── backend/         Express + Mongoose REST API
├── frontend/         React (Vite) single-page app
├── render.yaml       Optional one-click Render blueprint for the API
└── README.md
```

## Features

- Full CRUD on tasks (title, description, status, priority, due date)
- Server-side **and** client-side validation with inline error messages
- Filtering by status/priority, full-text search (title + description), and
  sorting by date logged, due date, priority or title
- Toast notifications for create/update/delete/error events
- Status can be advanced inline by clicking the stamp (todo → in progress → done)
- Overdue / due-today indicators on each task
- Fully responsive layout (mobile, tablet, desktop)
- Reusable components (`TaskForm` is shared by both create and edit flows)
- Environment-variable driven configuration on both ends, no secrets in code

## Tech stack

| Layer    | Choice                                   |
|----------|-------------------------------------------|
| Frontend | React 18, Vite, plain CSS (no UI kit)     |
| Backend  | Node.js, Express 4                        |
| Database | MongoDB via Mongoose ODM                  |
| Hosting  | Any Node host (Render/Railway) + any static host (Vercel/Netlify) + MongoDB Atlas |

## Running locally

### Prerequisites

- Node.js 18+
- A MongoDB connection string — either a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster, or a local `mongod` instance

### 1. Backend

```bash
cd backend
npm install
cp .env.example .env      # then fill in MONGO_URI (and CLIENT_ORIGIN if needed)
npm run dev                # nodemon, restarts on change — or `npm start`
```

The API starts on `http://localhost:5000` by default. Health check:
`GET http://localhost:5000/api/health`.

### 2. Frontend

```bash
cd frontend
npm install
cp .env.example .env      # VITE_API_BASE_URL defaults to http://localhost:5000/api
npm run dev
```

Vite serves the app on `http://localhost:5173`.

## REST API reference

Base path: `/api/tasks`

| Method | Path        | Description                                        |
|--------|-------------|----------------------------------------------------|
| GET    | `/`         | List tasks. Query params: `status`, `priority`, `search`, `sortBy` (`createdAt`\|`dueDate`\|`priority`\|`title`), `order` (`asc`\|`desc`) |
| GET    | `/:id`      | Get a single task                                   |
| POST   | `/`         | Create a task                                       |
| PUT    | `/:id`      | Update a task (partial body allowed)                |
| DELETE | `/:id`      | Delete a task                                       |

Task shape:

```json
{
  "title": "Draft the client proposal",
  "description": "Include the revised timeline",
  "status": "todo",        // todo | in-progress | done
  "priority": "medium",    // low | medium | high
  "dueDate": "2026-07-10"  // optional, ISO date
}
```

All responses use `{ success, data | message, errors? }`. Validation failures
return `400` with a per-field `errors` object; missing tasks return `404`.

## Deployment

You need three pieces: a database, an API host, and a static host for the
built frontend. A common free-tier combination:

### A. Database — MongoDB Atlas

1. Create a free cluster at [mongodb.com/atlas](https://www.mongodb.com/atlas).
2. Add a database user and, under Network Access, allow access from anywhere
   (`0.0.0.0/0`) so your API host can connect.
3. Copy the connection string — this is your `MONGO_URI`.

### B. Backend — Render (or Railway/Fly.io/any Node host)

1. Push this repo to GitHub.
2. On [render.com](https://render.com): **New → Web Service**, connect the repo.
   - Root directory: `backend`
   - Build command: `npm install`
   - Start command: `npm start`
3. Add environment variables: `MONGO_URI`, `CLIENT_ORIGIN` (your deployed
   frontend URL, set after step C — comma-separate multiple origins if needed),
   `PORT` (Render sets this automatically, safe to leave unset).
4. Deploy. Note the public URL, e.g. `https://task-tracker-api.onrender.com`.

A ready-made `render.yaml` blueprint is included at the repo root if you'd
rather use Render's "New → Blueprint" flow.

### C. Frontend — Vercel (or Netlify)

1. On [vercel.com](https://vercel.com): **New Project**, import the repo.
   - Root directory: `frontend`
   - Build command: `npm run build`
   - Output directory: `dist`
2. Add environment variable `VITE_API_BASE_URL` = `https://<your-render-url>/api`.
3. Deploy. Note the public URL, e.g. `https://task-tracker.vercel.app`.
4. Go back to the backend's `CLIENT_ORIGIN` env var and set it to this URL,
   then redeploy the backend so CORS allows requests from it.

### D. Verify

- Visit the frontend URL, create a task, refresh — it should persist (confirms
  the database write worked).
- Check `https://<api-url>/api/health` returns `{"status":"ok"}`.

## Notes on validation

- **Client-side**: `TaskForm` validates title length (3–100 chars), description
  length (≤1000 chars) and date format before allowing submission, with inline
  error text under each field.
- **Server-side**: the Mongoose schema enforces the same rules independently
  (required fields, string length, enum values for `status`/`priority`), and
  the controller layer returns descriptive `400` errors per field — so the API
  is safe to call directly, not just from this frontend.

## License

MIT — built as a demonstration project.
