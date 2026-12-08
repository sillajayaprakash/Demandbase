# Step 08 — Contacts and leads

## What this step is
The contact directory and sales opportunity workflow.

## What it does
It records the people working at target companies and the potential deals sales representatives are pursuing.

## What it should do
**Contacts** should store first name, last name, email, phone, designation and associated company ID. A company may have multiple contacts.

**Leads** should represent potential sales opportunities and link to the relevant company and, where appropriate, a contact and assigned sales representative. Define lead status and any additional fields in the requirements document before coding.

Users should be able to add, view, edit, delete/search contacts and manage lead records through the roles permitted by the team.

## API scope
The brief includes:
- `GET /api/contacts`
- `POST /api/contacts`
- `GET /api/leads`
- `POST /api/leads`
- `PUT /api/leads/:id`

Add detail/update/delete endpoints as needed.

## Implementation order
1. Confirm lead fields and lifecycle statuses.
2. Validate that referenced company/contact/user records exist.
3. Build contact controllers, services and routes.
4. Build lead controllers, services and routes.
5. Add filters by company, owner and status where useful.
6. Build company-linked contact views.
7. Build lead list, lead detail and edit forms.
8. Add assignment and ownership checks.

## Expected behaviour
A contact cannot be linked to a nonexistent company. Company details show its contacts. A lead can be traced to its company and assigned representative. Unauthorized users cannot reassign or edit records outside their permissions.

## Acceptance checks
- [ ] Contact CRUD and search work.
- [ ] Multiple contacts can belong to one company.
- [ ] Lead creation and update work.
- [ ] Invalid company/contact/user references are rejected.
- [ ] Lead ownership and role permissions are enforced.
- [ ] Frontend shows validation and API errors clearly.

## Next step
Build the demo website that records visitor interactions in Step 09.
