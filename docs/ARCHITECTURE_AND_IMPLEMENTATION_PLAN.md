# MarketPulse — Architecture and Implementation Plan

> **Status:** Proposed design  
> **Project:** MarketPulse, an educational B2B sales and marketing intelligence platform inspired by account-based marketing concepts.  
> **Architecture baseline:** MERN (MongoDB, Express.js, React.js, Node.js).

This document translates the supplied project requirements into a buildable architecture and phased implementation plan. The repository currently contains only a README; the structure and modules below are proposals, not descriptions of already implemented code.

## 1. Goals and scope

MarketPulse will provide a centralized workflow for managing target companies, contacts, sales leads, website engagement, buying intent, marketing campaigns, follow-up tasks, notifications, and business analytics.

### Core delivery scope

- Authentication, user profiles, and backend-enforced role-based access.
- Company/account and contact management.
- Lead pipeline and assignment.
- Demonstration-site activity tracking.
- Backend intent scoring, normalized to 0–100.
- Campaign creation and audience selection.
- Dashboard analytics based on persisted data.
- Task management and persisted, real-time notifications.

### Optional extensions

AI account summaries, AI sales assistance, natural-language search, advanced intent scoring, and AI campaign generation are post-core extensions. They should not block delivery of the required modules.

### Out of scope for the educational version

Commercial-grade anonymous visitor identification, IP-based company enrichment, and mandatory third-party email/ad delivery are not required. Visitor-to-company association can use a demonstration form or simulated identity.

## 2. System architecture

The application is organized as a React client, an Express REST API, and MongoDB persistence. The backend owns authorization, validation, business rules, scoring, and analytics; the frontend is not a security boundary.

```mermaid
flowchart LR
  U[Sales / Marketing / Admin users] --> FE[React web application]
  V[Demonstration ERP website] -->|tracked events| API
  FE -->|HTTPS REST + JWT| API[Node.js / Express API]
  FE <-->|Socket.IO| RT[Realtime notification channel]
  API --> AUTH[Authentication & RBAC]
  API --> SVC[Domain services]
  SVC --> DB[(MongoDB)]
  SVC --> SCORE[Intent scoring service]
  SVC --> ANALYTICS[Aggregation / analytics]
  SVC --> NOTIFY[Notification service]
  NOTIFY --> DB
  NOTIFY --> RT
```

### Main responsibilities

| Layer | Responsibilities |
|---|---|
| React client | Role-aware navigation, forms, tables, charts, client-side validation, loading/error states |
| Express API | REST endpoints, authentication middleware, request validation, response shaping, centralized errors |
| Domain services | Company, contact, lead, campaign, task, activity, scoring, and notification rules |
| MongoDB / Mongoose | Persistence, schema validation, references, indexes, timestamps, aggregation |
| Socket.IO | Deliver notification events to authenticated users in real time |
| Demo website | Simulate product/pricing visits, brochure downloads, enquiries, and repeat visits |

### Suggested repository layout

The repository is currently minimal. Adopt a monorepo-style layout as implementation begins:

```text
Demandbase/
├── README.md
├── docs/
│   └── ARCHITECTURE_AND_IMPLEMENTATION_PLAN.md
├── backend/
│   ├── config/             # environment and database setup
│   ├── models/             # Mongoose schemas
│   ├── routes/             # REST route declarations
│   ├── controllers/        # HTTP request/response handling
│   ├── middleware/         # auth, RBAC, validation, error handling
│   ├── services/           # domain and business logic
│   ├── validators/         # request schemas
│   ├── sockets/            # Socket.IO setup and handlers
│   ├── utils/              # shared helpers
│   ├── app.js
│   └── server.js
├── frontend/
│   ├── public/
│   └── src/
│       ├── api/             # Axios client and API modules
│       ├── assets/
│       ├── components/      # reusable UI
│       ├── features/        # feature-oriented screens and logic
│       ├── hooks/
│       ├── layouts/
│       ├── routes/          # protected routes and role gates
│       ├── context/          # auth/session state
│       └── App.jsx
└── demo-website/            # tracked fictional ERP marketing site
```

Keep controllers thin: parse validated input, invoke a service, and return an HTTP response. Do not place business rules in route declarations or React components.

## 3. Domain model and database design

Use separate collections for the principal business entities. Store references as MongoDB ObjectIds and use Mongoose timestamps. Add indexes based on real query patterns; avoid duplicating full related records.

