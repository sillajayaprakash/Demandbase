# MarketPulse — Functional, Non-Functional Requirements & Business Rules

## 1. Functional Requirements

### FR-1: Authentication & User Management
- **FR-1.1:** Users must be able to log in with email and password, receiving a signed JWT.
- **FR-1.2:** Passwords must be hashed using `bcrypt` before persistence and never returned in API responses.
- **FR-1.3:** Users must be able to view and update their own profile and change their password.
- **FR-1.4:** Admins must be able to create, list, update, activate/deactivate, and assign roles to users.

### FR-2: Company / Account Management
- **FR-2.1:** Authorized users can create, read, update, and archive target companies (jewellery manufacturers, wholesalers, retailers).
- **FR-2.2:** Support search by name/website and filtering by `industry`, `location`, `companySize`, `status`, and `intentCategory`.
- **FR-2.3:** Support server-side sorting and pagination on company lists.

### FR-3: Contact & Lead Management
- **FR-3.1:** Authorized users can create, read, update, and delete contacts associated with a company.
- **FR-3.2:** Authorized users can create leads linked to a company (and optionally a contact) and assign them to a Sales Representative.
- **FR-3.3:** Sales Representatives and Managers can update lead status, deal value, notes, and follow-up dates.

### FR-4: Website Activity Tracking
- **FR-4.1:** A demonstration ERP website must emit visitor/session events (page views, pricing visits, brochure downloads, enquiries) to `POST /api/activities`.
- **FR-4.2:** Visitors on the demo site can identify or select a simulated company (no commercial IP-based enrichment required).
- **FR-4.3:** Each company detail view must display a chronological activity timeline.

### FR-5: Buying Intent Scoring
- **FR-5.1:** The backend must calculate a normalized buying intent score (`0–100`) per company based on tracked activities.
- **FR-5.2:** Companies must be classified into `Low`, `Medium`, or `High` intent categories.
- **FR-5.3:** Duplicate events (via `idempotencyKey`) must not inflate intent scores.
- **FR-5.4:** Provide a score breakdown showing contributing activities.

### FR-6: Campaign Management
- **FR-6.1:** Marketing Managers and Admins can create, update, and archive marketing campaigns with target criteria and date ranges.
- **FR-6.2:** Users can select and link target companies to a campaign via `CampaignAccounts` (e.g., filtering by high intent or industry).

### FR-7: Tasks & Notifications
- **FR-7.1:** Users can create, assign, and update follow-up tasks linked to companies and/or leads.
- **FR-7.2:** The backend must persist notifications in MongoDB and deliver them in real time via Socket.IO when key events occur (e.g., high-intent threshold crossed, lead assigned, task due).
- **FR-7.3:** Users can view their notifications and mark them as read.

### FR-8: Analytics Dashboard
- **FR-8.1:** Display role-scoped, database-driven metrics (no hardcoded sample numbers).
- **FR-8.2:** Include pipeline value, lead conversion rates, intent distribution, top high-intent accounts, and campaign performance.

---

## 2. Non-Functional Requirements

- **NFR-1 (Security):** All private APIs must verify JWTs and enforce RBAC on the backend. Secrets must be stored in `.env` and never committed to Git.
- **NFR-2 (Validation):** All incoming request payloads must be validated on the server with consistent JSON error responses.
- **NFR-3 (Performance):** Use MongoDB indexes on frequently queried fields (`email`, `companyId`, `assignedTo`, `intentScore`, `occurredAt`, `idempotencyKey`).
- **NFR-4 (Maintainability):** Follow a layered backend architecture (routes → middleware → controllers → services → models) and modular React feature folders.
- **NFR-5 (Usability):** Provide loading, empty, and error states across all UI views.

---

## 3. Business Rules & Valid Status Values

| Entity | Valid Statuses | Key Business Rules |
|---|---|---|
| **Users** | `active: true \| false` | Email must be unique and normalized (lowercase). `role` must be one of `Admin`, `Sales Manager`, `Sales Representative`, `Marketing Manager`. |
| **Companies** | `Active`, `Prospect`, `Customer`, `Archived` | Archiving is preferred over hard deletion to preserve historical activities, leads, and campaign links. `intentScore` is bounded `0–100`. |
| **Contacts** | N/A | Must belong to a valid `companyId`. |
| **Leads** | `New`, `Contacted`, `Qualified`, `Proposal`, `Won`, `Lost` | Must reference a `companyId`. `contactId` is optional at capture. Assigned to one `User` (`Sales Representative`) at a time. |
| **Activities** | N/A (Event types: `page_view`, `pricing_view`, `brochure_download`, `enquiry`, `repeat_visit`) | Must include `sessionId`, `eventType`, and `occurredAt`. `idempotencyKey` prevents duplicate scoring. |
| **Intent Scoring** | `Low` (0–39), `Medium` (40–69), `High` (70–100) | Calculated exclusively on the backend. Crossing into `High` triggers a notification to the assigned rep/manager. |
| **Campaigns** | `Draft`, `Active`, `Paused`, `Completed`, `Archived` | `endDate` must be on or after `startDate`. Target accounts are stored in `CampaignAccounts` with a unique `(campaignId, companyId)` pair. |
| **Tasks** | `Pending`, `In Progress`, `Completed`, `Cancelled` | Must have `title`, `assignedTo`, and `dueDate`. Can link to `companyId` and/or `leadId`. |
| **Notifications** | `readAt: Date \| null` | Scoped to `recipientId`. Unread when `readAt` is `null`. |
