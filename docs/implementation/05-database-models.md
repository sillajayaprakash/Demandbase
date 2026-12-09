# Step 05 — Database models

## What this step is
The MongoDB data layer and Mongoose schemas.

## What it does
It stores the users, target accounts, contacts, sales opportunities, activities, campaigns, campaign membership, tasks and notifications used by the platform.

## What it should do
Implement these nine collections from the project brief:

| Collection | Responsibility |
|---|---|
| Users | Application users and roles |
| Companies | Target business accounts |
| Contacts | People associated with companies |
| Leads | Potential sales opportunities |
| Activities | Website activity records |
| Campaigns | Marketing campaigns |
| CampaignAccounts | Companies associated with campaigns |
| Tasks | Follow-up tasks |
| Notifications | User notifications |

Schemas should define required fields, data types, validation, references and timestamps. Add indexes for frequently queried fields and avoid unnecessary duplicated data.

## Implementation order
1. Configure the MongoDB connection in `config/db.js`.
2. Add one Mongoose model per collection in `models/`.
3. Add references between contacts/leads/activities/tasks and companies or users as appropriate.
4. Add unique indexes where the business rules require uniqueness, such as a user's email.
5. Add indexes for common filters, such as company name, industry, status, intent score, activity company and created date.
6. Create a seed script for clearly labelled development data only.
7. Document the relationship diagram.

## Suggested files
- `config/db.js`
- `models/User.js`
- `models/Company.js`
- `models/Contact.js`
- `models/Lead.js`
- `models/Activity.js`
- `models/Campaign.js`
- `models/CampaignAccount.js`
- `models/Task.js`
- `models/Notification.js`

## Expected behaviour
The backend connects to the configured database and can create/read validated records. Invalid references or invalid field values should be rejected. Timestamps should be maintained consistently. Do not store passwords as plain text.

## Acceptance checks
- [ ] MongoDB connects and connection failures are handled.
- [ ] All nine models exist.
- [ ] Required fields and validation are defined.
- [ ] References and indexes are documented.
- [ ] Timestamps are enabled where appropriate.
- [ ] Seed data is development-only and contains no real secrets.

## Next step
Implement secure login and role authorization using the User model in Step 06.
