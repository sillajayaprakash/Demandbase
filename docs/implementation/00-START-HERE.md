# MarketPulse implementation guide

This folder breaks the MarketPulse project into small, ordered implementation steps. Complete the steps in order because later modules depend on earlier ones.

## How to use these documents

For every step:
1. Read the objective and expected behaviour.
2. Create only the files listed for that step.
3. Implement the backend contract before connecting the UI where practical.
4. Test the step independently.
5. Commit the working step before moving on.

Each step explains **what it is**, **what it does**, **what it should do**, suggested files, implementation order, and acceptance checks.

## Step-by-step map

| Step | Document | Result |
|---|---|---|
| 01 | [Requirements, workflow and design](01-requirements-workflow-and-design.md) | Clear scope, user journeys, wireframes and data relationships |
| 02 | [Repository and MERN setup](02-repository-and-mern-setup.md) | Running React and Express applications |
| 03 | [Frontend foundation](03-frontend-foundation.md) | Navigation, layouts, reusable UI and route structure |
| 04 | [Backend foundation](04-backend-foundation.md) | Express app, configuration, middleware and error handling |
| 05 | [Database models](05-database-models.md) | MongoDB connection and nine Mongoose collections |
| 06 | [Authentication and roles](06-authentication-and-roles.md) | Secure login, JWT and role-based access |
| 07 | [Company management](07-company-management.md) | Account CRUD, search, filters and pagination |
| 08 | [Contacts and leads](08-contacts-and-leads.md) | People and sales opportunity management |
| 09 | [Website activity tracking](09-website-activity-tracking.md) | Demo-site events and company activity timeline |
| 10 | [Buying intent scoring](10-buying-intent-scoring.md) | Backend score calculation and intent categories |
| 11 | [Campaign management](11-campaign-management.md) | Audience selection and campaign-account links |
| 12 | [Tasks and notifications](12-tasks-and-notifications.md) | Follow-ups and in-app notifications |
| 13 | [Analytics dashboard](13-analytics-dashboard.md) | Real database-driven sales and marketing metrics |
| 14 | [Testing, deployment and handover](14-testing-deployment-and-handover.md) | Verified, documented and deployed application |
| 15 | [Optional AI extensions](15-optional-ai-extensions.md) | AI features after the core platform is stable |

## Important project rules

- Build an educational B2B sales and marketing intelligence platform inspired by Demandbase; do not attempt to reproduce the entire commercial product.
- Use the required MERN stack: MongoDB, Express.js, React.js and Node.js.
- Implement business rules on the backend, not only in React.
- Do not use hardcoded sample numbers for live dashboards.
- Validate input, protect private APIs, enforce roles, and keep secrets out of Git.
- The source brief allows simulated company identities for the demonstration website. Commercial-grade anonymous visitor identification is not required.
- The AI features in Step 15 are optional extensions, not prerequisites for the core project.

## Suggested development rhythm

At the end of each step, check the acceptance list, run relevant tests, review the diff, and commit. If a check fails, fix it before starting the next step.

The detailed architecture and implementation documents elsewhere in `docs/` remain useful reference material. These step files are the practical build sequence.
