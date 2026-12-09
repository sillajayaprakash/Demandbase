# MarketPulse — Complete Implementation Plan

> **Document purpose:** This is the end-to-end build plan for the educational MarketPulse project. It translates the supplied 27-page project brief into actionable implementation work, in dependency order, from repository setup through deployment and demonstration.
>
> **Scope note:** The project brief requires the MERN application and its core modules. AI-powered summaries, AI sales assistant, natural-language search, advanced intent scoring, and AI campaign generation are optional extensions. This document distinguishes required work from proposed engineering details. It is a plan, not evidence that the application has already been implemented.

## 1. Project goal and delivery scope

Build a B2B sales and marketing intelligence platform for a fictional ERP provider selling to jewellery manufacturers, wholesalers, and retailers. MarketPulse should help users:

1. Maintain potential customer companies and associated contacts.
2. Manage sales leads and assignments.
3. Record activity on a demonstration ERP website.
4. Calculate and display company buying-intent scores.
5. Select target companies for marketing campaigns.
6. Manage sales follow-up tasks and notifications.
7. Review database-backed sales and marketing analytics.

### 1.1 Required technology

| Layer | Required / specified choices |
|---|---|
| Frontend | React.js, JavaScript, HTML5, CSS3 |
| UI styling | Tailwind CSS or Bootstrap (choose one) |
| Routing | React Router |
| HTTP client | Axios or Fetch API (choose one) |
| Charts | Recharts or Chart.js (choose one) |
| Backend | Node.js, Express.js, REST API |
| Authentication | JWT |
| Password hashing | bcrypt |
| MongoDB access | Mongoose |
| Database | MongoDB Atlas or local MongoDB |
| Collaboration/testing | Git, GitHub, Postman |
| Real-time notifications | Socket.IO |
| Uploads | Multer only where file upload is actually needed |

Keep the primary architecture MERN. Record the selected alternatives in the project README once implementation begins.

### 1.2 User roles

| Role | Main responsibilities |
|---|---|
| Admin | Manage users and roles; view companies, leads, campaigns, and application-wide analytics; manage system settings |
| Sales Manager | View accounts; manage sales representatives; assign companies/leads; monitor conversion and sales performance |
| Sales Representative | Work on assigned companies and leads; view activities; update lead status; record notes/interactions; create follow-up tasks |
| Marketing Manager | Create campaigns; define target audiences; select companies; monitor campaign performance and marketing analytics |

The brief requires role restrictions. Exact record visibility for managers and marketing users should be confirmed before implementation; the proposed default is described in section 6.

## 2. Requirements-to-module map

| Module | Required capabilities | Depends on |
|---|---|---|
| Authentication & user management | Registration, login, logout, password hashing, JWT, protected routes/APIs, role authorization, profile, password change | Project foundation |
| Company/account management | Company CRUD/archive, search, filters, sorting, pagination | Auth, database |
| Contact management | Contact CRUD, company association, search | Companies |
| Lead management | Create, associate company/contact, assign representative, statuses, notes, follow-up, conversion tracking | Companies, contacts, users |
| Website activity tracking | Demo website, visitor/session association, page/action events, company activity timeline | Companies, API |
| Intent scoring | Backend scoring, score normalization, classification, score breakdown, sorting, duplicate protection | Activities |
| Campaign management | Campaign CRUD, audience criteria, target companies, status, campaign performance | Companies, intent, leads/contacts |
| Analytics dashboard | Required metrics and six charts, database-backed and role-scoped | All core data modules |
| Tasks & notifications | Task CRUD/assignment/due dates/status, notification persistence, Socket.IO | Users, leads, companies, campaigns |
| Optional AI extensions | Account summaries, sales assistant, natural-language search, advanced scoring, campaign generator | Stable core modules and data |

## 3. Recommended repository structure

This is a proposed structure. Keep it simple initially and add folders only when they have a clear responsibility.

```text
Demandbase/
├── frontend/
│   ├── public/
│   └── src/
│       ├── app/                 # router and app providers
│       ├── assets/
│       ├── components/          # shared UI components
│       ├── features/
│       │   ├── auth/
│       │   ├── dashboard/
│       │   ├── companies/
│       │   ├── contacts/
│       │   ├── leads/
│       │   ├── activities/
│       │   ├── campaigns/
│       │   ├── tasks/
│       │   ├── notifications/
│       │   └── users/
│       ├── layouts/
│       ├── lib/                 # API client and shared helpers
│       ├── hooks/
│       ├── styles/
│       └── main.jsx
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── controllers/
│   │   ├── services/
│   │   ├── middleware/
│   │   ├── validators/
│   │   ├── sockets/
│   │   ├── jobs/                # only if scheduled jobs are implemented
│   │   ├── utils/
│   │   ├── app.js
│   │   └── server.js
│   └── tests/
├── demo-website/                # fictional ERP marketing website
├── docs/
│   ├── ARCHITECTURE_AND_IMPLEMENTATION_PLAN.md
│   ├── ARCHITECTURE_DIAGRAM.md
│   ├── INTERVIEW_QUESTIONS_AND_TECH_CHOICES.md
│   └── DETAILED_IMPLEMENTATION_PLAN.md
├── .gitignore
└── README.md
```

### 3.1 Layer responsibilities

