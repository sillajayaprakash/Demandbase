# Step 12 — Tasks and notifications

## What this step is
The follow-up workflow for sales representatives and the in-app notification system.

## What it does
It helps teams remember next actions and informs users when relevant events occur.

## What it should do
Tasks should support a title/description, assignee, related company or lead, due date, status and timestamps as agreed in the schema. Users should be able to create tasks, view assigned tasks, update them and mark them complete.

Notifications should be stored for the intended user and support read/unread state. Generate notifications for agreed events, for example assignment or a high-intent account requiring follow-up. Define exact triggers with the team.

The brief requires notifications and Socket.IO integration for real-time delivery.

## API scope
The brief includes:
- `GET /api/tasks`
- `POST /api/tasks`
- `GET /api/notifications`

Add task update/complete and notification read endpoints as needed.

## Implementation order
1. Confirm task statuses, due-date rules and assignment permissions.
2. Implement task CRUD and filtering by assignee/status/due date.
3. Implement notification creation and retrieval.
4. Add read/unread update behaviour.
5. Integrate Socket.IO after persistent notification creation works.
6. Authenticate socket connections and deliver only to the correct user.
7. Add task and notification UI with empty/loading/error states.

## Expected behaviour
A task is saved and visible to its assignee. Completing a task updates its status. A notification remains available after page refresh because it is stored in MongoDB; Socket.IO provides live delivery but is not the only storage mechanism.

## Acceptance checks
- [ ] Tasks can be created, listed and completed.
- [ ] Assignment and visibility permissions work.
- [ ] Notifications are persisted and user-specific.
- [ ] Read/unread state updates correctly.
- [ ] Socket events reach only the intended authenticated user.
- [ ] API behaviour still works when a user reconnects.

## Next step
Build the management dashboards from actual stored data in Step 13.
