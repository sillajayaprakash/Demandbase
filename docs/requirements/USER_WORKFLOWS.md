# MarketPulse — End-to-End User Workflows

## 1. Core Platform Workflow (End-to-End)

```mermaid
flowchart TD
    A[1. Admin creates Users & Target Companies] --> B[2. Contacts linked to Companies]
    B --> C[3. Demo ERP Website records Visitor Activity]
    C --> D[4. Backend calculates Buying Intent Score 0-100]
    D --> E{High Intent >= 70?}
    E -- Yes --> F[5. Real-time Notification via Socket.IO + DB]
    E -- No --> G[6. Score updated on Company profile]
    F --> H[7. Sales Rep manages Lead & Follow-up Tasks]
    G --> I[8. Marketing Manager targets Companies in Campaigns]
    H --> J[9. Managers review Database-Driven Analytics]
    I --> J
```

## 2. Module Workflows

### 2.1 Authentication & Onboarding
1. Admin provisions a user account with role and temporary password (or user registers if enabled).
2. User submits credentials on `/login`.
3. Backend verifies `bcrypt` hash, issues JWT, and returns user profile + role.
4. Frontend stores session and renders role-appropriate navigation.

### 2.2 Company, Contact & Lead Management
1. Admin or Sales Manager creates a target company (e.g., *Aura Jewels Pvt Ltd*).
2. Contacts (e.g., *Head of Procurement*) are added under the company.
3. A Lead is created, linked to the company/contact, and assigned to a Sales Representative.
4. The Sales Representative updates lead status (`New` → `Contacted` → `Qualified` → `Proposal` → `Won`/`Lost`), logs notes, and schedules follow-up tasks.

### 2.3 Website Activity Tracking & Intent Scoring
1. A visitor browses the Demonstration ERP Website (`Home`, `Product`, `Pricing`, `Brochure`, `Contact`).
2. The visitor selects/identifies a simulated company (e.g., via demo selector or enquiry form).
3. The demo site sends `POST /api/activities` with `eventType`, `page`, `sessionId`, `occurredAt`, and `idempotencyKey`.
4. Backend validates and persists the activity, then invokes the Intent Scoring Service.
5. Company `intentScore` (0–100) and `intentCategory` (`Low`/`Medium`/`High`) are updated.
6. If the score crosses the `High` threshold, a notification is saved and emitted via Socket.IO.

### 2.4 Campaign Management
1. Marketing Manager creates a campaign (name, criteria, start/end dates).
2. Marketing Manager filters companies by `intentCategory = High`, `industry`, or `companySize`.
3. Selected companies are linked via `CampaignAccounts`.
4. Campaign status transitions from `Draft` → `Active` → `Completed`.

### 2.5 Tasks & Notifications
1. Sales Representative creates a follow-up task with a due date linked to a lead or company.
2. When a task is assigned or a high-intent alert fires, a `Notification` is persisted and pushed via Socket.IO.
3. User clicks the notification bell to view and mark notifications as read.