- **Routes:** declare HTTP paths and attach middleware.
- **Controllers:** translate HTTP requests into service calls and HTTP responses.
- **Services:** contain business rules such as lead assignment, intent scoring, and campaign audience selection.
- **Models:** define Mongoose schemas, indexes, and model-level behavior.
- **Validators:** validate request parameters, query strings, and body payloads.
- **Middleware:** authentication, role/record authorization, validation, rate limiting, and error handling.
- **Sockets:** authenticate Socket.IO connections and emit user-scoped events.
- **Frontend features:** keep each domain's pages, components, API functions, and tests together.

Do not put business rules directly in route definitions or React components.

## 4. Data model implementation plan

Use separate MongoDB collections for the entities listed in the project brief. Use Mongoose schemas, references where appropriate, validation, timestamps, and indexes.

### 4.1 Users

**Purpose:** application identities and roles.

Suggested fields:
- `name`: required string.
- `email`: required, normalized, unique string.
- `passwordHash`: required string; never returned in API responses.
- `role`: enum `Admin`, `Sales Manager`, `Sales Representative`, `Marketing Manager`.
- `isActive`: boolean for account activation.
- timestamps.

Implementation tasks:
1. Create the schema and unique email index.
2. Hash passwords before persistence.
3. Exclude password hash from normal queries/responses.
4. Add admin-only user management.
5. Prevent a user from escalating their own role through profile update.

### 4.2 Companies

**Purpose:** potential customer accounts.

Suggested fields from the brief:
- `name`, `website`, `industry`, `location`
- `employeeCount`, `annualRevenue`, `companySize` (Small/Medium/Large)
- `status` (Prospect/Customer/Inactive)
- `intentScore` (0–100)
- timestamps.

Implementation tasks:
1. Add schema validation and allowed enum values.
2. Add indexes for name and commonly filtered fields.
3. Implement create, list, details, update, and delete/archive operations.
4. Implement server-side search by name.
5. Implement filters for industry, location, size, and status.
6. Implement sorting by intent score and revenue.
7. Implement server-side pagination.
8. Show score and classification in the listing and score breakdown on detail page.

### 4.3 Contacts

Suggested fields:
- `firstName`, `lastName`, `email`, `phone`, `designation`
- `companyId` reference to Companies
- timestamps.

Implementation tasks:
1. Validate that the referenced company exists.
2. Implement create, read, update, delete.
3. Support viewing contacts by company.
4. Support contact search.
5. Show contacts on the company detail page.

### 4.4 Leads

Suggested fields:
- `name` or `title` (choose a consistent domain label).
- `companyId` reference to Companies.
- `contactId` reference to Contacts (optional until known).
- `assignedTo` reference to Users.
- `status`: New, Contacted, Qualified, Proposal, Negotiation, Converted, Lost.
- `notes` (or a separate notes collection if history/audit is needed).
- `followUpAt`, `value` for pipeline reporting if used.
- timestamps.

Implementation tasks:
1. Create lead schema and status enum.
2. Validate company/contact association.
3. Validate assignee and assignment permission.
4. Implement list/detail/create/update/archive.
5. Filter representatives' results to assigned leads.
6. Allow managers to view their team scope.
7. Record status changes and conversion.
8. Connect lead follow-up to Tasks.

### 4.5 Activities

Suggested fields from the brief:
- `companyId` (when associated), `visitorId`, `eventType`, `page`
- `timestamp/occurredAt`, `sessionId`, `metadata`
- Proposed `idempotencyKey` for duplicate-event protection.

Tracked event types:
- Homepage Visit
- Product Page Visit
- Pricing Page Visit
- Brochure Download
- Contact Form Submission
- Repeated Visit

Implementation tasks:
1. Validate allowed event types and page values.
2. Support demo visitor identity and session identifier.
3. Associate event with a company using the educational demo form or seeded mapping.
4. Persist the event before scoring.
5. Reject or safely ignore duplicate event identifiers.
6. Provide a paginated company activity timeline.

The brief explicitly does not require commercial-grade anonymous visitor identification or IP-based company enrichment.

### 4.6 Campaigns and CampaignAccounts

**Campaigns** suggested fields:
- `name`, `description`
- target criteria: `targetIndustry`, `targetLocation`, `minimumIntentScore`, `companySize`
- `startDate`, `endDate`
- `status`: Draft, Active, Completed
- `createdBy` reference to Users
- timestamps.

**CampaignAccounts** suggested fields:
- `campaignId` reference to Campaigns
- `companyId` reference to Companies
- selection time/source and optional campaign-specific outcome metadata.
- unique compound index on `campaignId + companyId`.

Implementation tasks:
1. Create campaign CRUD.
2. Validate dates and status.
3. Build audience query from validated criteria.
4. Persist selected companies in CampaignAccounts.
5. Display campaign's target companies.
6. Track enquiries and converted leads through explicit attribution.
7. Calculate campaign performance metrics.

Email delivery and advertising integrations are not mandatory in the supplied brief. Engagement may be simulated or recorded through the demo website.

### 4.7 Tasks

Suggested fields:
- `title`, `description`
- `assignedTo` reference to Users
- `companyId` and/or `leadId` references
- `dueDate`
- `status`: Pending, In Progress, Completed
- timestamps.

