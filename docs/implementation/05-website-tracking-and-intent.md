# Step 5 — Demo website tracking and buying intent

## Goal

Record meaningful visitor activity on the sample business website and turn those events into explainable account intent scores.

## Files to create

| File | What it does | What it should do |
|---|---|---|
| `server/src/models/Activity.js` | Stores visitor events | Store event type, page URL, anonymous visitor ID, company match, metadata and timestamp |
| `server/src/models/CompanyIntent.js` | Stores current intent state (or equivalent company fields) | Store score, level, score breakdown and last-calculated timestamp |
| `server/src/validators/activity.validators.js` | Validates incoming events | Allow only supported event types and safe metadata |
| `server/src/services/activity.service.js` | Records and associates activity | Validate event, persist it and associate it with a known company where possible |
| `server/src/services/intent-scoring.service.js` | Calculates buying intent | Apply documented weights, time windows, deduplication and score cap |
| `server/src/controllers/activity.controller.js` | Receives tracking requests | Accept valid tracking events and return a minimal acknowledgement |
| `server/src/routes/activity.routes.js` | Exposes tracking endpoint | Provide rate-limited event ingestion |
| `demo-website/index.html` | Demo website entry page | Show sample product/company pages |
| `demo-website/src/tracker.js` | Sends browser activity | Generate anonymous visitor ID and send allowed events to API |
| `demo-website/src/config.js` | Stores public tracker config | Read API base URL and public tracking key; contain no server secrets |

## Initial scoring rules from the project brief

| Activity | Points |
|---|---:|
| Homepage visit | +5 |
| Product page visit | +10 |
| Pricing page visit | +20 |
| Brochure download | +15 |
| Contact form submission | +30 |
| Repeated visit | +10 |

Normalize/cap the score at 100. Levels: Low = 0–39, Medium = 40–69, High = 70–100.

## Important implementation rules

- Prevent duplicate event submissions from inflating scores.
- Define what counts as a repeated visit and the scoring time window.
- Store a score breakdown so a user can understand why an account is high intent.
- Do not assume an anonymous visitor's company identity is known. Use a transparent matching strategy and allow unknown visitors.
- Rate-limit public ingestion and validate/sanitize all event data.
- Avoid collecting sensitive personal information.

## Expected behaviour

A visit to the demo website creates an Activity record. The scoring service recalculates the associated company's score and level. A high-intent account becomes visible to sales and marketing workflows.

## Completion checklist

- [ ] Demo website can send test events.
- [ ] Events are validated and persisted.
- [ ] Duplicate events are handled safely.
- [ ] Score weights and thresholds match the brief.
- [ ] Score explanation and timestamps are available.
- [ ] Tests cover each event type and score boundaries.