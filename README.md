# SupportDesk-MERN - Support Ticket Management System

SupportDesk is a full-stack MERN application for recording and tracking technical support requests. It gives a support team one place to create tickets, prioritize and update their status, find requests, and review current workload.

## The Problem

Support requests often arrive through disconnected channels and are difficult to prioritize or follow through. SupportDesk centralizes each request with its description, category, priority, status, and timestamps so the team can find work and see what remains open.

## Features

- Live dashboard counts for total, open, in-progress, and resolved tickets.
- Create tickets with required title, description, category, and priority.
- View, update, and delete tickets.
- Search ticket title, description, and category.
- Filter by status, priority, and category; combine filters and paginate results.
- Responsive dashboard, ticket list, and ticket detail views.
- MongoDB connection-aware health endpoint and user-friendly request errors.

## Technology Stack

| Technology | Purpose |
| --- | --- |
| MongoDB Atlas | Hosted document database for ticket records. |
| Mongoose | Ticket schema, validation, timestamps, and database operations. |
| Node.js | JavaScript runtime for the API server. |
| Express.js | HTTP API, middleware, routing, and error responses. |
| React | Component-based user interface. |
| Vite | Frontend development server and production build. |
| Axios | Centralized frontend HTTP client. |
| React Router DOM | Client-side page navigation. |
| JavaScript and CSS | Application logic and responsive styling. |

## Architecture

```mermaid
flowchart LR
    Agent[Support agent] --> UI[React application - Vite]
    UI -->|Axios requests| API[Express REST API]
    API --> Routes[Ticket routes]
    Routes --> Controllers[Ticket controllers]
    Controllers --> ODM[Mongoose model]
    ODM --> DB[(MongoDB Atlas)]
```

The browser uses the shared Axios client in `frontend/src/services/api.js`. Ticket service functions call the Express API at `VITE_API_URL`. Express validates and routes requests to ticket controllers; controllers use the Mongoose model to read or write MongoDB Atlas. The backend connects to MongoDB before it starts listening.

## Project Structure

```text
SupportDesk/
├── backend/
│   ├── config/db.js
│   ├── controllers/ticketController.js
│   ├── middleware/errorMiddleware.js
│   ├── models/Ticket.js
│   ├── routes/ticketRoutes.js
│   ├── .env.example
│   ├── package.json
│   ├── package-lock.json
│   └── server.js
├── frontend/
│   ├── public/                 # Static frontend assets
│   ├── src/
│   │   ├── assets/             # Frontend assets
│   │   ├── components/         # Shared layout, table, badges, dialogs
│   │   ├── pages/              # Dashboard and ticket pages
│   │   ├── services/           # Axios client and ticket API functions
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   ├── package.json
│   └── package-lock.json
├── docs/screenshots/
│   ├── dashboard.png
│   ├── create-ticket.png
│   ├── tickets.png
│   └── ticket-details.png
├── .gitignore
├── package.json               # Root convenience scripts
└── README.md
```

## Ticket Schema

`Ticket` is stored in MongoDB with Mongoose-managed `createdAt` and `updatedAt` timestamps.

| Field | Type | Rules/default |
| --- | --- | --- |
| `title` | String | Required, trimmed, non-empty. |
| `description` | String | Required, trimmed, non-empty. |
| `category` | String | Required, trimmed, non-empty. The UI offers Technical Issue, Bug, Account Issue, and Other. |
| `priority` | String | `Low`, `Medium`, or `High`; defaults to `Medium`. |
| `status` | String | `Open`, `In Progress`, or `Resolved`; defaults to `Open`. |
| `createdAt` | Date | Set automatically on creation. |
| `updatedAt` | Date | Maintained automatically on updates. |

## API

Base URL: `http://localhost:5002` (set `PORT` to change it).

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `GET` | `/api/health` | Reports API and live MongoDB connection status. |
| `POST` | `/api/tickets` | Creates a ticket; returns `201` and the saved record. |
| `GET` | `/api/tickets` | Lists tickets with optional search, filters, and pagination. |
| `GET` | `/api/tickets/stats` | Returns live ticket counts grouped by status. |
| `GET` | `/api/tickets/:id` | Retrieves a ticket by MongoDB ObjectId. |
| `PUT` | `/api/tickets/:id` | Validates and updates supported ticket fields. |
| `DELETE` | `/api/tickets/:id` | Deletes a ticket by ID. |