The brief lists Overdue as a task status. Recommended implementation: derive overdue when a task is not completed and its due date has passed, rather than relying on a stale stored status. If the team chooses to persist Overdue, implement a reliable scheduled updater and test it.

### 4.8 Notifications

Suggested fields:
- `recipientId` reference to Users
- `type`, `title`, `message`
- optional related entity type/id
- `readAt`
- timestamps.

Generate notifications for:
1. A high-intent company being identified.
2. A new lead being assigned.
3. A follow-up task approaching its due date.
4. A lead changing status.
5. A campaign reaching its target.

Persist notifications in MongoDB and then emit real-time events to authorized connected users.

### 4.9 Relationship summary

- Company → many Contacts.
- Company → many Leads.
- Company → many Activities.
- Company ↔ Campaign through CampaignAccounts.
- User → many assigned Leads and Tasks.
- User → many created Campaigns.
- User → many Notifications.
- Lead → optional Contact and Company.
- Task → User and optional Company/Lead.

### 4.10 Indexing plan

Create indexes based on query patterns and verify them with explain plans as data grows:
- Users: unique email.
- Companies: name; industry/location/companySize/status/intentScore as justified.
- Contacts: companyId; email if uniqueness rules require it.
- Leads: companyId, assignedTo + status, status.
- Activities: companyId + occurredAt; unique idempotency key where supplied.
- CampaignAccounts: campaignId, companyId, unique campaignId + companyId.
- Tasks: assignedTo + status + dueDate.
- Notifications: recipientId + createdAt.

Avoid adding every possible index: indexes consume storage and slow writes.

## 5. Backend implementation plan

### 5.1 Bootstrap and configuration

Tasks:
1. Initialize Node project in `backend/`.
2. Install Express, Mongoose, bcrypt, JWT library, validation library, CORS/security middleware, and Socket.IO.
3. Add development scripts and test scripts.
4. Create environment configuration for port, MongoDB URI, JWT secret/expiry, frontend origin, and other required values.
5. Validate required environment variables on startup.
6. Create MongoDB connection module.
7. Create Express app and server entry points.
8. Add `GET /api/health` readiness endpoint.
9. Add centralized 404 and error middleware.
10. Add a safe `.env.example`; never commit actual secrets.

### 5.2 Common API conventions

- Base path: `/api`.
- JSON request and response bodies.
- Use 200 for successful reads/updates, 201 for creation, 204 where a delete response has no body, 400 for invalid input, 401 for missing/invalid authentication, 403 for insufficient permission, 404 for missing resources, 409 for conflicts, and 500 for unexpected server errors.
- Consistent error format, for example:
  `{ "error": { "code": "VALIDATION_ERROR", "message": "Readable message", "details": [] } }`
- List endpoints should return data plus pagination metadata.
- Whitelist sortable fields and cap page size.
- Never expose password hashes, JWT secrets, or internal stack traces.

### 5.3 API endpoint checklist

The following is the planned API surface. The initial project brief lists a subset; additional endpoints below support the required UI and workflows.

| Method | Endpoint | Access / purpose |
|---|---|---|
| POST | `/api/auth/register` | Register user; enforce the selected onboarding policy |
| POST | `/api/auth/login` | Verify credentials and establish session |
| POST | `/api/auth/logout` | End client/server session according to token strategy |
| GET | `/api/users/me` | Current user's profile |
| PUT | `/api/users/me` | Update allowed profile fields |
| PUT | `/api/users/me/password` | Change password |
| GET / POST | `/api/users` | Admin list/create users |
| GET / PUT / DELETE | `/api/users/:id` | Admin manage a user |
| GET / POST | `/api/companies` | List/create companies |
| GET / PUT / DELETE | `/api/companies/:id` | Read/update/archive company |
| GET / POST | `/api/companies/:id/contacts` | List/create company contacts |
| GET | `/api/contacts` | Search/list contacts |
| POST | `/api/contacts` | Create contact |
| PUT / DELETE | `/api/contacts/:id` | Update/delete contact |
| GET / POST | `/api/leads` | List/create leads |
| GET / PUT / DELETE | `/api/leads/:id` | Read/update/archive lead |
| POST | `/api/activities` | Record demo website event |
| GET | `/api/companies/:id/activities` | Company activity timeline |
| GET / POST | `/api/campaigns` | List/create campaigns |
| GET / PUT / DELETE | `/api/campaigns/:id` | Read/update/archive campaign |
| GET / POST | `/api/campaigns/:id/accounts` | List/select campaign target companies |
| GET / POST | `/api/tasks` | List/create tasks |
| GET / PUT / DELETE | `/api/tasks/:id` | Read/update/delete task |
| GET | `/api/notifications` | Current user's notifications |
| PATCH | `/api/notifications/:id/read` | Mark notification as read |
| PATCH | `/api/notifications/read-all` | Mark current user's notifications read |
| GET | `/api/analytics/dashboard` | Role-scoped dashboard summary |
| GET | `/api/analytics/leads-by-status` | Leads by status chart |
| GET | `/api/analytics/companies-by-industry` | Companies by industry chart |
| GET | `/api/analytics/monthly-leads` | Monthly lead generation chart |
| GET | `/api/analytics/campaign-performance` | Campaign metrics/chart |
| GET | `/api/analytics/high-intent-companies` | High-intent company chart/list |
| GET | `/api/analytics/representative-performance` | Sales representative performance |