| Collection | Main fields and relationships |
|---|---|
| **Users** | name, email (unique), passwordHash, role, active; timestamps |
| **Companies** | name, website, industry, location, employeeCount, annualRevenue, companySize, status, intentScore; timestamps |
| **Contacts** | firstName, lastName, email, phone, designation, companyId → Company |
| **Leads** | title/name, companyId → Company, contactId → Contact, assignedTo → User, status, value, notes, followUpAt |
| **Activities** | companyId and/or visitorId, eventType, page, sessionId, occurredAt, metadata, idempotencyKey |
| **Campaigns** | name, description, target criteria, startDate, endDate, status, createdBy → User |
| **CampaignAccounts** | campaignId → Campaign, companyId → Company, selection/source metadata; unique campaign/company pair |
| **Tasks** | title, description, assignedTo → User, companyId and/or leadId, dueDate, status |
| **Notifications** | recipientId → User, type, title, message, related entity reference, readAt |

### Data integrity and indexes

- Require and normalize user email; never return passwordHash in API responses.
- Index Users.email uniquely.
- Index Companies.name and commonly filtered fields such as industry, location, companySize, status, and intentScore.
- Index Contacts.companyId and Leads.companyId, assignedTo, and status.
- Index Activities by companyId + occurredAt and idempotencyKey (unique when supplied).
- Index CampaignAccounts by campaignId and companyId; enforce a unique compound index.
- Index Tasks by assignedTo + status + dueDate and Notifications by recipientId + createdAt.
- Validate ObjectIds and referenced records before writes. Use transactions for multi-document operations when the deployment supports them.
- Define retention and deletion behavior for activity and notification records before production use.

### Relationship overview

```mermaid
erDiagram
  USERS ||--o{ LEADS : assigned_to
  USERS ||--o{ TASKS : assigned_to
  USERS ||--o{ CAMPAIGNS : creates
  USERS ||--o{ NOTIFICATIONS : receives
  COMPANIES ||--o{ CONTACTS : has
  COMPANIES ||--o{ LEADS : has
  COMPANIES ||--o{ ACTIVITIES : generates
  COMPANIES ||--o{ CAMPAIGN_ACCOUNTS : targeted
  CAMPAIGNS ||--o{ CAMPAIGN_ACCOUNTS : includes
  LEADS ||--o{ TASKS : follow_up
```

A lead may reference a contact, but contact association should remain optional when a lead is first captured. Activities may reference a company directly or use the educational visitor/session association described below.

## 4. Authentication and authorization

### Authentication flow

1. Register or provision a user; validate input and hash passwords with bcrypt.
2. Login verifies the password and issues a signed JWT with a short, documented expiry.
3. The frontend stores session credentials using a deliberate secure strategy. Prefer an HttpOnly, Secure, SameSite cookie for browser sessions; if bearer tokens are used instead, document the storage and XSS trade-offs.
4. Authentication middleware verifies token signature and expiry on every protected API request.
5. Logout invalidates the client session; if immediate server-side revocation is required, add refresh-token/session storage and revocation.

### Roles

| Capability | Admin | Sales Manager | Sales Representative | Marketing Manager |
|---|---:|---:|---:|---:|
| Manage users and roles | Yes | No | No | No |
| View all companies | Yes | Yes | Assigned scope | Yes |
| Create/update company records | Yes | Yes | Assigned scope, as permitted | Read / audience selection |
| Manage team assignments | Yes | Yes | No | No |
| Manage leads | Yes | Team scope | Assigned leads | Read relevant campaign outcomes |
| Create/manage campaigns | Yes | No | No | Yes |
| View analytics | All | Sales scope | Own scope | Marketing scope |
| Manage own tasks/profile | Yes | Yes | Yes | Yes |
| Manage system settings | Yes | No | No | No |

Implement authorization in backend middleware and service-level ownership checks. Frontend route guards improve usability but must never replace API authorization. Treat role permissions as an explicit policy matrix and test both allowed and denied actions.

## 5. API design

