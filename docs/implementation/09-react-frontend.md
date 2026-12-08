# Step 9 — React frontend and API integration

## Goal

Build the role-aware user interface for the CRM modules and connect it to the backend APIs.

## Shared files to create

| File | What it does | What it should do |
|---|---|---|
| `client/src/App.jsx` | Root component | Compose providers and route definitions |
| `client/src/routes/AppRoutes.jsx` | Declares application routes | Map URL paths to page components |
| `client/src/routes/ProtectedRoute.jsx` | Guards private screens | Require authenticated user and optionally allowed roles |
| `client/src/context/AuthContext.jsx` | Shares authentication state | Store current user/session state and expose login/logout actions |
| `client/src/api/http.js` | Configures HTTP client | Set API base URL, attach auth token safely and normalize errors |
| `client/src/api/auth.api.js` | Auth API functions | Call login and current-user endpoints |
| `client/src/hooks/useAuth.js` | Reads auth context | Provide a reusable auth hook |
| `client/src/components/layout/Sidebar.jsx` | Main navigation | Show only links the current role may use |
| `client/src/components/layout/Topbar.jsx` | Header controls | Show user menu and notification indicator |
| `client/src/components/common/LoadingState.jsx` | Loading UI | Display consistent loading feedback |
| `client/src/components/common/ErrorState.jsx` | Error UI | Show safe error text and retry action where possible |
| `client/src/components/common/ConfirmDialog.jsx` | Confirms destructive actions | Require explicit confirmation before irreversible operations |

## Pages to create

- `pages/auth/LoginPage.jsx`
- `pages/dashboard/DashboardPage.jsx`
- `pages/companies/CompanyListPage.jsx`
- `pages/companies/CompanyDetailsPage.jsx`
- `pages/contacts/ContactListPage.jsx`
- `pages/leads/LeadListPage.jsx`
- `pages/leads/LeadDetailsPage.jsx`
- `pages/campaigns/CampaignListPage.jsx`
- `pages/campaigns/CampaignDetailsPage.jsx`
- `pages/tasks/TaskListPage.jsx`
- `pages/notifications/NotificationCenterPage.jsx`
- `pages/users/UserManagementPage.jsx` (Admin)
- `pages/not-found/NotFoundPage.jsx`

Create feature API modules such as `companies.api.js`, `contacts.api.js`, `leads.api.js`, `campaigns.api.js`, `tasks.api.js`, `notifications.api.js` and `analytics.api.js` under `client/src/api/`.

## Expected behaviour

- Login calls the backend and displays validation/server errors.
- Refreshing the browser restores a valid session according to the chosen token strategy.
- Navigation and pages respect user roles.
- Lists support loading, empty, error, pagination and filtering states.
- Forms validate inputs and show field-level feedback.
- Backend permission errors are handled even if a user manually enters a URL.
- Dashboard data comes from analytics APIs.

## Completion checklist

- [ ] Auth flow works end to end.
- [ ] All required pages are reachable by the correct roles.
- [ ] Feature pages use API modules, not direct scattered fetch calls.
- [ ] Forms and lists handle loading/error/empty states.
- [ ] Responsive layout works on desktop and mobile.
- [ ] Accessibility basics: labels, keyboard navigation and focus states.