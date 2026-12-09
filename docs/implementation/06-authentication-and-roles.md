# Step 06 — Authentication and roles

## What this step is
The login, identity and permission layer.

## What it does
It verifies who is using MarketPulse and restricts protected actions according to the user's role.

## What it should do
- Register users according to the project's user-provisioning policy.
- Log in with email and password.
- Hash passwords with bcrypt before storage.
- Issue and verify JWTs.
- Protect private API routes.
- Enforce Admin, Sales Manager, Sales Representative and Marketing Manager permissions.
- Avoid returning password hashes or sensitive user fields.

## API scope
- `POST /api/auth/register`
- `POST /api/auth/login`
- Add a current-user endpoint such as `GET /api/auth/me` if needed by the UI.
- `GET /api/users` for authorized user administration.

## Implementation order
1. Define the allowed role values in the User model.
2. Build registration validation and password hashing.
3. Build login and credential verification.
4. Sign JWTs using a secret from environment configuration.
5. Add authentication middleware that verifies the token and loads the user.
6. Add role-check middleware for restricted routes.
7. Add frontend login form and protected route behaviour.
8. Handle expired sessions and logout.

## Expected behaviour
Correct credentials produce an authenticated session/token. Incorrect credentials are rejected with a safe message. Requests without a valid token cannot access protected endpoints. A user cannot perform an action outside their assigned role. Do not rely only on hiding a frontend button; the backend must enforce authorization.

## Acceptance checks
- [ ] Valid login succeeds; invalid login fails.
- [ ] Passwords are hashed.
- [ ] JWT verification rejects invalid/expired tokens.
- [ ] Protected endpoints reject anonymous requests.
- [ ] Each role is tested against allowed and forbidden actions.
- [ ] API responses never expose password hashes.

## Next step
Use the authenticated API pattern to implement company account management in Step 07.