Use a versionable REST API under `/api`. Return consistent JSON responses and meaningful HTTP status codes. Apply pagination, filtering, sorting, validation, and authorization on the server.

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/auth/register` | Register user (or restrict to invited/admin-created users according to deployment policy) |
| POST | `/api/auth/login` | Authenticate |
| POST | `/api/auth/logout` | End session |
| GET / PUT | `/api/users/me` | Read/update current profile |
| GET / POST | `/api/users` | List/create users (admin policy) |
| GET / PUT / DELETE | `/api/users/:id` | Manage user (admin policy) |
| GET / POST | `/api/companies` | List/create companies |
| GET / PUT / DELETE | `/api/companies/:id` | Read/update/archive company |
| GET / POST | `/api/companies/:id/contacts` | List/create company contacts |
| GET / POST | `/api/contacts` | List/create contacts |
| PUT / DELETE | `/api/contacts/:id` | Update/delete contact |
| GET / POST | `/api/leads` | List/create leads |
| GET / PUT / DELETE | `/api/leads/:id` | Read/update/archive lead |
| POST | `/api/activities` | Record tracked event |
| GET | `/api/companies/:id/activities` | Company activity timeline |
| GET / POST | `/api/campaigns` | List/create campaigns |
| GET / PUT / DELETE | `/api/campaigns/:id` | Read/update/archive campaign |
| GET / POST | `/api/campaigns/:id/accounts` | List or select target accounts |
| GET / POST | `/api/tasks` | List/create tasks |
| PUT | `/api/tasks/:id` | Update task |
| GET | `/api/notifications` | List current user's notifications |
| PATCH | `/api/notifications/:id/read` | Mark notification read |
| GET | `/api/analytics/dashboard` | Role-scoped dashboard metrics |
| GET | `/api/analytics/*` | Role-scoped chart data |

Suggested list query parameters: `page`, `limit`, `q`, `industry`, `location`, `companySize`, `status`, `sortBy`, and `sortOrder`. Whitelist sortable fields and cap page size. Use a consistent error shape, for example `{ "error": { "code": "VALIDATION_ERROR", "message": "..." } }`.

## 6. Activity tracking and intent scoring

### Educational tracking flow

1. The demo ERP site creates a stable visitor identifier and session identifier.
2. On tracked page views and actions, it posts an event to `POST /api/activities`.
3. A visitor can identify a demo company through a form or a seeded test mapping; do not infer company identity from IP addresses.
4. The API validates event type, page, timestamp, session, and association.
5. The activity service stores the event with an idempotency key to prevent duplicate processing.
6. The scoring service recalculates or incrementally updates the associated company's score.
7. When configured thresholds are crossed, the notification service persists a notification and emits a Socket.IO event to authorized recipients.

### Initial scoring rules

| Event | Points |
|---|---:|
| Homepage visit | +5 |
| Product page visit | +10 |
| Pricing page visit | +20 |
| Brochure download | +15 |
| Contact form submission | +30 |
| Repeated website visit | +10 |

Calculate the raw total from accepted, non-duplicate events, then normalize the displayed score to a maximum of 100. Classification: **Low** 0–39, **Medium** 40–69, **High** 70–100. Keep scoring on the backend and expose a score breakdown in company details.

Define “repeated visit” precisely before implementation (for example, a qualifying return visit in a distinct session) so page refreshes do not inflate the score. Make event ingestion idempotent and test duplicate submissions, concurrent events, and score recomputation. If score decay or time windows are introduced later, document them as a change to the initial rules.

## 7. Campaigns, analytics, tasks, and notifications

### Campaign audience selection

Campaign criteria include industry, location, minimum intent score, and company size. Build a server-side query from validated, whitelisted criteria. Persist selected accounts in CampaignAccounts so the target audience is auditable even if company attributes later change. Track enquiries and converted leads through explicit campaign attribution rather than guessing attribution from timing.

### Analytics

Use MongoDB aggregation pipelines over persisted records for:

- Leads by status.
- Companies by industry.
- Monthly lead generation.
- Campaign performance.
- High-intent companies.
- Sales representative performance.

Dashboard summary metrics include total companies, contacts, leads, high-intent accounts, active campaigns, converted leads, conversion rate, and estimated open pipeline value. Define pipeline value and conversion-rate denominators consistently. Apply the same role and ownership scopes as the underlying records.

### Tasks and notifications

Tasks support assignment, due dates, company/lead links, and Pending / In Progress / Completed states. Overdue should be derived from an incomplete task whose due date has passed, or persisted only if a reliable scheduled updater is implemented. Notifications are persisted before being emitted over Socket.IO. Authenticate socket connections and join users only to their own authorized notification channel.

## 8. Frontend application plan

Use React Router, a shared API client (Axios or Fetch), reusable form/table components, and Recharts or Chart.js.

### Primary routes

- `/login`, `/register`
- `/dashboard`
- `/companies`, `/companies/:id`
- `/contacts`
- `/leads`
- `/campaigns`, `/campaigns/:id`
- `/tasks`
- `/notifications`
- `/users` (admin only)
- `/profile`

### UI conventions

- Shared authenticated layout with role-aware navigation.
- Protected routes for signed-in users and permission-aware screens/actions.
- Server-side pagination and debounced search for large tables.
- Validated forms with field-level feedback.
- Loading, empty, success, and failure states for every data-driven screen.
- Responsive layouts and accessible labels/focus states.
- Charts consume API results; do not hardcode production dashboard metrics.

## 9. Implementation roadmap

Deliver in vertical slices so each milestone produces a testable end-to-end increment.

| Phase | Work items | Acceptance criteria |
|---|---|---|
| 0. Foundation and design | Confirm requirements, repo layout, environment strategy, database ERD, UI wireframes, API conventions | Reviewed schema and workflow; app skeleton runs locally |
| 1. Project setup | React and Express setup, Mongo connection, lint/format scripts, config validation, health endpoint | Client and API start; DB connection errors are handled; `.env.example` exists |
| 2. Authentication and RBAC | User schema, password hashing, JWT/session flow, auth middleware, role policies, protected UI | Valid login works; invalid login rejected; forbidden role requests return 403 |
| 3. Accounts and contacts | Company/contact schemas, CRUD, search/filter/sort/pagination, company detail view | CRUD persists; references validate; filters and pagination operate server-side |
| 4. Leads and tasks | Lead pipeline, assignment, notes, follow-ups, task CRUD and due-state handling | Reps see assigned work; managers see team scope; status changes persist |
| 5. Activity and intent | Demo site, event ingestion, visitor association, deduplication, score calculation and breakdown | Tracked actions persist once; score and classification update correctly |
| 6. Campaigns | Campaign CRUD, audience criteria, persisted target accounts, attribution fields | Criteria select correct accounts; campaign status and outcome metrics are traceable |
| 7. Analytics and notifications | Aggregation endpoints, dashboards, notification persistence, Socket.IO | Charts use database data; user receives only authorized real-time notifications |
| 8. Hardening and release | Integration/E2E tests, accessibility, security review, deployment, documentation and demo data | Critical workflows pass; secrets are not committed; deployment and setup steps documented |

### Suggested build order

Prioritize authentication and the account/contact/lead backbone before analytics. Implement activity ingestion before scoring; implement campaign attribution before campaign conversion charts; persist notifications before adding real-time delivery.

## 10. Testing strategy and release gates

### Backend

- Unit tests for scoring, repeated-visit rules, campaign audience matching, conversion calculations, and permission policies.
- Integration tests for authentication, CRUD, validation, pagination, references, and error responses.
- Verify unauthenticated requests receive 401 and authenticated but unauthorized requests receive 403.
- Verify duplicate activity idempotency and score recomputation.
- Verify aggregation results against known fixtures.

### Frontend

- Component tests for forms, tables, loading/error/empty states, and role-aware navigation.
- Route tests for unauthenticated and unauthorized access.
- Integration tests for API failure handling and form validation.

### End-to-end scenarios

1. Admin creates users and companies.
2. Contacts are attached to companies and leads assigned to representatives.
3. Demo website records visits, brochure downloads, and enquiries.
4. Duplicate events are ignored; intent score and classification update.
5. Marketing manager creates a campaign and selects qualifying companies.
6. Sales representative receives an assignment/follow-up notification and completes a task.
7. Dashboard reflects persisted lead, campaign, and account data with role-appropriate visibility.

Use Postman for API exploration and maintain a repeatable collection/environment. Do not commit real credentials, JWT secrets, database URLs, or API keys.

### Operational checklist

- Validate required environment variables at startup; commit only a safe `.env.example`.
- Configure CORS to known client origins, HTTPS in production, secure cookies where used, and rate limits on authentication and event ingestion.
- Validate and sanitize all incoming data; whitelist sort fields and prevent mass assignment.
- Use structured logs without passwords, tokens, or sensitive personal data.
- Add health/readiness checks and database backup/restore procedures.
- Deploy frontend, API, and MongoDB with separate environment configuration; document migrations/seeding and rollback steps.

## 11. Key decisions to confirm before implementation

1. **User onboarding:** open self-registration or admin/invitation-only accounts? The project brief lists registration and admin user management; production access policy should be chosen explicitly.
2. **Data scope:** are companies and leads globally visible to sales managers, or restricted by assigned teams? Representatives are explicitly limited to assigned records.
3. **Visitor association:** use a demo form/seeded mapping as the brief permits; define whether a visitor may be associated with more than one company.
4. **Repeated visit semantics:** define the session/time boundary for the +10 repeat-visit rule.
5. **Campaign attribution:** decide how enquiries and converted leads are attributed when a company belongs to multiple campaigns.
6. **Deployment target:** choose hosting and MongoDB provider before finalizing cookie, CORS, and Socket.IO deployment configuration.

## 12. Definition of done

A module is complete when its API and UI are integrated, authorization and validation are enforced on the server, loading/error/empty states exist, automated tests cover its key business rules, and its documentation is updated. The overall project is ready for demonstration when the end-to-end workflow in section 10 passes using database-backed data and role-scoped access.
