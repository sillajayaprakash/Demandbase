# Step 04 — Backend foundation

## What this step is
The server-side foundation and common request-processing pipeline.

## What it does
It gives all API modules a consistent place for routes, controllers, services, validation, authentication middleware and errors.

## What it should do
- Create an Express application and a separate server entry point.
- Parse JSON requests and configure allowed frontend origins.
- Expose a health-check route.
- Centralize 404 and error responses.
- Validate incoming request data.
- Keep route definitions separate from business logic.
- Read secrets and runtime configuration from environment variables.

## Suggested structure
```text
backend/src/
  config/
  controllers/
  middleware/
  models/
  routes/
  services/
  utils/
  validators/
  app.js
  server.js
```

## Implementation order
1. Create the Express app in `app.js`.
2. Configure JSON parsing and CORS for the known frontend origin.
3. Create `GET /api/health`.
4. Add a not-found middleware.
5. Add centralized error-handling middleware.
6. Add reusable request validation utilities.
7. Keep `server.js` responsible for loading configuration and starting the listener.

## Expected behaviour
A valid API request reaches its route and controller. Unknown routes return a consistent 404 response. Validation failures return a client error with a useful message. Unexpected errors return a safe server error without exposing stack traces or secrets to clients.

## Acceptance checks
- [ ] Server starts with environment configuration.
- [ ] Health endpoint responds.
- [ ] Unknown routes return 404.
- [ ] Errors use a consistent response shape.
- [ ] Route files do not contain complex business logic.
- [ ] Sensitive error details are not sent to the browser.

## Next step
Connect MongoDB and define the project collections in Step 05.
