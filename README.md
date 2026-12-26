# Job Tracker

Job Tracker is a MERN application with a React client and an Express, Mongoose, and MongoDB API.

## Project overview

### Problem statement

Job seekers often track applications across notes, spreadsheets, and email. Job Tracker keeps applications and their current statuses in one account-based workspace so each user can review their own progress.

### Features

- Register and sign in with email and password.
- View dashboard totals for all applications and each status.
- Create, view, search, filter, edit, and delete job applications.
- Track company, role, location, salary, job type, application date, URL, notes, and status.
- Protect API routes with JWT authentication and scope job records to their owner.
- Show loading, error, empty, and success feedback in the responsive React client.

### Technology stack

- **MongoDB** stores users and job applications.
- **Express 5** and **Node.js** provide the REST API.
- **React 19** and **Vite** provide the frontend.
- **Mongoose** models MongoDB records; **JWT** and **bcryptjs** support authentication and password hashing.
- **React Router**, **Axios**, and **Lucide React** support navigation, API requests, and icons.

### Folder structure

```text
.
├── client/
│   ├── src/
│   │   ├── api/          # Axios client and API calls
│   │   ├── components/   # Shared UI and route components
│   │   ├── context/      # Authentication and notifications
│   │   └── pages/        # Login, registration, dashboard, and job views
│   ├── .env.example
│   └── package.json
├── server/
│   ├── controllers/      # Authentication and job request handlers
│   ├── middleware/       # JWT authentication and error handling
│   ├── models/           # Mongoose user and job models
│   ├── routes/           # Express API routes
│   ├── tests/            # Node test-runner API tests
│   ├── utils/            # Shared validation/helpers
│   ├── .env.example
│   └── server.js
└── README.md
```

## Installation

Requirements: Node.js with npm and a reachable MongoDB instance.

From the repository root, install dependencies and create local environment files:

```powershell
npm install --prefix server
npm install --prefix client
Copy-Item server/.env.example server/.env
Copy-Item client/.env.example client/.env
```

Edit `server/.env` with a reachable MongoDB URI and a long, random `JWT_SECRET`. The sample URI uses port `27018`; adjust it for your MongoDB setup. Then run the backend and frontend in separate terminals:

```powershell
npm start --prefix server
npm run dev --prefix client
```

The frontend is served by Vite at `http://localhost:5173` by default, and the API listens at `http://localhost:5000` by default. The development server requires `MONGO_URI` and `JWT_SECRET`.

## Environment variables

| File | Variable | Purpose | Example/default |
| --- | --- | --- | --- |
| `server/.env` | `PORT` | API listen port | `5000` |
| `server/.env` | `MONGO_URI` | MongoDB connection string | `mongodb://127.0.0.1:27018/job-tracker` |
| `server/.env` | `JWT_SECRET` | Secret used to sign and verify tokens | Set a private random value; do not use the example in production. |
| `server/.env` | `CLIENT_ORIGIN` | Allowed frontend origin(s) for CORS; comma-separated values are supported | `http://localhost:5173` |
| `client/.env` | `VITE_API_URL` | API base URL used by Axios | `http://localhost:5000/api` |

The repository ignores `.env` files. Keep real credentials in local environment files and out of commits. The `.env.example` files contain setup placeholders only.

## Backend setup

The API is in `server/`. From the repository root, install its dependencies and create a local environment file:

```powershell
cd server
npm install
Copy-Item .env.example .env
```

Set `MONGO_URI` to a reachable MongoDB instance and replace `JWT_SECRET` with a long random secret. The example MongoDB URI uses port `27018`; change it if your MongoDB listens elsewhere. Start the API with `npm start`, or use `npm run dev` during development. The default API port is `5000`, configurable with `PORT`.

## Implemented backend work

### Phase 1

- Added an Express server with JSON parsing and CORS.
- Connects to MongoDB through Mongoose before listening.
- Added `GET /api/health`, which reports database connectivity.
- Added JSON responses for missing routes and server errors.

### Phase 2 authentication

- Added `POST /api/auth/register` and `POST /api/auth/login`.
- Registration requires a name, valid email, and password of at least eight characters. Emails are normalized to lowercase, and passwords are stored as bcrypt hashes.
- Duplicate email addresses return `409`; invalid request fields return `400`.
- Login returns `401` for incorrect credentials. Successful registration and login return a one-day JWT and the user's public `id`, `name`, and `email` fields. Passwords and password hashes are not included in the response.
- The server requires `JWT_SECRET` and `MONGO_URI` to start.