### 5.4 Authentication and authorization sequence

1. Registration/provisioning validates name, email, password, and allowed role.
2. Hash password with bcrypt before saving.
3. Login finds the normalized email and compares password to stored hash.
4. On success, issue a signed JWT with documented expiry.
5. For browser sessions, prefer HttpOnly, Secure, SameSite cookies; if bearer tokens are chosen, document storage and XSS risks.
6. Authentication middleware verifies signature and expiry on every protected API request.
7. Authorization middleware checks role permissions.
8. Service layer checks record ownership/assignment (for example, a representative can access only assigned leads).
9. Logout clears client credentials; if immediate server-side revocation is required, add persisted session/refresh-token revocation.

Frontend route guards are not a security boundary. Every protected backend route must verify access.

### 5.5 Proposed access policy

Confirm this matrix with the project owner before implementing. It is a practical starting point based on the role descriptions in the brief.

| Capability | Admin | Sales Manager | Sales Representative | Marketing Manager |
|---|---|---|---|---|
| User and role management | Full | No | No | No |
| View companies | All | Team/business scope | Assigned | Read for audience selection |
| Edit company | Full | Team/business scope | Assigned, as permitted | No |
| Assign companies/leads | Full | Team | No | No |
| View leads | All | Team | Assigned | Campaign-relevant read only |
| Update lead status | Full | Team | Assigned | No |
| Manage campaigns | Full | No | No | Full |
| View analytics | All | Sales scope | Own scope | Marketing scope |
| Manage own tasks/profile | Yes | Yes | Yes | Yes |
| System settings | Full | No | No | No |

Implement policy helpers rather than scattering role string comparisons across controllers.

### 5.6 Backend service build sequence

- `authService`: registration, login, logout/session behavior, password change.
- `userService`: user management and role updates.
- `companyService`: company CRUD, list query, ownership policy.
- `contactService`: contact CRUD and company relation checks.
- `leadService`: lead lifecycle, assignment, notes, conversion.
- `activityService`: event validation, visitor association, idempotent persistence.
- `intentScoringService`: point calculation, normalization, classification, breakdown.
- `campaignService`: criteria validation, audience selection, target persistence, attribution.
- `taskService`: task lifecycle and due-state behavior.
- `notificationService`: notification persistence and event dispatch.
- `analyticsService`: role-scoped MongoDB aggregation pipelines.

## 6. Frontend implementation plan

### 6.1 Application foundation

1. Initialize React application in `frontend/`.
2. Configure the chosen styling framework.
3. Add React Router.
4. Create a shared API client and configure the API base URL.
5. Add authentication/session context or equivalent state management.
6. Add shared authenticated layout and role-aware navigation.
7. Create reusable Button, Input, Select, Modal, Table, Pagination, Badge, Loading, EmptyState, and ErrorMessage components.
8. Standardize form validation and success/failure feedback.

### 6.2 Required routes and pages

| Route | Page | Key implementation details |
|---|---|---|
| `/login` | Login | Credential validation, loading, invalid credential message |
| `/register` | Register | Registration policy, field validation |
| `/dashboard` | Dashboard | Summary cards and six required charts |
| `/companies` | Companies | Search, industry/location/size/status filters, sorting, pagination |
| `/companies/:id` | Company details | Company info, contacts, activity timeline, score breakdown |
| `/contacts` | Contacts | Contact table, search, create/edit/delete |
| `/leads` | Leads | Pipeline status, assignee, filters, notes and follow-up |
| `/campaigns` | Campaigns | Campaign list, create/edit/archive, status |
| `/campaigns/:id` | Campaign details | Target companies and campaign analytics |
| `/tasks` | Tasks | Assigned tasks, due dates, status, pending/overdue views |
| `/notifications` | Notifications | Notification history, read/unread state |
| `/users` | User management | Admin only, create/update/deactivate and role assignment |
| `/profile` | Profile | Profile update and password change |

### 6.3 Page-by-page implementation tasks

**Login/Register**
- Build controlled forms and validate required fields.
- Call auth APIs and display useful errors.
- Establish session and redirect to dashboard.
- Prevent protected page access without a valid session.

**Dashboard**
- Fetch summary metrics and chart datasets from analytics APIs.
- Render loading, empty, and error states.
- Refresh data after relevant changes or on a documented refresh strategy.
- Apply role-specific visibility.

**Companies**
- Build table with backend pagination.
- Add search with debounce.
- Add industry, location, company size, and status filters.
- Add sort by intent score and revenue.
- Add create/edit/archive forms.
- Show score class and link to details.

**Company details**
- Fetch company record and contacts.
- Fetch paginated activity timeline.
- Display score, classification, and score breakdown.
- Provide permitted actions based on role.

**Contacts**
- Build searchable contact list.
- Create/edit/delete contact forms.
- Select associated company and display company relationship.

**Leads**
- Build lead list and status workflow.
- Associate company and optional contact.
- Display assignee.
- Permit authorized status changes, notes, and follow-up scheduling.
- Show only permitted records.

