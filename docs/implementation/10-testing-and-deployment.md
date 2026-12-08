# Step 10 — Testing, security review and deployment

## Goal

Verify the complete user workflow, prepare safe production configuration and document how to release the application.

## Files to create

| File | What it does | What it should do |
|---|---|---|
| `server/src/tests/` | Backend test suite | Test services, API routes, validation and authorization |
| `client/src/tests/` | Frontend test suite | Test forms, route guards and important user interactions |
| `tests/e2e/` | End-to-end workflow tests | Test login through account tracking, intent, campaign and follow-up |
| `server/.env.example` | Backend config template | List names and safe placeholders only |
| `client/.env.example` | Frontend config template | Document public API URL and other public build-time settings |
| `.github/workflows/ci.yml` | Continuous integration | Install dependencies, lint, test and build on pull requests |
| `README.md` | Project runbook | Document setup, scripts, architecture, test commands and deployment |
| `docs/DEPLOYMENT.md` | Deployment instructions | Explain environment setup, database, build, migrations/indexes and rollback |

## Required end-to-end scenario

1. Admin creates users with different roles.
2. Admin or authorized user creates a target company.
3. A contact and lead are linked to that company.
4. A visitor browses the demo website and generates activity events.
5. The backend records events and updates the company's intent score.
6. A high-intent account is visible to the responsible sales user.
7. Marketing creates a campaign and adds eligible target accounts.
8. A sales representative receives an alert and creates a follow-up task.
9. The manager dashboard reflects the account, lead, campaign and task data.

## Security and reliability checks

- Hash passwords and protect tokens.
- Validate and sanitize all request inputs.
- Enforce role and ownership checks in backend services/routes.
- Apply rate limits to login and public tracking endpoints.
- Configure CORS, Helmet and request-size limits.
- Keep secrets out of source control and frontend bundles.
- Avoid logging passwords, tokens or sensitive personal data.
- Back up the database and document restore procedures.
- Use structured logs and a health/readiness check.

## Completion checklist

- [ ] Unit and integration tests pass.
- [ ] End-to-end workflow passes.
- [ ] Permission boundaries are tested.
- [ ] Production build succeeds.
- [ ] Environment variables are documented.
- [ ] Database indexes and backup strategy are reviewed.
- [ ] CI runs on pull requests.
- [ ] Deployment and rollback steps are documented.

## Release rule

Do not call the project complete because the screens render. The complete workflow must work from the browser through the API and database, with authorization, tests and observable errors in place.