### Phase 3 job management

Job endpoints require `Authorization: Bearer <token>`. Every query and write is scoped to the authenticated user's ID.

| Method | Endpoint | Behavior |
| --- | --- | --- |
| `POST` | `/api/jobs` | Create a job application. |
| `GET` | `/api/jobs` | List the logged-in user's jobs. Accepts optional `search` and `status` query parameters. Search matches company name or job role without case sensitivity. |
| `GET` | `/api/jobs/:id` | Get one job owned by the logged-in user. |
| `PATCH` | `/api/jobs/:id` | Update one or more fields on an owned job. |
| `DELETE` | `/api/jobs/:id` | Delete an owned job. |

Job records include company name, job role, location, salary, job type, application date, job URL, notes, and status. Company name and job role are required; salary is an optional non-negative number; job types are `Full-time`, `Part-time`, `Contract`, `Internship`, `Temporary`, and `Other`; status is `Applied`, `Interview`, `Offer`, or `Rejected` and defaults to `Applied`. Application dates use `YYYY-MM-DD`. Invalid input and malformed IDs return `400`; missing or invalid tokens return `401`; jobs that do not exist or belong to another user return `404`.

Example create request:

```json
{
  "companyName": "Acme Systems",
  "jobRole": "Software Engineer",
  "location": "Remote",
  "salary": 120000,
  "jobType": "Full-time",
  "applicationDate": "2025-03-12",
  "jobUrl": "https://jobs.example.com/acme",
  "notes": "Applied through the company site",
  "status": "Applied"
}
```

### Phase 4 React frontend

CodeZero replaced the Vite starter screen with a responsive job search workspace. The client uses React Router for login, registration, protected dashboard and job routes, and logout; Axios sends the in-memory JWT as a bearer token to the existing Express API. The token is not written to persistent browser storage, so signing in again is required after a page refresh.

The dashboard shows total applications and counts for Applied, Interview, Offer, and Rejected, calculated from the current user's real job records. The applications page uses the API for company/role search and status filtering. Users can open job details, add and edit an application, and delete one after confirming. Shared feedback components provide loading, error, and empty states. The frontend uses the existing React Router, Axios, and Lucide React dependencies and does not change the backend.

Set `VITE_API_URL` if the API is not at `http://localhost:5000/api`. Start the frontend from `client/` with `npm run dev`.

### Phase 5 frontend/backend integration

- The client API URL is configured with `VITE_API_URL`; `client/.env.example` provides the local API default.
- The server CORS allowlist uses `CLIENT_ORIGIN`, defaulting to `http://localhost:5173`. Multiple frontend origins can be comma-separated. Set this to the origin where the frontend is served.
- Login, registration, job create/update/delete, and logout show success notifications. API failures continue to show page or form errors, and API-backed pages retain loading and empty states.
- Application dates are formatted in UTC so the date stored by the API does not shift when viewed in another time zone.
- The existing JWT remains in memory and is sent as a bearer token. Protected routes and backend ownership filters continue to use the authenticated user.

Example registration request:

```json
{
  "name": "Ada Lovelace",
  "email": "ada@example.com",
  "password": "a-long-password"
}
```

## Verification

The server test suite uses Node's built-in test runner and exercises the HTTP APIs with injected models, without a live MongoDB instance. Independently verified by CodeZero with `npm.cmd test --prefix server`: **8 tests passed, 0 failed**, covering registration/login, job CRUD, owner isolation, search/status filtering, invalid tokens/IDs, input validation, and CORS preflight behavior.

`npm.cmd test --prefix server` was executed during Phase 6: **8 passed, 0 failed**. These tests exercise the HTTP handlers with injected models, not a live MongoDB deployment. They cover registration and login, job CRUD, owner isolation, search and status filtering, invalid tokens and IDs, input validation, and CORS preflight.

`npm.cmd run lint --prefix client` was executed during Phase 6 and exited successfully with **5 warnings**: three `react(set-state-in-effect)` warnings and two `react(only-export-components)` Fast Refresh warnings.

