# Step 10 — Buying intent scoring

## What this step is
A backend service that converts website activity into a normalized company interest score.

## What it does
It helps sales and marketing teams prioritize accounts that show stronger interest in the product.

## What it should do
Implement the initial scoring rules from the brief:

| Activity | Points |
|---|---:|
| Homepage visit | +5 |
| Product page visit | +10 |
| Pricing page visit | +20 |
| Brochure download | +15 |
| Contact form submission | +30 |
| Repeated website visit | +10 |

The score must be normalized to a maximum of 100 and classified as:
- 0–39: Low Intent
- 40–69: Medium Intent
- 70–100: High Intent

Example from the brief: homepage + product + pricing + brochure + contact form = 80 points, therefore High Intent.

## Implementation order
1. Put scoring weights in a backend service/configuration, not in React.
2. Define how the system determines a repeated visit.
3. Recalculate the company's score when a new valid activity is recorded.
4. Clamp/normalize the final score to 100.
5. Save the score on the company or expose it through a calculated service consistently.
6. Return score classification and a score breakdown.
7. Show score and category in company list and details.
8. Add a way to safely retry event processing without counting one event twice.

## Important rule
The brief requires duplicate event processing protection. Choose and document an idempotency strategy, such as a unique event identifier or processed-event marker. A retried request must not award points twice.

## Expected behaviour
New activities update the backend score. Company list displays the latest score; company details explain the contribution from recorded activities. Sorting by intent score works through the company API.

## Acceptance checks
- [ ] Every activity type maps to the correct points.
- [ ] Total score never exceeds 100 or falls below 0.
- [ ] Low, Medium and High boundaries are correct.
- [ ] The example sequence produces 80 / High Intent.
- [ ] Duplicate event submission does not double-count.
- [ ] Score is calculated by backend logic, not exclusively in React.

## Next step
Use company industry, location, size and intent score to select campaign audiences in Step 11.