**Campaigns**
- Build campaign creation/edit form.
- Include industry, location, minimum intent score, company size, start/end dates, and status.
- Preview eligible companies before saving the target list.
- Show target company list and campaign metrics.
- Do not build email delivery or ad platform integrations as core scope.

**Tasks**
- Create and assign tasks.
- Link tasks to company and/or lead.
- Set due date and update status.
- Show pending and overdue tasks.

**Notifications**
- Load persisted notifications on page load.
- Show unread count.
- Mark individual or all notifications as read.
- Subscribe to Socket.IO updates while connected.

**User management**
- Admin-only navigation and page.
- Create users and assign roles.
- Activate/deactivate and update users according to policy.
- Never allow privilege escalation through profile forms.

### 6.4 UI states and accessibility

Every data-backed page must include:
- Loading state.
- Empty state.
- Error state with retry where sensible.
- Success feedback after writes.
- Form field validation.
- Responsive layout.
- Accessible labels, keyboard navigation, visible focus, and appropriate color contrast.

Avoid hardcoded production dashboard metrics. Use fixture data only in tests and clearly labelled demo seed data.

## 7. Demonstration ERP website implementation plan

The brief requires a simple separate demonstration website for a fictional ERP software company.

### 7.1 Pages

- Homepage.
- Product page.
- Pricing page.
- About page.
- Contact page.
- Brochure download option.

### 7.2 Tracking integration

1. Generate or assign a stable demo visitor identifier.
2. Create a session identifier for a browsing session.
3. Send a page-view event when a tracked page is opened.
4. Send a brochure-download event when the brochure action is used.
5. Send a contact-form-submission event when the enquiry is submitted.
6. Include event type, page, timestamp, session ID, visitor ID, and optional metadata.
7. Associate the visitor with a company through a demo form or seeded mapping, as permitted by the brief.
8. Display the resulting events in the associated company's MarketPulse activity timeline.

The project is educational: do not implement IP-based company identification or commercial-grade anonymous visitor enrichment.

### 7.3 Demo acceptance tests

- Visiting homepage creates Homepage Visit event.
- Visiting product page creates Product Page Visit event.
- Visiting pricing page creates Pricing Page Visit event.
- Downloading brochure creates Brochure Download event.
- Submitting contact form creates Contact Form Submission event and may optionally create a lead.
- A returning visitor in the defined repeat-visit condition creates a Repeated Visit event.
- Each event is associated with the expected demo company/visitor and visible in its timeline.

## 8. Buying-intent scoring implementation plan

### 8.1 Initial scoring rules from the brief

| Activity | Points |
|---|---:|
| Homepage Visit | +5 |
| Product Page Visit | +10 |
| Pricing Page Visit | +20 |
| Brochure Download | +15 |
| Contact Form Submission | +30 |
| Repeated Website Visits | +10 |

Classification:
- 0–39: Low Intent.
- 40–69: Medium Intent.
- 70–100: High Intent.

The final displayed score must be normalized to a maximum of 100. The brief's example yields 80 points for homepage + product + pricing + brochure + contact enquiry.

### 8.2 Processing sequence

1. Receive activity request.
2. Validate event type, visitor/session, and company association.
3. Check idempotency key or event identity to prevent accidental duplicate processing.
4. Persist accepted activity.
5. Calculate accepted activity points for the company.
6. Normalize displayed score to 0–100.
7. Set intent classification.
8. Persist updated company score.
9. Return event and updated score information.
10. If a configured high-intent condition is newly reached, create a notification and emit it to authorized users.

### 8.3 Decisions that must be explicit

The brief does not define the exact repeated-visit time/session rule or deduplication key format. Before implementation:
- Define what qualifies as a repeated visit (for example, a new session rather than a page refresh).
- Choose stable event identity/idempotency behavior.
- Decide whether a contact-form event may create a lead automatically or only record an activity.
- Define how score recomputation handles deleted/invalid events.
- Do not introduce score decay or advanced weighting into the initial version unless documented as a later enhancement.

### 8.4 Scoring tests

- Each event type awards the specified points.
- Total below 40 is Low.
- Total 40–69 is Medium.
- Total 70–100 is High.
- Raw totals above 100 display as 100.
- Duplicate event submission does not add points twice.
- Concurrent event requests do not lose updates.
- Score breakdown matches accepted events.
- Company list sorting uses persisted score.

## 9. Campaign implementation plan

### 9.1 Campaign creation

Capture:
- Campaign name and description.
- Target industry.
- Target location.
- Minimum intent score.
- Company size.
- Start date and end date.
- Status: Draft, Active, Completed.
- Creator (current Marketing Manager).

### 9.2 Audience selection workflow

1. Marketing Manager opens create campaign.
2. Enters target criteria.
3. Backend validates criteria and finds matching companies.
4. Frontend previews matching companies.
5. Marketing Manager confirms target audience.
6. Backend creates CampaignAccounts records.
7. Campaign details page displays selected companies.
8. Enquiries and conversions are attributed to the campaign through an explicit relationship.

### 9.3 Campaign analytics

Display:
- Total targeted companies.
- Total contacts targeted.
- Number of enquiries.
- Number of converted leads.
- Campaign conversion rate.

Define conversion rate consistently as converted leads divided by the agreed eligible lead/enquiry denominator. The precise denominator and multi-campaign attribution policy must be decided before analytics implementation.

