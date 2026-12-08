# Step 03 — Frontend foundation

## What this step is
The reusable React shell that every MarketPulse page will use.

## What it does
It provides consistent navigation, page layout, routing and shared UI patterns before individual modules are implemented.

## What it should do
- Use React Router for page navigation.
- Provide a consistent application layout with sidebar/header and content area.
- Create reusable buttons, inputs, tables, modals, badges and feedback messages.
- Support loading, empty, error and success states.
- Work on desktop and smaller screens.
- Reserve protected-route handling for integration with the authentication step.

## Suggested structure
```text
frontend/src/
  app/
    App.jsx
    router.jsx
  components/
    common/
    layout/
    feedback/
  pages/
    LoginPage.jsx
    DashboardPage.jsx
    CompaniesPage.jsx
    ContactsPage.jsx
    LeadsPage.jsx
    CampaignsPage.jsx
    TasksPage.jsx
    NotFoundPage.jsx
  services/
  styles/
  main.jsx
```

## Implementation order
1. Add the router and a not-found page.
2. Create the application layout and navigation links.
3. Create placeholder pages for each core module.
4. Build shared form controls and table components.
5. Add reusable loading, empty, error and success components.
6. Add responsive styles and keyboard-friendly controls.

## Expected behaviour
Selecting a navigation item opens the matching page without a full page reload. Tables and forms should use shared components so that later modules do not each invent their own UI. At this stage, placeholder pages are acceptable; do not pretend the business features already work.

## Acceptance checks
- [ ] All planned routes render.
- [ ] Navigation works and current page is clear.
- [ ] Shared components are reused.
- [ ] Layout adapts to mobile/tablet widths.
- [ ] Loading, empty and error states are available.
- [ ] No live business data is hardcoded into a dashboard.

## Next step
Create the Express API foundation in Step 04; the frontend will connect to real APIs as each module becomes available.