For `npm.cmd run build --prefix client`, the CodeZero terminal run transformed 2,325 modules but failed while Vite cleared `client/dist/assets`, with `EPERM` at that directory. The user independently reported that the client build passes from their terminal. This README records that result as user-reported; the build did not pass in the CodeZero terminal during this QA run.

No browser automation was run, and no live MongoDB registration/login or dashboard session was exercised in this QA run. Responsive behavior, browser console output, and live server logs therefore remain manual checks. Backend tests verify the corresponding API behavior with injected models.

## Known limitations

- The JWT is held in client memory and is cleared on refresh; users need to sign in again after reloading the page.
- The backend test suite uses injected models and does not replace end-to-end checks against a running MongoDB instance.
- Browser navigation, responsive layouts, and browser console/server-log review were not independently exercised during Phase 6.
- The lint command exits successfully but reports the five warnings listed above.
- The build passed according to the user's terminal report, but the CodeZero terminal run was blocked by an `EPERM` while clearing the existing `client/dist/assets` directory.

## Screenshots


<img width="1920" height="916" alt="image" src="https://github.com/user-attachments/assets/ba3dcd55-2e7b-4d4a-aaca-2e57ee588daf" />
<img width="1920" height="920" alt="image" src="https://github.com/user-attachments/assets/27364bce-c668-449d-966b-9a2cb3ae44cb" />
<img width="1657" height="917" alt="image" src="https://github.com/user-attachments/assets/23724d88-8380-441e-bcfb-64eb75ebf7c4" />


## Code0 development activity log

### Phase 6: Final testing and quality assurance

- Executed the backend test suite: 8 passed, 0 failed.
- Executed client lint: exit code 0 with three `set-state-in-effect` and two `only-export-components` warnings.
- The CodeZero terminal production build transformed 2,325 modules, then failed with `EPERM` while clearing `client/dist/assets`. The user reported a successful build from their terminal; that result is recorded as user-reported, not as a successful CodeZero terminal run.
- Browser-level checks and live MongoDB-backed flows were not independently run. The API tests use injected models, so these remain follow-up manual verification.

## Code0 Development Activities — Job Tracker

1. Backend setup and API foundation
   How Code0 helped: Built the Express and MongoDB server foundation, including database connection handling, a health check, CORS, and error responses.
   What I independently verified: Reviewed the server structure and setup instructions in the project files.
   Outcome: The project has a documented API foundation for authentication and job management.
2. User registration and login
   How Code0 helped: Added account registration and login with input validation, normalized email addresses, bcrypt password hashing, and JWT responses.
   What I independently verified: Reviewed the authentication tests, which cover valid and invalid credentials, duplicate registration, token contents, and password fields being excluded from responses.
   Outcome: Users can authenticate, and API responses do not expose password data.
3. Job application management
   How Code0 helped: Implemented create, list, view, update, and delete endpoints, with search, status filtering, and ownership checks.
   What I independently verified: Reviewed the job API tests covering CRUD operations, invalid inputs and IDs, filtering, authentication, and access to another user’s records.
   Outcome: Signed-in users can manage their own job applications through the API.
4. React job-tracking interface
   How Code0 helped: Replaced the starter screen with login and registration pages, a dashboard, a searchable application list, job details, and forms for adding and editing applications.
   What I independently verified: Reviewed the frontend routes, API client, shared components, and README feature description. I also ran the client build successfully in my terminal. Code0’s build attempt hit an EPERM error.
   Outcome: The frontend is integrated with the API. Browser-level behavior has not been independently exercised.
5. Integration and quality checks
   How Code0 helped: Connected frontend actions to API calls and added success, loading, empty, and error feedback.
   What I independently verified: Confirmed the backend suite passed all 8 tests and client lint exited successfully with 5 warnings. Live MongoDB and browser checks were not run.
   Outcome: API behavior has automated test coverage; live end-to-end verification remains outstanding.
   
## Final outcome

Phases 1–5 provide the server, authentication, job APIs, React interface, and frontend/backend integration. Phase 6 backend tests passed (8/8) and lint exited successfully with five warnings. The user reports a successful frontend build, while the build run in the CodeZero terminal hit an `EPERM` clearing `client/dist/assets`. Live browser and MongoDB-backed verification remains outstanding.
