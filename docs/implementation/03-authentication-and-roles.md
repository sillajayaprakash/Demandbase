# Step 3 — Authentication and role-based access

## Goal

Allow employees to sign in securely and ensure each role can access only permitted operations.

## Files to create

| File | What it does | What it should do |
|---|---|---|
| `server/src/models/User.js` | Stores employee accounts | Define name, email, passwordHash, role, status and timestamps |
| `server/src/validators/auth.validators.js` | Validates auth input | Check email format, password length and required fields |
| `server/src/services/auth.service.js` | Implements auth rules | Verify credentials, hash passwords on creation/reset and issue tokens |
| `server/src/controllers/auth.controller.js` | Handles auth HTTP requests | Call service functions and return safe user/token responses |
| `server/src/routes/auth.routes.js` | Defines auth endpoints | Expose login and current-user endpoints; protect private endpoints |
| `server/src/middleware/authenticate.js` | Verifies access tokens | Validate JWT signature/expiry and attach the user identity to the request |
| `server/src/middleware/authorize.js` | Enforces role permissions | Reject users whose role is not allowed for an operation |
| `server/src/services/user.service.js` | Manages employee accounts | Create, list, update, deactivate and assign roles to users |
| `server/src/controllers/user.controller.js` | Handles user management requests | Apply validation and call user services |
| `server/src/routes/user.routes.js` | Defines user management endpoints | Restrict user administration to authorized admins |

## Roles

- **Admin:** manage users, roles and system configuration.
- **Sales Manager:** view team pipeline, accounts and performance; assign or oversee work.
- **Sales Representative:** manage assigned accounts, contacts, leads and follow-ups.
- **Marketing Manager:** manage campaigns and inspect campaign performance.

Create a permission matrix before implementing each route. The backend must enforce it on every protected operation. A frontend route guard is only a usability layer.

## Core endpoints

- `POST /api/v1/auth/login`
- `GET /api/v1/auth/me`
- `POST /api/v1/users` (admin)
- `GET /api/v1/users` (admin/authorized managers)
- `PATCH /api/v1/users/:id` (admin)

## Expected behaviour

- Passwords are stored as bcrypt hashes, never plain text.
- Login returns a signed, expiring JWT and safe user profile.
- Invalid credentials return a generic authentication error.
- Inactive users cannot log in.
- Missing/expired tokens return 401; insufficient role returns 403.
- User listing never returns password hashes.

## Completion checklist

- [ ] User schema and indexes exist.
- [ ] Login and current-user endpoints work.
- [ ] Password hashing and token verification are tested.
- [ ] Every protected route has an explicit authorization rule.
- [ ] Tests cover invalid login, expired token and forbidden role access.