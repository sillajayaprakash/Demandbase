# Step 15 — Optional AI extensions

## What this step is
An optional extension stage. These features are not mandatory for the initial project submission.

## What it does
It adds AI-assisted analysis and content generation after the standard MarketPulse workflow is working reliably.

## Possible extensions from the brief

### AI-powered account summary
Generate a concise summary of a company's activities using an LLM. Example: summarize repeated pricing-page visits, brochure downloads and enquiries to explain why the account may have strong purchase intent.

### AI sales assistant
Allow a sales representative to ask questions such as “Which companies should I contact today?” The system should analyze company activity and suggest relevant accounts.

### Natural language search
Allow a user to enter a request such as “Show me jewellery companies in Mumbai with high buying intent.” Translate the request into validated search filters.

### Advanced intent scoring
Experiment with activity frequency, recency, company size, previous interactions and lead conversion history. Keep the original required scoring rules available as a baseline.

### AI campaign generator
Generate campaign descriptions and marketing content for a marketing manager.

## Implementation order
1. Choose one optional feature and define its user value.
2. Decide what data may be sent to an AI provider and remove unnecessary personal or sensitive data.
3. Keep provider credentials on the backend in environment variables.
4. Validate AI output before using it in application actions.
5. Make AI output advisory; do not silently change account records or send campaigns.
6. Add usage limits, error handling and tests.
7. Clearly label AI-generated content and let the user review it.

## Expected behaviour
AI features should fail gracefully if the provider is unavailable. They must not break core company, lead, scoring or campaign workflows. Natural-language search should translate to safe, allow-listed filters rather than arbitrary database queries.

## Acceptance checks
- [ ] Core application remains usable without AI configuration.
- [ ] Secrets stay on the backend.
- [ ] User data sent to an AI service is minimized.
- [ ] Generated content can be reviewed before use.
- [ ] AI failures and invalid outputs are handled safely.
- [ ] The original deterministic intent score remains testable.

## Completion
These are extensions, not blockers for the core project. Finish the required workflow and submission deliverables first.
