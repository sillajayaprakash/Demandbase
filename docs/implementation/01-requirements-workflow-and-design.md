# Step 01 — Requirements, workflow and design

## What this step is
The planning stage. It converts the project brief into a clear set of screens, user journeys, data relationships and acceptance criteria before code is written.

## What it does
It ensures the team understands the business problem: sales teams need to know which target companies are interested, and marketing teams need to reach relevant accounts.

## What the application should do
MarketPulse should support four roles:
- **Admin:** manage users and platform setup; add target companies.
- **Sales Manager:** oversee sales activity, leads and performance.
- **Sales Representative:** manage assigned companies, contacts, leads and follow-ups.
- **Marketing Manager:** create campaigns and select target companies.

The main workflow should be:
1. Admin creates users and potential companies.
2. Contacts are connected to companies.
3. Sales representatives manage leads and interactions.
4. A demo business website records visitor activity.
5. Backend logic calculates company buying intent.
6. High-intent companies become easier to prioritize.
7. Marketing managers create campaigns for matching companies.
8. Sales representatives receive notifications and manage follow-ups.
9. Managers review performance in analytics.

## Work to complete
1. Write a short description of each role and the actions it may perform.
2. Draw the end-to-end workflow.
3. Sketch screens for login, dashboard, companies, company details, contacts, leads, activity timeline, campaigns, tasks and notifications.
4. Design the database relationships before implementing models.
5. Agree on field names, status values and validation rules.
6. Record which features are core and which are optional.

## Suggested deliverables
- `docs/requirements/USER_ROLES.md`
- `docs/requirements/USER_WORKFLOWS.md`
- `docs/requirements/SCREEN_LIST.md`
- `docs/requirements/ER_DIAGRAM.md`
- Wireframes or screenshots in `docs/screenshots/`

## Design questions to settle
- Can sales representatives see every company or only assigned companies?
- Can a lead be assigned to one representative at a time?
- Which role can archive or delete records?
- What statuses are valid for leads, tasks and campaigns?
- How will the demo visitor identify or select a simulated company?

These are project decisions; document the chosen answers instead of silently assuming them.

## Acceptance checks
- [ ] All four roles and their permissions are described.
- [ ] The complete business workflow is diagrammed.
- [ ] Every core module has a planned screen.
- [ ] The nine required collections and their relationships are documented.
- [ ] Core requirements are separated from optional AI extensions.
- [ ] The team can explain the problem without describing it as only a dashboard website.

## Next step
Once the scope, screens and data relationships are agreed, create the repository applications in Step 02.
