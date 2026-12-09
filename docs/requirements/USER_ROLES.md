# MarketPulse — User Roles & Permission Matrix

## 1. Role Descriptions

1. **Admin**
   - Full platform access. Manages users, roles, and system settings; views all companies, leads, campaigns, and platform-wide analytics.
2. **Sales Manager**
   - Oversees the sales team. Views all companies, manages Sales Representative assignments for companies and leads, and monitors team conversion and sales analytics.
3. **Sales Representative**
   - Works directly on assigned accounts. Manages assigned companies, contacts, leads, interaction notes, and follow-up tasks; receives real-time intent and assignment notifications.
4. **Marketing Manager**
   - Drives account-based marketing. Views companies and intent scores, creates and manages campaigns, selects target accounts, and monitors marketing analytics.

---

## 2. Role-Permission Matrix

| Capability | Admin | Sales Manager | Sales Representative | Marketing Manager |
|---|---|---|---|---|
| **Manage users & roles** | Yes | No | No | No |
| **Manage system settings** | Yes | No | No | No |
| **View companies** | All | All | Assigned (default)* | All |
| **Create / update companies** | Yes | Yes | Assigned only | No (Read only) |
| **Archive / delete companies** | Yes | Yes | No | No |
| **Manage contacts** | All | All | Assigned companies | Read only |
| **Manage leads** | All | Team scope (All) | Assigned leads | Read campaign outcomes |
| **Assign leads / companies** | Yes | Yes | No | No |
| **View company activity timeline** | Yes | Yes | Assigned companies | Yes |
| **View intent scores & breakdowns** | Yes | Yes | Assigned companies | Yes |
| **Create / manage campaigns** | Yes | No | No | Yes |
| **Select campaign target accounts** | Yes | No | No | Yes |
| **Manage own tasks & profile** | Yes | Yes | Yes | Yes |
| **View analytics dashboard** | Platform-wide | Sales scope | Own scope | Marketing scope |

*\*Note: Exact Sales Representative visibility (assigned-only vs. all companies) is documented in `OPEN_QUESTIONS_AND_ASSUMPTIONS.md` and enforced on the backend.*
