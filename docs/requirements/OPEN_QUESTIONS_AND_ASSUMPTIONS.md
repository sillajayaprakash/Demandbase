# MarketPulse — Open Questions & Assumptions

## 1. Documented Assumptions (Pending Confirmation)

1. **Sales Representative Company Visibility:**
   - *Assumption:* Sales Representatives can view only companies assigned to them (`assignedTo === user._id`), while Admin, Sales Manager, and Marketing Manager can view all companies.
2. **Lead Assignment:**
   - *Assumption:* Each lead is assigned to a single Sales Representative at a time (`assignedTo`).
3. **Record Deletion vs. Archiving:**
   - *Assumption:* Companies and Campaigns use soft archiving (`status: 'Archived'`) rather than hard deletion to preserve historical analytics and activity timelines. Only Admins and Sales Managers can archive companies; only Admins and Marketing Managers can archive campaigns.
4. **Demo Website Visitor Identification:**
   - *Assumption:* The demonstration ERP website will include a simple simulated company selector (and enquiry form) so visitors can associate their session with a seeded target company without requiring IP-based enrichment.
5. **Authentication Token Storage:**
   - *Assumption:* JWTs will be issued on login and verified via `Authorization: Bearer <token>` headers (or HttpOnly cookies, to be finalized in Step 04/06).

## 2. Open Technical Decisions for Step 02–03

1. **Folder Naming (`frontend`/`backend` vs `client`/`server`):**
   - Empty `client/` and `server/` directories currently exist in the root, while the implementation guides reference `frontend/` and `backend/`. We will standardize on `frontend/` and `backend/` (or confirm your preference) before Step 02.
2. **Frontend Library Choices:**
   - **Styling:** Tailwind CSS vs. Bootstrap (recommend Tailwind CSS).
   - **HTTP Client:** Axios vs. Fetch API (recommend Axios).
   - **Charts:** Recharts vs. Chart.js (recommend Recharts).
