# MarketPulse — Entity Relationship Diagram (ERD)

This ERD covers all nine core MongoDB collections required for MarketPulse.

```mermaid
erDiagram
    USERS {
        ObjectId _id PK
        string name
        string email UK
        string passwordHash
        string role
        boolean active
        date createdAt
        date updatedAt
    }

    COMPANIES {
        ObjectId _id PK
        string name
        string website
        string industry
        string location
        number employeeCount
        number annualRevenue
        string companySize
        string status
        number intentScore
        string intentCategory
        ObjectId assignedTo FK
        date createdAt
        date updatedAt
    }

    CONTACTS {
        ObjectId _id PK
        string firstName
        string lastName
        string email
        string phone
        string designation
        ObjectId companyId FK
        date createdAt
        date updatedAt
    }

    LEADS {
        ObjectId _id PK
        string title
        ObjectId companyId FK
        ObjectId contactId FK
        ObjectId assignedTo FK
        string status
        number value
        string notes
        date followUpAt
        date createdAt
        date updatedAt
    }

    ACTIVITIES {
        ObjectId _id PK
        ObjectId companyId FK
        string visitorId
        string sessionId
        string eventType
        string page
        string idempotencyKey UK
        object metadata
        date occurredAt
    }

    CAMPAIGNS {
        ObjectId _id PK
        string name
        string description
        object targetCriteria
        date startDate
        date endDate
        string status
        ObjectId createdBy FK
        date createdAt
        date updatedAt
    }

    CAMPAIGN_ACCOUNTS {
        ObjectId _id PK
        ObjectId campaignId FK
        ObjectId companyId FK
        string selectionSource
        date createdAt
    }

    TASKS {
        ObjectId _id PK
        string title
        string description
        ObjectId assignedTo FK
        ObjectId companyId FK
        ObjectId leadId FK
        date dueDate
        string status
        date createdAt
        date updatedAt
    }

    NOTIFICATIONS {
        ObjectId _id PK
        ObjectId recipientId FK
        string type
        string title
        string message
        string relatedEntityType
        ObjectId relatedEntityId
        date readAt
        date createdAt
    }

    USERS ||--o{ COMPANIES : "assigned_to"
    USERS ||--o{ LEADS : "assigned_to"
    USERS ||--o{ TASKS : "assigned_to"
    USERS ||--o{ CAMPAIGNS : "creates"
    USERS ||--o{ NOTIFICATIONS : "receives"
    COMPANIES ||--o{ CONTACTS : "has"
    COMPANIES ||--o{ LEADS : "has"
    COMPANIES ||--o{ ACTIVITIES : "generates"
    COMPANIES ||--o{ CAMPAIGN_ACCOUNTS : "targeted_in"
    CAMPAIGNS ||--o{ CAMPAIGN_ACCOUNTS : "includes"
    CONTACTS ||--o{ LEADS : "associated_with"
    LEADS ||--o{ TASKS : "follow_up"
    COMPANIES ||--o{ TASKS : "related_to"
```

## Key Relationship & Index Notes
- **Unique Indexes:** `Users.email`, `Activities.idempotencyKey` (sparse/unique when supplied), and compound `(CampaignAccounts.campaignId, CampaignAccounts.companyId)`.
- **Query Indexes:** `Companies(industry, location, companySize, status, intentScore)`, `Activities(companyId, occurredAt)`, `Leads(companyId, assignedTo, status)`, `Tasks(assignedTo, status, dueDate)`, `Notifications(recipientId, createdAt)`.
