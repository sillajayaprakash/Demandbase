# Step 7 — Tasks and notifications

## Goal

Turn account and lead activity into actionable follow-ups and notify the right users.

## Files to create

| File | What it does | What it should do |
|---|---|---|
| `server/src/models/Task.js` | Stores follow-up work | Store title, description, due date, status, priority, assignee and linked company/lead |
| `server/src/models/Notification.js` | Stores user alerts | Store recipient, type, message, related entity, read status and timestamp |
| `server/src/validators/task.validators.js` | Validates task data | Check title, due date, status, priority and references |
| `server/src/services/task.service.js` | Implements task workflow | Create, assign, update, complete and list tasks |
| `server/src/services/notification.service.js` | Creates and manages alerts | Persist notifications and mark them read |
| `server/src/controllers/task.controller.js` | Handles task requests | Expose task operations through HTTP |
| `server/src/controllers/notification.controller.js` | Handles notification requests | Return current user's notifications and read actions |
| `server/src/routes/task.routes.js` | Defines task endpoints | Enforce ownership and manager/admin permissions |
| `server/src/routes/notification.routes.js` | Defines notification endpoints | Restrict access to the authenticated recipient |
| `server/src/sockets/socket.js` | Configures Socket.IO | Authenticate socket connections and manage user rooms |
| `server/src/sockets/notification.socket.js` | Sends real-time events | Emit notification-created/read events to the correct user |

## Expected behaviour

- A representative can create a follow-up task for an assigned account or lead.
- Managers can view team tasks and assign work within their scope.
- A high-intent account can trigger a notification to its owner, with duplicate-alert controls.
- Notifications are saved in MongoDB before or alongside real-time delivery.
- If a user is offline, the notification remains available when they return.

## Completion checklist

- [ ] Tasks can be created, assigned, updated and completed.
- [ ] Users cannot read another user's private notifications.
- [ ] Socket connections are authenticated.
- [ ] Persisted notifications appear after reconnect/login.
- [ ] Tests cover assignment, ownership and duplicate-alert behaviour.