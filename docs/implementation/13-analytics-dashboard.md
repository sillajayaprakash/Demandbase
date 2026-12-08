# Step 13 — Analytics dashboard

## What this step is
The reporting layer for sales and marketing managers.

## What it does
It summarizes the platform's actual company, lead, activity, campaign and task data to help managers understand performance.

## What it should do
Provide dashboard insights based on database queries and MongoDB aggregation where appropriate. Useful metrics should be agreed with the team and may include:
- Total companies by status or industry
- Companies by intent category
- High-intent accounts requiring attention
- Leads by status or owner
- Recent website activity
- Campaign audience/performance information supported by stored data
- Open, overdue and completed tasks

The brief explicitly requires a dashboard analytics endpoint and says not to hardcode values that should come from the database.

## API scope
- `GET /api/analytics/dashboard`

Add date-range or filter query parameters when required.

## Implementation order
1. Define each metric precisely (what is counted and which statuses qualify).
2. Write aggregation queries in an analytics service.
3. Keep aggregation logic out of route handlers.
4. Add authorization and scope results appropriately.
5. Return a stable response shape with zero values for empty datasets.
6. Build dashboard cards, charts and tables using API results.
7. Add loading, empty, error and date-filter states.

## Expected behaviour
Dashboard values change when underlying companies, leads, activities, campaigns or tasks change. Empty datasets should render meaningful zero/empty states. The dashboard must not show fabricated numbers.

## Acceptance checks
- [ ] Dashboard API returns database-derived metrics.
- [ ] Aggregations are tested against known sample records.
- [ ] Empty database does not break the dashboard.
- [ ] Date and role filters behave as documented.
- [ ] Frontend handles API loading and failures.
- [ ] No hardcoded metric values are presented as live data.

## Next step
Run full integration tests, prepare documentation and deploy in Step 14.