List query parameters can be combined:

```text
/api/tickets?search=login&status=Open&priority=High&category=Technical%20Issue&page=1&limit=10
```

Search is case-insensitive across title, description, and category. Pagination defaults to `page=1` and `limit=10`; the maximum limit is 100. Invalid filters or pagination values return `400`. Invalid ObjectIds return `400`, missing tickets return `404`, and database connectivity errors return a sanitized `503` response when the server is already running.

Example statistics response:

```json
{
  "success": true,
  "data": {
    "totalTickets": 2,
    "openTickets": 1,
    "inProgressTickets": 1,
    "resolvedTickets": 0
  }
}
```

The counts above illustrate the response shape; values are calculated from the database and vary with its records.

## Requirements and Installation

Install Node.js 20.19+ (or a compatible newer LTS release) and npm. From the project root, install each application independently:

```powershell
Set-Location frontend
npm install
Set-Location ..\backend
npm install
```

## Environment Configuration

Create `backend/.env` from `backend/.env.example` if it does not already exist. Set `MONGO_URI` to the connection string from your own MongoDB Atlas project and configure the Atlas network access list for your development environment.

```env
PORT=5002
MONGO_URI=your_mongodb_connection_string
```

The frontend works with the documented local backend default. To configure it explicitly, create `frontend/.env` from `frontend/.env.example`:

```env
VITE_API_URL=http://localhost:5002/api
```

Restart Vite after changing frontend environment variables. `.env` files are ignored by Git; `.env.example` files contain placeholders only. Never commit credentials or paste them into documentation.

## Run Locally

Start the backend in one terminal:

```powershell
Set-Location backend
npm run dev
```

Start the frontend in a second terminal:

```powershell
Set-Location frontend
npm run dev
```

The backend uses port `5002` in the supplied environment example. Vite uses `5173` by default and selects another free port (for example `5174`) if `5173` is occupied. Root convenience scripts are also available in separate terminals: `npm run dev:backend` and `npm run dev:frontend`.

Check the API and database connection:

```powershell
Invoke-RestMethod http://localhost:5002/api/health
```

The health response includes `database.status: "connected"` when Mongoose is connected. The backend intentionally does not start listening if its initial database connection fails.

## Testing and Verification

Manual integration checks were performed in the development workspace against MongoDB Atlas:

- Created a ticket in the React form, read it back from the list/details views, updated its fields and status, observed dashboard counts change, and deleted the test record.
- Verified title and description search, individual and combined status/priority/category filters, and pagination (10 records on page one and one on page two in a temporary test set). Temporary QA records were removed afterward.
- Verified required-field validation, invalid IDs, missing tickets, invalid filters, network-unavailable messaging, and fail-closed startup when MongoDB was unreachable.
- Checked desktop, laptop, tablet, and mobile layouts at 1440px, 1024px, 768px, and 390px. The page had no horizontal overflow; the table uses its own horizontal scroller on narrow screens.
- `npm run lint`, `npm run build`, and dependency audits passed; both audits reported zero vulnerabilities. Backend syntax checks, live health, and Atlas connectivity checks passed.

These are manual smoke/integration checks; no automated unit-test suite is currently configured.

## Screenshots

Screenshots below were captured from the running application at desktop size. The ticket-list image shows its search/filter controls and table header; row content is intentionally cropped to avoid publishing unrelated development ticket data.

### Dashboard

![SupportDesk dashboard statistics](docs/screenshots/dashboard.png)

### Create Ticket

![SupportDesk create ticket form](docs/screenshots/create-ticket.png)

### Ticket Listing

![SupportDesk ticket listing controls](docs/screenshots/tickets.png)

### Ticket Details

![SupportDesk ticket details](docs/screenshots/ticket-details.png)

The detail screenshot uses a temporary generic sample ticket, which was deleted from MongoDB after capture.

## AI-Assisted Development Experience - Code0

