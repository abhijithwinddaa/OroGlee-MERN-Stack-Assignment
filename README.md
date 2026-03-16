# OroGlee MERN Stack Assignment

Dentist Appointment Booking Platform built with React, Tailwind CSS, Express, and SQLite-style persistence using `sql.js`.

## Tech Stack

- Frontend: React 19, TypeScript, Vite, Tailwind CSS, React Router
- Backend: Node.js, Express, `sql.js`
- Database: SQLite-compatible local persistence stored in `server/data/oroglee.sqlite`

## Features

- Responsive dentist listing page with search and city filter
- Dentist cards with photo, qualification, experience, clinic details, and booking CTA
- Appointment booking modal with validation, loading, success, and error states
- Admin panel showing appointments with status controls, sortable columns, and server-side pagination
- REST API for dentists and appointments
- Seeded dentist data so the platform works immediately after setup
- Backend API tests using Node test runner and Supertest

## Project Structure

```text
.
├── client
│   └── src
│       ├── components
│       ├── pages
│       ├── api.ts
│       └── types
├── server
│   └── src
│       ├── data
│       ├── db
│       ├── routes
│       └── index.js
└── README.md
```

## Setup Instructions

### Prerequisites

- Node.js 18+
- npm 9+

### Install Dependencies

From the project root:

```bash
npm run bootstrap
```

### Run in Development

```bash
npm run dev
```

Applications:

- Frontend: `http://localhost:5173`
- Backend API: `http://localhost:5000/api`

### Production Build

```bash
npm run build
```

### Start Backend Only

```bash
npm run start
```

### Run Backend Tests

```bash
npm --prefix server test
```

## API Endpoints

### Dentist APIs

- `GET /api/dentists` - fetch all dentists
- `POST /api/dentists` - add a new dentist

Sample payload:

```json
{
  "name": "Dr. Kavya Rao",
  "qualification": "BDS, Endodontist",
  "experience": 7,
  "clinicName": "Bright Root Clinic",
  "address": "14 MG Road",
  "location": "Bengaluru",
  "photoUrl": "https://example.com/doctor.jpg",
  "specialization": "Endodontics"
}
```

### Appointment APIs

- `GET /api/appointments?page=1&limit=6&status=All` - fetch paginated appointments (optional status filter: All, Booked, Completed, Cancelled)
- `POST /api/appointments` - create an appointment
- `PATCH /api/appointments/:id/status` - update appointment status

Sample payload:

```json
{
  "dentistId": 1,
  "patientName": "Rahul Sharma",
  "age": 29,
  "gender": "Male",
  "appointmentDate": "2026-03-20"
}
```

Status update payload:

```json
{
  "status": "Completed"
}
```

## Architecture Overview

- The frontend uses React Router for navigation between the listing page and the admin panel.
- `client/src/api.ts` centralizes all Fetch API communication.
- The backend uses Express routers to separate dentist and appointment concerns.
- `server/src/db/database.js` initializes the SQLite-compatible store, creates tables, seeds dentist data, and persists updates to disk.
- Appointment rows are joined with dentist data before being returned to the admin UI.
- Appointments endpoint supports pagination metadata to keep admin list scalable.
- Status updates are handled through a dedicated PATCH endpoint.

## Detailed Application Walkthrough

### 1) User Flow (Dentist Listing + Booking)

- The app opens at `/` and fetches dentists from `GET /api/dentists`.
- Cards display all required fields: photo, name, qualification, experience, clinic, address, location.
- User can search and filter by city before booking.
- Clicking **Book Appointment** opens a modal form.
- On submit, frontend calls `POST /api/appointments` with patient details and selected dentist ID.
- Backend validates payload and stores the appointment with default status `Booked`.
- Success or error state is shown immediately in the UI.

### 2) Admin Flow (Appointments Management)

- The `/admin` page fetches appointments from `GET /api/appointments?page=&limit=&status=`.
- Response includes both appointment rows and pagination metadata.
- Admin can:
  - filter by status (`All`, `Booked`, `Completed`, `Cancelled`)
  - paginate through data
  - sort visible rows by patient name, appointment date, or status
  - update status via `PATCH /api/appointments/:id/status`

### 3) Backend Data Layer

- `sql.js` provides SQLite-compatible storage in Node without external DB setup.
- Database file is persisted at `server/data/oroglee.sqlite`.
- Tables:
  - `dentists`
  - `appointments` (FK to `dentists`)
- Seed dentists are inserted only when the dentist table is empty.

## React Optimization Techniques Implemented

### Route-level code splitting

- `React.lazy` + `Suspense` is used in `client/src/App.tsx`.
- Home and Admin pages are loaded on demand, reducing initial bundle cost.

### Component memoization

- `React.memo` is applied to reusable UI components:
  - `SectionHeading`
  - `DentistCard`
  - `AppointmentTable`
- This prevents rerenders when props are unchanged.

### Deferred search input

- `useDeferredValue` is used in `HomePage` for search.
- Fast typing remains smooth while filtering is computed with deferred state.

### Stable callbacks

- `useCallback` is used for event handlers and data loaders in Home/Admin pages.
- This keeps function references stable and improves memoized child rendering.

### Derived state memoization

- `useMemo` is used for:
  - filtered dentists
  - location options
  - dashboard stats
  - sorted appointment rows
- Avoids recomputing expensive list transforms on every render.

## API Validation and Reliability Techniques

- Input sanitization (`trim`, whitespace normalization) for text fields.
- Numeric safety checks for ids and age.
- Date validation including past-date rejection for appointments.
- Controlled enum validation for gender and appointment status.
- Centralized error middleware for consistent API error responses.

## Testing Strategy

- Backend tests cover critical APIs:
  - health check
  - dentist listing
  - appointment creation
  - paginated appointments retrieval
  - appointment status update
- Tests use a dedicated sqlite file (`oroglee.test.sqlite`) to avoid polluting runtime data.

## Assignment Coverage

- Dentist listing page: implemented
- Book appointment flow: implemented
- Admin panel with appointments table: implemented
- RESTful API structure: implemented
- Responsive Tailwind UI: implemented
- Loading, error, and success states: implemented
- Bonus search and filter: implemented
- Bonus appointment status workflow: implemented
- Bonus pagination: implemented
- Bonus sortable admin columns: implemented

## Deployment Notes

- Frontend can be deployed to Netlify or Vercel.
- Backend can be deployed to Render, Railway, or any Node host.
- Set `VITE_API_URL` in the frontend environment if the API is hosted on a different domain.

### Recommended Free Setup (Netlify + Render)

1. Deploy backend on Render:

- Root directory: `server`
- Build command: `npm install`
- Start command: `npm start`
- After deployment, verify `https://<render-app>/api/health`

2. Deploy frontend on Netlify:

- Base directory: `client`
- Build command: `npm run build`
- Publish directory: `dist` (Netlify may display the resolved path as `client/dist` when the base directory is `client`)
- Environment variable: `VITE_API_URL=https://<render-app>/api`

3. Redeploy frontend after setting `VITE_API_URL` and verify booking + admin flow end-to-end.

## Submission Links

- GitHub Repository: `https://github.com/abhijithwinddaa/OroGlee-MERN-Stack-Assignment`
- Frontend Live URL: `https://oroglee-mern-stack-assignment.netlify.app/`
- Backend Live URL: `https://oroglee-mern-stack-assignment.onrender.com`
- Screen Recording (optional): `<add-recording-link>`

## Submission Checklist

- GitHub repository link
- README with setup and architecture details
- Live frontend link
- Live backend link or integrated deployed app link
- Optional screen recording walkthrough
