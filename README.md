# RECLAIM

RECLAIM is a campus lost-and-found management system that helps students, faculty, and administrators report items, find possible matches, submit claims, and coordinate returns.

## Problem

Campus lost-property processes are often spread across noticeboards, chat groups, and informal conversations. Reports are easy to miss, item ownership can be difficult to verify, and there is no consistent way to track claims or handovers.

## Proposed solution

RECLAIM provides a central, authenticated platform for reporting lost and found items. It stores listings and their image URLs in MongoDB, surfaces potential lost/found matches, and gives users and administrators tools to manage claims and moderation.

## Features

- Student, faculty, and administrator authentication using JWT.
- Lost and found item listings with category, campus location, status, and image.
- Search and filtering by listing details.
- Match suggestions based on item category, brand, location, color, and report date.
- Claims workflow with review, approval, rejection, and returned statuses.
- User profile activity and notifications.
- Administrative dashboard, moderation, and audit history.
- Shared image loading and fallback handling for listing images.
- Idempotent demo data seeding that does not overwrite existing records.

## Technology

- Frontend: React, Vite, React Router, Axios, Lucide React, CSS.
- Backend: Node.js, Express, Mongoose, JWT, bcryptjs.
- Database: MongoDB Atlas.

## Architecture

The React client communicates with the Express REST API. The API authenticates users with JWT and uses Mongoose models connected to five logical MongoDB databases on the same Atlas cluster:

| Database | Data |
| --- | --- |
| `lost_found_users_db` | Student/faculty accounts and notifications |
| `lost_found_items_db` | Lost/found items, categories, and campus locations |
| `lost_found_claims_db` | Item claims and claim status |
| `lost_found_matching_db` | Lost/found match records |
| `lost_found_admin_db` | Administrator accounts, moderation reports, and audit logs |

Item images are stored as public URLs in the existing `imageUrl` field of item documents in the `items` collection. The backend returns these documents through the items API; the frontend displays the returned URLs rather than maintaining sample-image data of its own.

## Project structure

```text
lost-found/
|-- backend/
|   |-- config/       # Database connection and optional admin seeding
|   |-- controllers/  # API handlers
|   |-- middleware/   # Authentication and role checks
|   |-- models/       # Mongoose schemas
|   |-- routes/       # Express routes
|   |-- seed/         # Reference and repeatable demo seed scripts
|   `-- utils/        # Shared backend utilities, including match scoring
|-- frontend/
|   |-- public/
|   `-- src/          # React components, pages, context, and API services
|-- .gitignore
`-- README.md
```

## Local setup

Prerequisites: Node.js 18 or newer, npm, and a MongoDB Atlas cluster accessible from the development machine.

### Backend

In PowerShell:

```powershell
cd backend
npm ci
Copy-Item .env.example .env
```

Edit `backend/.env` and set:

```dotenv
PORT=5000
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/?retryWrites=true&w=majority
JWT_SECRET=<a-unique-random-secret-at-least-32-characters-long>
```

Keep the real connection URI and secret private; `.env` is ignored by Git. Seed reference/demo data and start the API:

```powershell
npm run seed:demo
npm run dev
```

The API listens on `http://localhost:5000` by default. `npm start` starts the same server without the development command.

The demo seeder creates missing demo users, categories, locations, lost/found items with public `imageUrl` values, claims, and matches. Existing records are preserved; repeat runs do not create duplicate demo records. It uses the shared matching logic used by the API. Review the script before running it against a production database.

To create an administrator only when one does not already exist, set both `DEMO_ADMIN_USERNAME` and `DEMO_ADMIN_PASSWORD` in the backend environment before running the seeder. Existing administrator credentials are not reset. Do not put administrator credentials in the frontend or this README.

### Frontend

In another PowerShell window:

```powershell
cd frontend
npm ci
Copy-Item .env.example .env
npm run dev
```

The frontend template uses `VITE_API_URL=http://localhost:5000/api`. The Vite development server prints the local URL, normally `http://localhost:5173`. Vite variables are public client configuration; never put secrets in `VITE_*` variables.

For production, build the frontend with `npm run build` and serve `frontend/dist` using a static host. Deploy the backend separately as a Node.js service, configure its environment variables there, and set the deployed frontend's `VITE_API_URL` to the backend API base URL.

## Demo accounts

The repeatable seeder creates these evaluation accounts when missing:

| Role | Username/email | Password |
| --- | --- | --- |
| Student | `user1@lostfind.in` | `Reclaim@123` |
| Faculty | `faculty@lostfind.in` | `Reclaim@123` |

The login screen can fill these evaluation accounts; credentials must still be submitted to the API. Existing accounts are not modified by the seeder, so their password may differ. No administrator password is published here.

## API overview

The API base path is `/api`. Most write and user-specific routes require a bearer token in the `Authorization` header.

| Area | Representative endpoints |
| --- | --- |
| Authentication | `POST /auth/login`, `POST /auth/register` |
| Items | `GET /items`, `GET /items/:id`, `POST /items` |
| Reference data | `GET /categories`, `GET /locations` |
| Claims | `GET /claims`, `POST /claims`, `PUT /claims/:id` (admin review) |
| Matches | `GET /matches`, `POST /matches/recalculate` |
| Notifications | `GET /notifications`, `PUT /notifications/:id/read` |
| Users and activity | `GET /users/:id`, `GET /users/:id/activity` |
| Administration | `/admin/stats`, `/admin/users`, `/admin/reports` |

Use the route files in `backend/routes/` as the definitive source for request parameters, authorization, and supported operations.

## Screenshots

Add a small number of optimized screenshots here if required for a submission. Screenshots are intentionally not bundled with the application by default.

## Repository hygiene

The root `.gitignore` excludes environment files, dependencies, build output, logs, caches, and temporary files. Keep the provided `.env.example` files limited to placeholders. `package-lock.json` files should be retained and used with `npm ci`.