### 9.4 Campaign tests

- Criteria select only matching companies.
- Duplicate company cannot be inserted twice into one campaign target list.
- Campaign status and date validation work.
- Targeted company/contact counts are correct.
- Enquiry and conversion attribution is traceable.
- Campaign conversion rate handles zero denominator safely.

## 10. Analytics dashboard implementation plan

### 10.1 Required summary metrics

- Total Companies.
- Total Contacts.
- Total Leads.
- High Intent Accounts.
- Active Campaigns.
- Converted Leads.
- Conversion Rate.
- Revenue Pipeline (estimated value of open opportunities).

### 10.2 Required charts

1. Leads by status.
2. Companies by industry.
3. Monthly lead generation.
4. Campaign performance.
5. High-intent companies.
6. Sales representative performance.

### 10.3 Implementation steps

1. Define the meaning and filters for each metric.
2. Build role-scoped aggregation service methods.
3. Expose summary and chart API endpoints.
4. Test aggregation results against known fixture records.
5. Connect dashboard cards and charts to APIs.
6. Add loading/empty/error states.
7. Verify that underlying record changes are reflected on refresh.
8. Verify users see only authorized data.

The brief requires MongoDB aggregation pipelines for relevant analytics. Do not use static hardcoded chart arrays in the working application.

### 10.4 Metric definitions to confirm

- Conversion rate denominator: all leads, qualified leads, or leads in a selected cohort?
- Revenue pipeline: sum of estimated values of which open lead statuses?
- Monthly lead generation: use lead creation date and define timezone.
- Representative performance: define whether metrics are based on assigned leads, created leads, or conversions completed during the period.
- Campaign attribution: define treatment of a company or lead associated with multiple campaigns.

## 11. Tasks and notification implementation plan

### 11.1 Tasks

Required behavior:
- Create tasks.
- Assign tasks to users.
- Associate tasks with companies or leads.
- Set due dates.
- Update task status.
- Mark tasks complete.
- View pending and overdue tasks.

Implementation sequence:
1. Build Task schema and indexes.
2. Add authorized task CRUD APIs.
3. Add assignment and relationship validation.
4. Add task list and form UI.
5. Add due-date filters and overdue calculation.
6. Add task completion and status update.
7. Add notification trigger for approaching due date (scheduled process or another clearly defined trigger).

### 11.2 Notifications

Trigger events:
- High-intent company identified.
- New lead assigned.
- Follow-up task approaching due date.
- Lead status changes.
- Campaign reaches its target.

Implementation sequence:
1. Define notification types and payload structure.
2. Persist notification in MongoDB.
3. Authenticate Socket.IO connection using the same user identity/session.
4. Join a user-specific room only after authentication.
5. Emit event to the intended recipient(s).
6. Load notification history from REST API.
7. Implement unread count and read state in UI.
8. Test disconnected/reconnected user behavior.

A socket event is not a replacement for a stored notification. Persist first, then emit.

## 12. Testing and quality assurance plan

### 12.1 Backend unit tests

Test:
- Password hashing and comparison.
- JWT validation/expiry.
- Role permission policy.
- Company/contact/lead validation.
- Intent score point values, classification, normalization, and duplicate protection.
- Campaign audience matching.
- Conversion and pipeline calculations.
- Task overdue calculation.
- Notification recipient selection.

### 12.2 Backend integration tests

Test:
- Registration with valid/invalid values.
- Login success/failure.
- Protected route without token.
- Forbidden role and forbidden record access.
- Company CRUD, search, filtering, sorting, pagination.
- Contact/company relationship.
- Lead assignment and status transitions.
- Activity event ingestion and timeline retrieval.
- Duplicate activity behavior.
- Campaign creation and target account persistence.
- Task create/update/complete.
- Notification persistence and read status.
- Analytics API output and role scope.

### 12.3 Frontend tests

Test:
- Login/register form validation.
- Protected route redirect.
- Role-aware navigation.
- Company filters and pagination.
- Contact and lead forms.
- Loading, empty, and error states.
- Campaign audience preview.
- Task status updates.
- Notification read/unread behavior.
- Dashboard rendering from API data.

### 12.4 End-to-end acceptance flow

The final demonstration should prove this full journey:

1. Admin creates users for the required roles.
2. Admin creates potential customer companies.
3. Contacts are associated with companies.
4. Sales manager assigns companies/leads to representatives.
5. Sales representative manages leads and records interactions.
6. Visitor uses the demo ERP website.
7. Website activity is sent to MarketPulse.
8. Backend updates company intent score and classification.
9. High-intent company is prioritized and notification generated.
10. Marketing Manager creates a campaign and selects matching companies.
11. Sales representative receives assignment/follow-up notification and manages task.
12. Managers review database-backed analytics.

### 12.5 Postman collection

Create a Postman collection organized by:
- Auth.
- Users.
- Companies.
- Contacts.
- Leads.
- Activities.
- Campaigns.
- Tasks.
- Notifications.
- Analytics.

Use environment variables for API base URL and test tokens. Never export real credentials or secrets.

## 13. Security, performance, and reliability

