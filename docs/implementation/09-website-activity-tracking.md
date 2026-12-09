# Step 09 — Website activity tracking

## What this step is
A small demonstration business website and the event-recording service that tracks how visitors interact with it.

## What it does
It captures signals such as page views, brochure downloads and enquiry submissions so MarketPulse can understand which companies are engaging.

## What it should do
Track these event types from the brief:
- Homepage visit
- Product page visit
- Pricing page visit
- Brochure download
- Contact form submission
- Repeated website visit

Each activity should record company ID or associated visitor ID, event type, visited page, timestamp, session identifier and optional metadata.

For this educational project, visitors may select or be assigned a simulated company. Do not build commercial-grade anonymous visitor identification or IP-based company enrichment; the brief says these are not expected.

## Implementation order
1. Create the demo business website pages.
2. Add a visitor/company selection mechanism for test/demo sessions.
3. Generate a session identifier.
4. Add event capture for page views, downloads and enquiry submission.
5. Send events to the MarketPulse API.
6. Validate and store activities in MongoDB.
7. Show an activity timeline on the company details page.
8. Ensure repeated visits can be recognized without double-counting the same event request.

## API scope
The brief includes:
- `GET /api/activities`
- `POST /api/activities`

Add query filters by company and date as required.

## Expected behaviour
When a visitor opens a tracked page, an activity is recorded. Downloading the brochure records a download event. Submitting an enquiry records an event and may create a lead. The activity is visible in the related company's timeline.

## Acceptance checks
- [ ] Each listed event type can be generated.
- [ ] Events are stored with company/session/time context.
- [ ] Company timeline displays its activities in chronological order.
- [ ] Enquiry can optionally create a linked lead.
- [ ] Duplicate request processing is prevented or safely handled.
- [ ] Demo identity mechanism is clearly explained.

## Next step
Use the stored activities to calculate buying intent in Step 10.
