# MarketPulse — Screen & Page Inventory

| Screen / Page | Route | Allowed Roles | Primary Purpose & Key Components |
|---|---|---|---|
| **Login** | `/login` | Public | Email/password form, validation errors, JWT login |
| **Dashboard** | `/dashboard` | All | Role-scoped KPI cards, intent distribution chart, pipeline summary, recent alerts |
| **Companies List** | `/companies` | All | Searchable, filterable, sortable, paginated table of target accounts with intent badges |
| **Company Detail** | `/companies/:id` | All (scoped) | Company profile, intent score breakdown, contacts, leads, and chronological activity timeline |
| **Contacts** | `/contacts` | All (scoped) | Searchable directory of contacts linked to companies; create/edit modal |
| **Leads Pipeline** | `/leads` | Admin, Sales Mgr, Sales Rep | Lead list/board, status updates, rep assignment, deal value, follow-up dates |
| **Campaigns List** | `/campaigns` | Admin, Marketing Mgr | Campaign table with status, date range, and target account counts |
| **Campaign Detail** | `/campaigns/:id` | Admin, Marketing Mgr | Campaign criteria, target account selector (filter by intent/industry), linked accounts |
| **Tasks** | `/tasks` | All | Personal/team follow-up task list, status toggles, due date filters |
| **Notifications** | `/notifications` | All | Full notification history with mark-as-read actions (plus header bell dropdown) |
| **User Management** | `/admin/users` | Admin | Create/edit users, assign roles, activate/deactivate accounts |
| **Profile & Settings** | `/profile` | All | View/edit own profile and change password |
| **Demo ERP Website** | `/demo` (or separate app) | Public | Simulated B2B ERP marketing site (Home, Product, Pricing, Brochure, Contact) emitting tracked events |
