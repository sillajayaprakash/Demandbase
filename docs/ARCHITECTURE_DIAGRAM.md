# MarketPulse — High-Level Architecture Diagram

This diagram summarizes the platform described in the project documentation. The core application uses the MERN stack. AI capabilities are optional extensions.

## System architecture

```mermaid
flowchart TB
    USERS["Platform Users<br/>Admin · Sales Manager<br/>Sales Representative · Marketing Manager"]
    DEMO["Demonstration Business Website<br/>Home · Product · Pricing<br/>Brochure · Contact"]

    subgraph FRONTEND["Frontend — React.js"]
        APP["MarketPulse Web Application"]
        VIEWS["Dashboard · Companies · Contacts<br/>Leads · Campaigns · Tasks · Notifications"]
        APP --> VIEWS
    end

    subgraph BACKEND["Backend — Node.js + Express.js"]
        API["REST API"]
        AUTH["Authentication & Role Authorization<br/>JWT · bcrypt"]
        ACCOUNTS["Company, Contact & Lead Management"]
        TRACK["Website Activity Tracking"]
        SCORING["Buying Intent Scoring<br/>0–100 · Low / Medium / High"]
        CAMPAIGNS["Marketing Campaign Management"]
        ANALYTICS["Analytics & Reporting"]
        WORK["Tasks & Notification Services"]
        SOCKET["Socket.IO<br/>Real-time notifications"]

        API --> AUTH
        API --> ACCOUNTS
        API --> TRACK
        TRACK --> SCORING
        ACCOUNTS --> CAMPAIGNS
        SCORING --> CAMPAIGNS
        ACCOUNTS --> ANALYTICS
        SCORING --> ANALYTICS
        CAMPAIGNS --> ANALYTICS
        WORK --> SOCKET
    end

    subgraph DATA["Database — MongoDB"]
        DB[("Users · Companies · Contacts · Leads<br/>Activities · Campaigns · CampaignAccounts<br/>Tasks · Notifications")]
    end

    subgraph OPTIONAL["Optional AI Extensions"]
        AI["Account Summaries · Sales Assistant<br/>Natural-language Search · Campaign Generator"]
    end

    USERS --> APP
    APP <-->|"HTTPS / REST"| API
    DEMO -->|"Visitor events and enquiries"| TRACK
    ACCOUNTS <-->|"Read / write"| DB
    TRACK -->|"Persist events"| DB
    SCORING -->|"Update intent score"| DB
    CAMPAIGNS <-->|"Target accounts"| DB
    ANALYTICS <-->|"Aggregate records"| DB
    WORK <-->|"Persist tasks and notifications"| DB
    SOCKET -->|"Live updates"| APP
    DB -.->|"Data context"| AI
```

## End-to-end business flow

1. An administrator manages users and target companies.
2. Contacts and sales leads are associated with companies.
3. The demonstration website sends visitor activity and enquiry events to the backend.
4. The backend calculates and updates each company's buying-intent score.
5. Sales teams prioritize high-intent accounts; marketing managers create targeted campaigns.
6. Representatives manage follow-up tasks and receive notifications.
7. Managers review sales, lead, account, and campaign analytics.

## Technology overview

| Layer | Technologies |
| --- | --- |
| Frontend | React.js, React Router, Axios/Fetch, Recharts or Chart.js |
| Backend | Node.js, Express.js, REST APIs, Mongoose |
| Database | MongoDB |
| Security | JWT authentication, bcrypt password hashing, role-based access |
| Real-time | Socket.IO |
| Optional extensions | AI account summaries, sales assistant, natural-language search, campaign generation |

> This is a proposed high-level design derived from the project requirements, not a diagram of an already implemented application.
