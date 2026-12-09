# Step 14 — Testing, deployment and handover

## What this step is
The final quality, release and submission stage for the core MarketPulse application.

## What it does
It verifies that modules work together, fixes defects, documents how to run the project and prepares a deployed demonstration.

## What it should do
Testing required by the brief includes:
1. Registration with valid and invalid information.
2. Login with correct and incorrect credentials.
3. Unauthorized API access.
4. Role-based permissions.
5. Company create, update and delete.
6. Contact and lead management.
7. Activity recording.
8. Intent score calculation.
9. Campaign creation and filtering.
10. Dashboard analytics.
11. Task creation and completion.
12. Notification generation.

Use Postman to test backend APIs and verify the frontend handles failed requests correctly.

## Implementation order
1. Write backend unit tests for validation, permissions and scoring.
2. Write API integration tests for each module.
3. Test frontend forms, routes, loading and error states.
4. Run an end-to-end workflow: admin creates company → contact/lead linked → demo visit recorded → intent recalculated → campaign targets account → rep follows up → manager views analytics.
5. Fix defects and review authorization boundaries.
6. Prepare production environment variables and database.
7. Deploy backend and frontend.
8. Verify deployed URLs and CORS/configuration.
9. Prepare final documentation, API reference and Postman collection.
10. Record screenshots and a complete demo walkthrough.

## Required handover deliverables
- Complete GitHub source repository
- Project documentation and architecture
- Database design / ER diagram
- API documentation with request/response details
- Postman collection
- `.env.example` with placeholder values only
- Deployed application URL
- Project presentation and demo video

## Security and release checks
- Never commit passwords, API keys or database credentials.
- Hash passwords and protect private APIs.
- Validate backend input and MongoDB ObjectIds.
- Do not expose sensitive fields in responses.
- Use server-side pagination and optimize common queries.
- Ensure errors, missing records and unauthorized modifications are handled.
- Verify responsive layouts, meaningful messages and loading indicators.

## Definition of done
The core project is done when the full end-to-end workflow works with persisted data, the required tests pass, the deployed application is usable, and the team can explain the database, APIs, scoring logic and major technical choices.

## Next step
Only after the core project is stable should you consider the optional AI extensions in Step 15.
