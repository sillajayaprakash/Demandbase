# Step 8 — Analytics and reporting

## Goal

Provide accurate dashboards for sales and marketing managers using MongoDB aggregation over real application data.

## Files to create

| File | What it does | What it should do |
|---|---|---|
| `server/src/services/analytics.service.js` | Runs reporting queries | Aggregate account, lead, intent, campaign and task metrics |
| `server/src/controllers/analytics.controller.js` | Handles analytics requests | Validate filters and return aggregated results |
| `server/src/routes/analytics.routes.js` | Exposes analytics endpoints | Restrict reports by role and team scope |
| `client/src/pages/dashboard/DashboardPage.jsx` | Main dashboard screen | Show role-appropriate summary cards and charts |
| `client/src/components/charts/IntentDistributionChart.jsx` | Visualizes intent levels | Display Low, Medium and High account counts |
| `client/src/components/charts/LeadPipelineChart.jsx` | Visualizes lead stages | Show counts by lead status/stage |
| `client/src/components/charts/CampaignPerformanceChart.jsx` | Visualizes campaign outcomes | Show target, engaged and converted account metrics |
| `client/src/components/dashboard/MetricCard.jsx` | Reusable metric display | Show label, value, trend/context and loading/error states |

## Suggested reporting endpoints

- `GET /api/v1/analytics/overview`
- `GET /api/v1/analytics/intent-distribution`
- `GET /api/v1/analytics/lead-pipeline`
- `GET /api/v1/analytics/campaign-performance`
- `GET /api/v1/analytics/team-performance`

## Expected behaviour

- Managers see data only for their authorized team or business scope.
- Admins can see system-wide totals.
- Date range and other filters are validated.
- Empty datasets return zero/empty values rather than errors.
- Aggregations use indexes and avoid loading all documents into application memory.
- UI indicates loading, empty and error states.

## Completion checklist

- [ ] Aggregation results match known test fixtures.
- [ ] Role and team scoping are enforced.
- [ ] Date filters work consistently.
- [ ] Dashboard charts use API data, not sample constants.
- [ ] Large queries are reviewed for index/performance needs.