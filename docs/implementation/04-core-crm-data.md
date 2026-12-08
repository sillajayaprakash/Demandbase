# Step 4 — Core CRM data: companies, contacts and leads

## Goal

Create the central B2B CRM records and connect them with clear ownership and relationships.

## Files to create

| File | What it does | What it should do |
|---|---|---|
| `server/src/models/Company.js` | Stores target/customer accounts | Store company name, domain, industry, size, location, status, owner and intent summary |
| `server/src/models/Contact.js` | Stores people at companies | Store name, email, title, phone, company reference and owner |
| `server/src/models/Lead.js` | Tracks potential sales opportunities | Store contact/company references, source, status, rating, owner and next action |
| `server/src/validators/company.validators.js` | Validates company payloads | Require company name and validate domain/fields |
| `server/src/validators/contact.validators.js` | Validates contact payloads | Validate names, email and company reference |
| `server/src/validators/lead.validators.js` | Validates lead payloads | Validate references, source, status and assignment |
| `server/src/services/company.service.js` | Implements account rules | Create, search, update, assign and retrieve companies |
| `server/src/services/contact.service.js` | Implements contact rules | Create and update contacts and ensure linked company exists |
| `server/src/services/lead.service.js` | Implements lead workflow | Create, assign, qualify, disqualify and update lead status |
| `server/src/controllers/company.controller.js` | Handles company requests | Parse requests and return service results |
| `server/src/controllers/contact.controller.js` | Handles contact requests | Apply authorization and return service results |
| `server/src/controllers/lead.controller.js` | Handles lead requests | Apply authorization and return service results |
| `server/src/routes/company.routes.js` | Company API routes | Support list, detail, create, update and assignment |
| `server/src/routes/contact.routes.js` | Contact API routes | Support list, detail, create and update |
| `server/src/routes/lead.routes.js` | Lead API routes | Support list, detail, create, update and assignment |

## Data relationships

- One Company can have many Contacts.
- One Company can have many Leads.
- A Contact belongs to a Company.
- A Lead can reference a Company and optionally a Contact.
- User ownership fields reference User documents.
- Use MongoDB ObjectId references and indexes for frequently filtered fields.

## Expected behaviour

- Users see only records permitted by their role and ownership/team scope.
- Search and list endpoints support pagination, sorting and filters.
- Invalid or missing company/contact references are rejected.
- Deleting a company must not silently orphan dependent records; define a safe archive/restrict policy.
- Updates record createdAt/updatedAt and relevant audit information.

## Completion checklist

- [ ] Models and indexes are defined.
- [ ] CRUD endpoints work for each entity.
- [ ] Relationships are validated.
- [ ] Ownership and role restrictions are tested.
- [ ] Pagination and filtering are tested.