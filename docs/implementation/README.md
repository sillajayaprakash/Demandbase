# MarketPulse — Step-by-Step File Implementation Guide

This folder breaks the project into implementation steps. Each step lists the files to create, what each file is responsible for, and the behaviour it must provide.

> These are implementation specifications, not completed application source files. Create the code files in the listed order and check each step before moving on.

## Recommended repository layout

```text
MarketPulse/
├── client/                         # React frontend
│   ├── public/
│   └── src/
│       ├── api/
│       ├── assets/
│       ├── components/
│       ├── context/
│       ├── hooks/
│       ├── layouts/
│       ├── pages/
│       ├── routes/
│       ├── utils/
│       ├── App.jsx
│       └── main.jsx
├── server/                         # Node + Express backend
│   └── src/
│       ├── config/
│       ├── controllers/
│       ├── middleware/
│       ├── models/
│       ├── routes/
│       ├── services/
│       ├── sockets/
│       ├── utils/
│       ├── validators/
│       ├── app.js
│       └── server.js
├── demo-website/                   # Website used to generate visitor activity
├── docs/
└── README.md
```

## Implementation sequence

| Step | Guide | Outcome |
|---|---|---|
| 1 | [Project setup](01-project-setup.md) | Running client, server and database connection |
| 2 | [Backend foundation](02-backend-foundation.md) | Express structure, configuration and common middleware |
| 3 | [Authentication and roles](03-authentication-and-roles.md) | Secure login, JWT and role-based access |
| 4 | [Core CRM data](04-core-crm-data.md) | Users, companies, contacts and leads |
| 5 | [Website tracking and intent](05-website-tracking-and-intent.md) | Visitor events and buying-intent scores |
| 6 | [Campaigns](06-campaigns.md) | Campaigns, target accounts and attribution |
| 7 | [Tasks and notifications](07-tasks-and-notifications.md) | Follow-up workflow and real-time alerts |
| 8 | [Analytics](08-analytics.md) | Manager dashboards and reporting APIs |
| 9 | [React frontend](09-react-frontend.md) | Screens, routing, API integration and role-aware UI |
| 10 | [Testing and deployment](10-testing-and-deployment.md) | Automated checks, production configuration and release |

## Rules for every code file

1. Keep one clear responsibility per file.
2. Validate incoming request data before business logic runs.
3. Put business rules in services, not in route definitions.
4. Keep secrets in environment variables; never commit real credentials.
5. Enforce permissions on the backend, not only by hiding frontend buttons.
6. Use consistent API responses and useful error messages.
7. Add tests for important success cases, failure cases and permission boundaries.
8. Update this guide when the implementation differs from the proposed design.

## Definition of a completed step

A step is complete only when its files exist, the described behaviour works, relevant tests pass, and the next step can use its output.