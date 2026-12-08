# Step 07 — Company management

## What this step is
The target-account directory: the central place to store and maintain potential customer companies.

## What it does
It gives sales and marketing teams a searchable view of the businesses they may want to sell to.

## What it should do
Company records should support these brief-defined fields:
- Company name and website
- Industry and location
- Approximate employee count and estimated annual revenue
- Company size: Small, Medium or Large
- Status: Prospect, Customer or Inactive
- Calculated intent score
- Creation timestamp

Users should be able to create, view, update, delete or archive according to authorization, search by name, filter by industry/location/size/status, sort by intent score/revenue and paginate.

## API scope
- `GET /api/companies`
- `POST /api/companies`
- `GET /api/companies/:id`
- `PUT /api/companies/:id`
- `DELETE /api/companies/:id` (or archive if that is the agreed policy)

## Implementation order
1. Define company request validation.
2. Create company controller and service.
3. Implement CRUD routes and role checks.
4. Add server-side search, filters, sorting and pagination.
5. Build company list, create/edit form and details page.
6. Show intent score and classification when scoring is available.
7. Add confirmation and clear success/failure feedback.

## Expected behaviour
After a company is saved, it appears in the list using data returned from MongoDB. Search and filters must query backend data, not only the currently visible page. Invalid IDs and missing records return suitable errors. The frontend displays loading, empty and error states.

## Acceptance checks
- [ ] Company CRUD works through API and UI.
- [ ] Required fields are validated.
- [ ] Search, filters, sorting and pagination work on server data.
- [ ] Permissions prevent unauthorized changes.
- [ ] Company details page displays its related records when available.
- [ ] No fake intent score is displayed as a calculated result.

## Next step
Connect people and sales opportunities to companies in Step 08.
