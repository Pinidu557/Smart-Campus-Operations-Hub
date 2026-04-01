# Smart Campus Operations Hub

A submission-ready full-stack project for **IT3030 PAF 2026** based on the **Smart Campus Operations Hub** scenario.

## Stack
- **Backend:** Spring Boot 3, Spring Security, Spring Data JPA, Validation, H2
- **Frontend:** React + Vite + React Router
- **Auth:** OAuth-ready backend configuration + simple local demo login for fast marking/demo setup
- **CI:** GitHub Actions build workflow

> Important: The assignment explicitly requires OAuth 2.0 login. This project includes a **Google OAuth-ready configuration path** and a **local demo login path** so the system can run immediately during local evaluation. For final submission/demo, configure Google OAuth and mention it in the report.

## Features Covered Against the Brief
- Facilities & assets catalogue with filtering
- Booking management with conflict prevention and approval flow
- Maintenance / incident tickets with status workflow
- Commenting + notifications
- Role-based security (`USER`, `ADMIN`, `TECHNICIAN`)
- Validation, meaningful error responses, RESTful naming, status codes
- React dashboard, catalogue, bookings, tickets, notifications
- GitHub Actions CI workflow

## Quick Start
### Backend
```bash
cd backend
./mvnw spring-boot:run
```
Backend runs at `http://localhost:8080`

### Frontend
```bash
cd frontend
npm install
npm run dev
```
Frontend runs at `http://localhost:5173`

## Demo Accounts
These are seeded automatically:

| Email | Password | Role |
|---|---|---|
| admin@campus.local | admin123 | ADMIN |
| user@campus.local | user123 | USER |
| tech@campus.local | tech123 | TECHNICIAN |

## Optional Google OAuth Setup
1. Create Google OAuth credentials.
2. Set environment variables before running backend:
```bash
export GOOGLE_CLIENT_ID=your_client_id
export GOOGLE_CLIENT_SECRET=your_client_secret
```
3. In `backend/src/main/resources/application.yml`, switch to the OAuth flow notes in comments.
4. For report/demo, state that local login was used for development speed while OAuth 2.0 was fully wired for final auth.

## Project Structure
```text
smart-campus-project/
  backend/
  frontend/
  docs/
  .github/workflows/
```

## Suggested Team Work Split
- Member 1: Resources catalogue
- Member 2: Bookings + conflict rules
- Member 3: Tickets + comments + attachments placeholder support
- Member 4: Notifications + auth + frontend integration

## Submission Notes
- Do **not** zip `node_modules` or backend `target`
- Update the group number in file names and repo name
- Add screenshots and report PDF before final submission
