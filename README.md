# RelayDesk
**Intelligent Responsibility Handover & Accountability Platform**

RelayDesk helps teams transfer unfinished work without losing context. Employees create handovers, validate their completeness, receive risk assessments and assignee suggestions, track blockers, and preserve an auditable history.

## Features
1. Core handover workflow: create, assign, accept, reject, update, complete.
2. Handover completeness checker: checks description, current progress, next action, due date and blocker context.
3. Dynamic risk scoring: deterministic rule-based score from urgency, overdue state, priority, missing acknowledgement and blockers.
4. Smart assignee recommendation: ranks active team members using department, skills and current workload.
5. Blocker/dependency detection: links prerequisite tasks and prevents completion while prerequisites remain open.
6. Activity audit trail: records important changes and displays chronological history.
7. Analytics dashboard: workload, statuses, risk levels, completion and overdue summaries.

Additional: JWT authentication, role-based access, notifications, search/filtering, demo seed script.

## Stack
- React + Vite
- Node.js + Express
- MongoDB + Mongoose
- JWT + bcryptjs
- Recharts, Lucide React

## Project structure
```text
RelayDesk/
  client/       React application
  server/       Express API, models, routes, services
```

## Requirements
- Node.js 18+
- MongoDB Atlas account or local MongoDB
- npm

## Setup
### 1. Backend
```bash
cd server
cp .env.example .env
npm install
```
Set `MONGO_URI` and `JWT_SECRET` in `server/.env`, then:
```bash
npm run seed
npm run dev
```
API runs at `http://localhost:5000`; health check: `http://localhost:5000/api/health`.

Demo accounts created by seed:
- `admin@relaydesk.demo` / `RelayDesk123!`
- `manager@relaydesk.demo` / `RelayDesk123!`
- `employee@relaydesk.demo` / `RelayDesk123!`

### 2. Frontend
Open another terminal:
```bash
cd client
npm install
npm run dev
```
Open the Vite URL, normally `http://localhost:5173`.

Set `VITE_API_URL` in `client/.env` only if the API is not running at `http://localhost:5000/api`.

## Workflow
1. Register or sign in.
2. Create a handover with a title, description, current progress, next action, department, priority and due date.
3. Use **Recommendations** to see suggested assignees.
4. Assign the handover to a team member.
5. The recipient accepts, rejects with a reason, or requests clarification.
6. Add dependencies where needed. A handover cannot be completed while its dependencies are unresolved.
7. View completeness, risk score, blockers and activity history on the detail view.
8. Use Analytics to monitor workload and operational risk.

## API overview
- `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`
- `GET/POST /api/handovers`
- `GET/PATCH/DELETE /api/handovers/:id`
- `POST /api/handovers/:id/assign`
- `POST /api/handovers/:id/acknowledge`
- `POST /api/handovers/:id/comments`
- `POST /api/handovers/:id/dependencies`
- `POST /api/handovers/:id/complete`
- `GET /api/handovers/:id/activities`
- `GET /api/analytics/overview`
- `GET /api/users`, `GET /api/users/recommendations/:handoverId`
- `GET /api/notifications`, `PATCH /api/notifications/:id/read`

All protected routes require `Authorization: Bearer <token>`.

## Testing
Run backend tests:
```bash
cd server
npm test
```
The tests cover pure completeness and risk-scoring logic. Also manually test the complete user workflow against a configured MongoDB instance. No live Atlas connection can be verified until you add your own credentials.

## Code0 development experience
Complete this section with genuine activities performed in Code0 during your development:
1. **[Activity]** Prompt: [paste actual prompt]. Code0 suggestion: [summary]. Independent verification: [tests/files checked]. Outcome: [result].
2. **[Activity]** Prompt: [paste actual prompt]. Code0 suggestion: [summary]. Independent verification: [tests/files checked]. Outcome: [result].
3. **[Activity]** Prompt: [paste actual prompt]. Code0 suggestion: [summary]. Independent verification: [tests/files checked]. Outcome: [result].
4. **[Optional activity]** ...
5. **[Optional activity]** ...

Do not claim Code0 activities that you did not actually perform.

## Known limitations
- Email/SMS delivery is not configured; notifications are stored in-app.
- Risk scoring and assignee recommendations are transparent rule-based heuristics, not machine-learning predictions.
- File upload and real-time sockets are not included.
- The demo seed script is intended for a development database only.
- Role checks are implemented for core actions; review organizational policy requirements before production deployment.

## Security notes
- Keep `.env` private; never commit MongoDB credentials or JWT secrets.
- Change demo passwords before any shared deployment.
- Configure Atlas Network Access for your development IP.
- For production, use HTTPS, a strong secret, rate limiting, backups and stricter authorization policies.