### Security
- Hash passwords; never store plaintext passwords.
- Keep JWT secrets and MongoDB credentials in environment variables.
- Enforce authentication and role/record authorization on backend routes.
- Validate and sanitize request data.
- Do not trust role, owner, or company IDs supplied by clients without checking permissions.
- Use secure cookie settings if cookie-based sessions are chosen.
- Configure CORS to known frontend origins.
- Apply rate limits to login and public activity endpoints.
- Avoid returning password hashes or stack traces.
- Protect Socket.IO connections and user-specific rooms.
- Never commit API keys, tokens, database credentials, or other secrets.

### Performance
- Use server-side pagination for large lists.
- Add indexes for real query patterns.
- Use debounced search in the frontend.
- Limit API response fields to what the UI needs.
- Optimize aggregation pipelines and inspect slow queries.
- Avoid unnecessary React re-renders and duplicate API requests.
- Paginate company activity history.

### Reliability
- Centralize error handling.
- Validate MongoDB ObjectIds.
- Handle missing records and database outages.
- Use idempotency for activity event ingestion.
- Use transactions for multi-document writes where supported and needed.
- Log errors without secrets or sensitive data.
- Add health/readiness checks.
- Document database backup and restore steps for deployed environments.

## 14. Deployment and GitHub plan

### 14.1 Git workflow

Suggested branches:
- `main`: stable integrated work.
- `feature/auth`
- `feature/company-contacts`
- `feature/leads-tasks`
- `feature/activity-scoring`
- `feature/campaigns`
- `feature/analytics-notifications`
- `chore/deployment-docs`

Workflow:
1. Create a feature branch from the current integration branch.
2. Implement one coherent feature.
3. Run relevant tests and lint checks.
4. Commit with a descriptive message.
5. Open a pull request with summary, test evidence, and screenshots where useful.
6. Review and merge only after acceptance criteria pass.
7. Keep secrets out of commits.

### 14.2 Deployment tasks

1. Choose hosting for React frontend and Node/Express API.
2. Choose MongoDB Atlas or a managed/local database suitable for the environment.
3. Configure production environment variables separately for frontend and backend.
4. Configure CORS, HTTPS, cookie settings, and Socket.IO transport/origin settings.
5. Deploy backend and verify health/readiness.
6. Deploy frontend and configure API base URL.
7. Seed only clearly identified demonstration data.
8. Verify login, role restrictions, CRUD, tracking, scoring, campaigns, tasks, notifications, and analytics in deployed environment.
9. Document deployment URL, setup instructions, and known limitations.
10. Confirm no secrets are present in repository history or public documentation.

### 14.3 Required repository deliverables

The project brief expects:
- Frontend source code.
- Backend source code.
- README.md.
- Installation instructions.
- Environment variable examples.
- Project screenshots.
- API documentation.
- Database design/ER diagram.
- Postman collection.
- Deployed application.
- Project presentation.
- Demo video.

## 15. Phase-by-phase execution backlog

This is the recommended implementation order. Each phase should be merged only when its acceptance criteria are met.

### Phase 0 — Requirement and UI planning
- [ ] Confirm the four user roles and their permissions.
- [ ] Confirm user onboarding policy.
- [ ] Confirm company/lead visibility scope.
- [ ] Draw database ER diagram.
- [ ] Define lead lifecycle and campaign attribution.
- [ ] Define repeated-visit and event deduplication rules.
- [ ] Create wireframes for required pages.
- [ ] Agree API naming and error conventions.

**Exit criteria:** approved workflow, data model, access matrix, and page wireframes.

### Phase 1 — Project foundation
- [ ] Create frontend and backend folders.
- [ ] Initialize React app.
- [ ] Initialize Express app.
- [ ] Configure MongoDB and Mongoose.
- [ ] Add environment configuration and `.env.example`.
- [ ] Add health endpoint and centralized error handler.
- [ ] Add base layout, router, and API client.
- [ ] Add lint/test scripts and Git ignore rules.

**Exit criteria:** frontend and backend run locally; backend connects to database; health endpoint responds.

### Phase 2 — Authentication and user management
- [ ] Create User model.
- [ ] Implement registration and login.
- [ ] Implement bcrypt hashing.
- [ ] Implement JWT/session strategy.
- [ ] Implement authentication middleware.
- [ ] Implement role authorization middleware/policies.
- [ ] Implement logout and password change.
- [ ] Implement profile page.
- [ ] Implement admin user CRUD and role assignment.
- [ ] Add protected frontend routes and role-aware navigation.
- [ ] Test unauthorized and forbidden access.

**Exit criteria:** all roles can sign in and only access permitted backend operations.

### Phase 3 — Companies and contacts
- [ ] Create Company model and indexes.
- [ ] Implement company CRUD/archive.
- [ ] Implement search/filter/sort/pagination APIs.
- [ ] Build company listing and forms.
- [ ] Build company details page.
- [ ] Create Contact model and indexes.
- [ ] Implement contact CRUD/search.
- [ ] Connect contacts to companies.
- [ ] Add tests for references and access scope.

**Exit criteria:** users can manage companies and contacts within their permissions using persisted data.

### Phase 4 — Leads and follow-up tasks
- [ ] Create Lead model and status enum.
- [ ] Implement lead CRUD.
- [ ] Implement company/contact association.
- [ ] Implement representative assignment.
- [ ] Implement lead notes and status changes.
- [ ] Implement conversion tracking.
- [ ] Create Task model.
- [ ] Implement task assignment, links, due dates, and statuses.
- [ ] Build lead and task pages.
- [ ] Test role-specific lead visibility and task access.

