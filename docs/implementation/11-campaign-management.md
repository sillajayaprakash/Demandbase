# Step 11 — Campaign management

## What this step is
The marketing campaign module and the relationship between campaigns and target companies.

## What it does
It lets marketing managers create campaigns and select accounts that match a campaign's target audience.

## What it should do
Campaign users should be able to create, edit, delete or archive campaigns, define audience criteria, select matching companies and view companies associated with a campaign.

Example audience from the brief:
- Industry: Jewellery
- Location: India
- Intent score: at least 60
- Company size: Medium or Large

Use the CampaignAccounts collection to represent companies associated with campaigns.

## API scope
The brief includes:
- `GET /api/campaigns`
- `POST /api/campaigns`

Add update/detail/archive and audience-selection endpoints as needed.

## Implementation order
1. Agree campaign fields, lifecycle statuses and ownership.
2. Implement campaign model validation and permissions.
3. Build campaign CRUD service and routes.
4. Implement backend audience filtering using company fields.
5. Create CampaignAccount records for selected companies.
6. Build campaign list, create/edit form and campaign details page.
7. Display associated companies and audience counts.
8. Record campaign membership changes consistently.

## Expected behaviour
The marketing manager defines criteria and sees matching company records from MongoDB. Selected companies are linked to the campaign. The UI must not invent audience results or use a hardcoded company list.

## Acceptance checks
- [ ] Authorized marketing users can create and manage campaigns.
- [ ] Audience filters combine correctly.
- [ ] Matching companies come from database queries.
- [ ] CampaignAccounts links can be viewed and maintained.
- [ ] Unauthorized roles cannot perform restricted campaign actions.
- [ ] Empty audience and validation states are handled.

## Next step
Add sales follow-up tasks and in-app notifications in Step 12.
