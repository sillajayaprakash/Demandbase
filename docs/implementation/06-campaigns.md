# Step 6 — Marketing campaigns

## Goal

Let Marketing Managers create campaigns, select target accounts and measure engagement/conversion outcomes.

## Files to create

| File | What it does | What it should do |
|---|---|---|
| `server/src/models/Campaign.js` | Stores campaign details | Store name, type, objective, status, dates, budget and owner |
| `server/src/models/CampaignAccount.js` | Links campaigns to target accounts | Store campaign/company references, membership status and outcome fields |
| `server/src/validators/campaign.validators.js` | Validates campaign input | Validate dates, status, objective and required fields |
| `server/src/services/campaign.service.js` | Implements campaign rules | Create, edit, activate, pause and complete campaigns |
| `server/src/services/campaign-audience.service.js` | Selects target accounts | Filter by intent level, industry, location and other permitted company fields |
| `server/src/services/campaign-metrics.service.js` | Calculates campaign results | Aggregate target, engaged, converted and attributed account metrics |
| `server/src/controllers/campaign.controller.js` | Handles campaign requests | Call services and return campaign data |
| `server/src/routes/campaign.routes.js` | Exposes campaign APIs | Restrict campaign management to Marketing Manager/Admin |
| `server/src/controllers/campaign-account.controller.js` | Handles target-account actions | Add/remove accounts and update engagement/outcome status |
| `server/src/routes/campaign-account.routes.js` | Exposes campaign-account APIs | Support audience and account outcome operations |

## Expected behaviour

- Marketing can create a draft, select target accounts and activate a campaign.
- Audience filters can include High/Medium intent and company attributes.
- The system records which accounts belong to a campaign.
- Engagement and conversion definitions are explicit and consistently applied.
- Campaign metrics are calculated from stored records, not hard-coded UI values.

## Completion checklist

- [ ] Campaign and campaign-account models exist.
- [ ] Role restrictions are enforced.
- [ ] Audience selection supports filters and pagination.
- [ ] Campaign lifecycle works.
- [ ] Metrics can be reproduced from source records.
- [ ] Tests cover campaign permissions and attribution rules.