**Exit criteria:** representatives can manage assigned leads and follow-ups; managers can monitor team scope.

### Phase 5 — Demo website, activity tracking, and intent scoring
- [ ] Build demo ERP website pages.
- [ ] Create visitor/session identifiers.
- [ ] Implement tracking calls for page visits and actions.
- [ ] Implement visitor-to-company demo association.
- [ ] Create Activity model and indexes.
- [ ] Implement event validation and idempotency.
- [ ] Build company activity timeline.
- [ ] Implement scoring service with exact brief point values.
- [ ] Normalize score to 100 and classify Low/Medium/High.
- [ ] Display score and breakdown.
- [ ] Trigger high-intent notification event.
- [ ] Test all activity types and duplicate requests.

**Exit criteria:** demo actions appear in company timeline and update backend intent score correctly.

### Phase 6 — Campaign management
- [ ] Create Campaign and CampaignAccount models.
- [ ] Implement campaign CRUD.
- [ ] Implement target criteria validation.
- [ ] Implement audience matching and preview.
- [ ] Persist target company relationships.
- [ ] Implement campaign details and target list.
- [ ] Define and implement enquiry/lead attribution.
- [ ] Implement campaign metrics.
- [ ] Test criteria and attribution.

**Exit criteria:** Marketing Manager can create a campaign and view correct target companies and outcomes.

### Phase 7 — Analytics and notifications
- [ ] Implement dashboard summary aggregation.
- [ ] Implement all six required chart aggregations.
- [ ] Apply role-scoped analytics.
- [ ] Build dashboard cards and charts.
- [ ] Create Notification model and REST endpoints.
- [ ] Implement notification trigger rules.
- [ ] Implement authenticated Socket.IO connections.
- [ ] Persist notifications before emitting.
- [ ] Build notification history and unread UI.
- [ ] Test real-time and disconnected-user behavior.

**Exit criteria:** dashboard uses live database records and notifications are persisted and delivered only to authorized recipients.

### Phase 8 — Quality, deployment, and presentation
- [ ] Complete backend unit and integration tests.
- [ ] Complete frontend tests.
- [ ] Complete end-to-end acceptance workflow.
- [ ] Test responsive layouts and accessibility basics.
- [ ] Review security, CORS, rate limits, and secrets.
- [ ] Optimize database queries and list endpoints.
- [ ] Create Postman collection.
- [ ] Complete README and API documentation.
- [ ] Add screenshots and ER diagram.
- [ ] Deploy frontend, backend, and database.
- [ ] Record demo video and prepare presentation.
- [ ] Document limitations and future enhancements.

**Exit criteria:** end-to-end workflow works in deployed environment and all required deliverables are available in GitHub.

## 16. Optional extensions — only after core completion

The supplied brief labels these as advanced optional features:

1. **AI-powered account summary:** summarize a company's activity history.
2. **AI sales assistant:** answer questions such as which companies should be contacted today.
3. **Natural-language search:** translate a request such as “show jewellery companies in Mumbai with high buying intent” into validated filters.
4. **Advanced intent scoring:** consider activity frequency, recency, company size, previous interactions, and lead conversion history.
5. **AI campaign generator:** generate campaign descriptions and marketing content.

Before adding an AI extension, define data access controls, privacy boundaries, prompt/input validation, cost limits, failure handling, and how generated output is reviewed. These are proposed engineering safeguards, not extra core requirements from the brief.

## 17. Final definition of done

The project is ready for final evaluation when:
- All mandatory modules in the brief are implemented and integrated.
- Each role can perform its allowed actions and is denied disallowed actions.
- Company, contact, lead, activity, campaign, task, and notification records persist in MongoDB.
- Demo website events are recorded and associated with the intended demo company/visitor.
- Intent score is calculated on the backend, normalized to 100, classified, and protected against duplicate processing.
- Campaign target selection and performance metrics are traceable.
- Dashboard metrics and charts use real backend/database data and respect permissions.
- Socket.IO notifications are backed by persisted notification records.
- Tests cover key business rules and end-to-end workflow.
- README, setup instructions, `.env.example`, API documentation, database design, Postman collection, screenshots, deployed app, presentation, and demo video are prepared.
- No credentials or secrets are committed.

## 18. Decisions still requiring project-owner confirmation

The brief leaves some implementation details open. Resolve these before the related module is built:

1. Should registration be open to everyone or restricted to admin-created/invited users?
2. Can Sales Managers see all companies/leads or only their team's records?
3. Should Marketing Managers have read-only access to all company data or only eligible campaign audience data?
4. What exactly qualifies as a repeated website visit?
5. What event identifier will be used for duplicate activity prevention?
6. How should a lead/enquiry be attributed if its company is included in more than one campaign?
7. What is the denominator for campaign and overall conversion rate?
8. Which lead statuses count as open pipeline, and how is estimated revenue value entered?
9. Which hosting provider and MongoDB deployment will be used?
10. Which UI styling, HTTP client, and charting alternatives will the project standardize on?

Do not silently invent answers to these questions; record the decisions in the repository once agreed.