The activities below describe work completed in this project and the checks performed against it.

### 1. Project Architecture and Setup

- **Task:** Establish separate Vite/React and Express/Mongoose applications, package scripts, environment examples, and ignore rules.
- **Code0 assistance:** Inspected the existing workspace, created the SupportDesk project structure, installed dependencies, and documented local run commands.
- **Independent verification:** Checked dependency installs, lint/build commands, ignored environment paths, and the live frontend/backend URLs.
- **Outcome:** The frontend and backend remain independently runnable; secrets stay in ignored local environment files.

### 2. React Component Development

- **Task:** Build dashboard, ticket form, list, details, responsive navigation, and reusable status/priority/table/dialog components.
- **Code0 assistance:** Implemented React Router pages, Axios-backed service calls, form validation, loading/empty/error states, and mobile navigation.
- **Independent verification:** Exercised create, search/filter, pagination, edit, and delete flows in the browser; checked layouts at four viewport widths.
- **Outcome:** The React interface uses live API data and supports the ticket workflow without mock dashboard statistics.

### 3. Express REST API Development

- **Task:** Implement ticket CRUD, query filters, pagination, statistics, and consistent validation/error responses.
- **Code0 assistance:** Implemented the Mongoose model, controller functions, ordered routes, and error middleware.
- **Independent verification:** Sent HTTP requests for valid/invalid creation, list/detail, update/delete, invalid IDs, filters, search, pagination, and stats.
- **Outcome:** The API returns persisted records and database-derived totals with validation and sanitized server errors.

### 4. MongoDB Integration and Validation

- **Task:** Connect the backend to MongoDB Atlas and surface actual connection status.
- **Code0 assistance:** Wired dotenv/Mongoose startup, fail-closed server listening, and the connection-aware health response without logging credentials.
- **Independent verification:** Confirmed the Atlas health response, created/read/updated/deleted a temporary ticket, and simulated an unreachable MongoDB endpoint.
- **Outcome:** The backend starts on successful connection and does not listen when its initial database connection fails.

### 5. Debugging, Testing, and Refinement

- **Task:** Resolve port conflicts and integration/quality issues found during testing.
- **Code0 assistance:** Aligned the frontend API default with backend port 5002, improved offline error messaging, removed a no-op interceptor, and updated the Mongoose 9 return-document option.
- **Independent verification:** Re-ran lint/build/audit, tested the API health response, performed browser smoke tests, and checked responsive widths.
- **Outcome:** The documented development configuration matches the running services; frontend audits reported no vulnerabilities.

## Known Limitations

- Authentication and authorization are not implemented; ticket endpoints are currently public and must not be exposed as-is for sensitive production workloads.
- The backend CORS middleware currently allows all origins. Restrict it to the deployed frontend origin before production deployment.
- No automated unit or end-to-end test runner is configured; the recorded checks are manual integration tests.

## GitHub Submission

The target repository is [sounds034/SupportDesk-MERN](https://github.com/sounds034/SupportDesk-MERN), configured as this project's `origin`. Before pushing, review the branch and staged changes, and confirm local environment files remain ignored:

```powershell
git status --short
git check-ignore -v backend/.env frontend/.env
git push -u origin main
```

Before deployment, configure `MONGO_URI` and `VITE_API_URL` in the hosting provider's secret/environment settings, serve the frontend over HTTPS, restrict CORS, and review Atlas network access. Do not commit credentials.
## Developer

Developed by Soundarya Lahari.

## Project

SupportDesk – Support Ticket Management System

Built using MongoDB, Express.js, React.js and Node.js.
## 🎥 Project Demonstration

Watch the complete demonstration of SupportDesk:

[▶ Watch SupportDesk – MERN Stack Demo]https://drive.google.com/file/d/1hyT0xIBNZF2vSJX2mweaeg-PqEOdxuFG/view?usp=drive_link

The demonstration covers:

- Dashboard and ticket statistics
- Creating support tickets
- Viewing and managing tickets
- Searching and filtering
- Updating ticket status and priority
- Deleting tickets

**Project Repository:** https://github.com/sounds034/SupportDesk-MERN