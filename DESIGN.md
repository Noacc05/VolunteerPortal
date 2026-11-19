# United Way Volunteer Portal — Software Design Document (SDD)

**Course:** CIS*3750 — Software Systems Analysis and Design  
**Team:** Team 21  
**Project:** United Way Volunteer Portal  
**Document Version:** 1.0.0  
**Date:** November 2026  
**Status:** Approved / Active Baseline  

---

## Table of Contents

1. [Executive Summary & System Overview](#1-executive-summary--system-overview)
2. [System Architecture](#2-system-architecture)
   - 2.1 [Architectural Pattern & Overview](#21-architectural-pattern--overview)
   - 2.2 [System Context Diagram](#22-system-context-diagram)
   - 2.3 [Module Deconstruction](#23-module-deconstruction)
3. [Data Design & Persistence](#3-data-design--persistence)
   - 3.1 [Database Engine & Configuration](#31-database-engine--configuration)
   - 3.2 [Entity-Relationship Diagram (ERD)](#32-entity-relationship-diagram-erd)
   - 3.3 [Database Schema Specifications](#33-database-schema-specifications)
   - 3.4 [JSON Semi-Structured Attributes](#34-json-semi-structured-attributes)
4. [Backend API Specifications](#4-backend-api-specifications)
   - 4.1 [Authentication & Session Endpoints](#41-authentication--session-endpoints)
   - 4.2 [Opportunity Management Endpoints](#42-opportunity-management-endpoints)
   - 4.3 [Application & Bookmark Endpoints](#43-application--bookmark-endpoints)
   - 4.4 [Administration Endpoints](#44-administration-endpoints)
5. [Frontend Architecture & Component Design](#5-frontend-architecture--component-design)
   - 5.1 [Reactive State-Driven Model](#51-reactive-state-driven-model)
   - 5.2 [State Store (`state.js`)](#52-state-store-statejs)
   - 5.3 [Client-Side Routing & View Resolution](#53-client-side-routing--view-resolution)
   - 5.4 [Component Hierarchy](#54-component-hierarchy)
   - 5.5 [Page View Specifications](#55-page-view-specifications)
   - 5.6 [Administration, Profiles & Application Review](#56-administration-profiles--application-review)
6. [Key User Workflows & Sequence Diagrams](#6-key-user-workflows--sequence-diagrams)
   - 6.1 [Authentication & Session Restoration Flow](#61-authentication--session-restoration-flow)
   - 6.2 [Opportunity Discovery & Application Flow](#62-opportunity-discovery--application-flow)
   - 6.3 [Organization Opportunity Posting Flow](#63-organization-opportunity-posting-flow)
   - 6.4 [Volunteer Application Review Flow](#64-volunteer-application-review-flow)
   - 6.5 [Administrator Management Flow](#65-administrator-management-flow)
7. [Security, Privacy & Non-Functional Requirements](#7-security-privacy--non-functional-requirements)
   - 7.1 [Authentication & Session Security](#71-authentication--session-security)
   - 7.2 [Input Sanitization & XSS Defense](#72-input-sanitization--xss-defense)
   - 7.3 [Accessibility & Usability](#73-accessibility--usability)
   - 7.4 [Performance & Concurrency](#74-performance--concurrency)
8. [File Structure & Build Pipeline](#8-file-structure--build-pipeline)
9. [Future Roadmap & Architectural Enhancements](#9-future-roadmap--architectural-enhancements)

---

## 1. Executive Summary & System Overview

The **United Way Volunteer Portal** is a web-based community platform engineered to connect volunteers across Guelph, Wellington County, and Dufferin County with local non-profit and community organizations supported by United Way.

### 1.1 Problem Statement
Community organizations often struggle with recruiting, scheduling, and onboarding volunteers efficiently, while prospective volunteers encounter fragmented listings, unclear physical/accessibility requirements, and cumbersome application procedures.

### 1.2 System Purpose
The portal streamlines the volunteer lifecycle by providing:
- **For Volunteers:** An intuitive discovery engine with multi-faceted filtering (location, schedule, accessibility, age minimums, cause tags), rapid 1-click bookmarks, and profile-integrated applications.
- **For Community Organizations:** A dedicated self-service management dashboard to draft, publish, update, and monitor volunteer listings, track requirements, and communicate organizational mission.
- **For United Way Administrators:** A cohesive regional data framework to monitor community volunteerism trends and promote local initiatives.
- **For United Way Administrators:** A protected dashboard to search and manage volunteer accounts, organization accounts, and opportunity listings.

---

## 2. System Architecture

### 2.1 Architectural Pattern & Overview
The system follows a decoupled **Single-Page Application (SPA) + Lightweight RESTful API Server** architecture:
- **Client Tier:** Pure, frameworkless Vanilla JavaScript (ES modules) structured with component factories and centralized reactive state, bundled and served via Vite.
- **Application Tier:** Node.js / Express server exposing RESTful JSON endpoints with session-based authentication and secure cookie management.
- **Persistence Tier:** Embedded SQLite database running in Write-Ahead Logging (WAL) mode via `better-sqlite3`, providing zero-configuration, synchronous, high-throughput queries without the overhead of external database server processes.

```mermaid
graph TD
    subgraph Browser ["Client Tier (Browser / SPA)"]
        UI["DOM / UI Shell (index.html)"]
        Store["Reactive State Store (state.js)"]
        Router["Page Switcher & Event Router (app.js)"]
        APIClient["API Wrapper (api.js)"]
        UI --> Router
        Router --> Store
        Router --> APIClient
    end

    subgraph DevProxy ["Vite Dev Server (Port 5173)"]
        Vite["Vite HTTP Server & Reverse Proxy (/api/*)"]
    end

    subgraph ServerTier ["Server Tier (Node.js / Express - Port 3001)"]
        Express["Express App (server/index.js)"]
        AuthMid["Auth Middleware (auth.js)"]
        AuthRoutes["Auth Controller (/api/auth)"]
        OppRoutes["Opportunities Controller (/api/opportunities)"]
        AdminRoutes["Admin Controller (/api/admin)"]
        ApplicationRoutes["Application Controller (/api/applications)"]
        UserModel["User Model (User.js)"]
        OppModel["Opportunity Model (Opportunity.js)"]
        ApplicationModel["Application Model (Application.js)"]

        Express --> AuthMid
        AuthMid --> AuthRoutes
        AuthMid --> OppRoutes
        AuthMid --> AdminRoutes
        AuthMid --> ApplicationRoutes
        AuthRoutes --> UserModel
        OppRoutes --> OppModel
        OppRoutes --> ApplicationModel
        AdminRoutes --> UserModel
        AdminRoutes --> OppModel
        ApplicationRoutes --> ApplicationModel
    end

    subgraph DataTier ["Data Tier"]
        DB["SQLite Database (data/app.db)"]
        UserModel --> DB
        OppModel --> DB
        ApplicationModel --> DB
    end

    APIClient -->|HTTP / JSON| Vite
    Vite -->|Proxy /api/*| Express
```

### 2.2 System Context Diagram

```mermaid
flowchart LR
    Volunteer["Volunteer User"] -->|Browses, Applies, Saves| Portal["United Way Portal (SPA)"]
    Org["Community Partner Org"] -->|Creates Events, Manages Profile| Portal
    Portal -->|REST API over HTTP| Backend["Express API Backend"]
    Backend -->|better-sqlite3| SQLite[(SQLite Database)]
```

### 2.3 Module Deconstruction
- **`server/index.js`**: Application server initialization, session middleware configuration, API route mounting, port binding.
- **`server/db.js`**: SQLite connection lifecycle, schema initialization, automated column migrations, and pragmas (`WAL`, `foreign_keys`).
- **`server/models/`**: Data access layer implementing `User`, `Opportunity`, and `Application` finders, mutations, password hashing, application storage, and status updates.
- **`server/routes/`**: Route handlers parsing HTTP request payloads, enforcing access policies, and serializing JSON responses, including admin management and application review.
- **`src/app.js` & `src/pages/app.js`**: Top-level application bootstrap, global event listeners (event delegation), initial state hydration, and view rendering.
- **`src/state.js`**: Single source of truth (SSOT) client-side state machine with mutation callbacks and derived data selectors.
- **`src/api.js`**: Client-side HTTP abstraction using native `fetch` with session credentials.

---

## 3. Data Design & Persistence

### 3.1 Database Engine & Configuration
The portal uses **SQLite 3** via the `better-sqlite3` native driver:
- **Storage Location:** `data/app.db` (auto-created on server boot).
- **Journal Mode:** `WAL` (Write-Ahead Logging) to allow concurrent reads alongside writes without locking contention.
- **Foreign Key Constraints:** Explicitly enabled via `PRAGMA foreign_keys = ON;`.

### 3.2 Entity-Relationship Diagram (ERD)

```mermaid
erDiagram
    USERS ||--o{ OPPORTUNITIES : "creates / owns"
    USERS {
        INTEGER id PK "Auto Increment"
        TEXT email UK "Unique email address"
        TEXT password_hash "Bcrypt salted hash"
        TEXT role "volunteer | organization | admin"
        TEXT profile "JSON string of role-specific metadata"
        TEXT saved "JSON array of saved opportunity IDs"
        TEXT applied "JSON array of applied opportunity IDs"
        TEXT created_at "ISO-8601 creation timestamp"
    }

    OPPORTUNITIES {
        INTEGER id PK "Auto Increment"
        TEXT title "Title of opportunity"
        TEXT organization "Organization display name"
        TEXT location "Physical location or Remote"
        TEXT schedule "Readable schedule / date summary"
        TEXT date "ISO-8601 date string (YYYY-MM-DD)"
        TEXT start_time "Start time (HH:MM)"
        TEXT end_time "End time (HH:MM)"
        INTEGER is_repeating "0 for one-time, 1 for repeating"
        TEXT repeat_frequency "Weekly, Bi-weekly, Monthly, etc."
        TEXT age "Age constraint, e.g. 18+, All ages"
        TEXT accessibility "Accessibility considerations"
        TEXT description "Full descriptive copy"
        TEXT requirements "Volunteer qualifications/requirements"
        TEXT tag "Primary classification tag"
        TEXT tags "JSON array of tag strings"
        INTEGER created_by FK "References USERS(id)"
        TEXT created_at "ISO-8601 creation timestamp"
    }
    USERS ||--o{ APPLICATIONS : submits
    OPPORTUNITIES ||--o{ APPLICATIONS : receives
    APPLICATIONS {
        INTEGER id PK "Auto Increment"
        INTEGER volunteer_id FK "Applicant account"
        INTEGER opportunity_id FK "Applied-to opportunity"
        TEXT application_data "JSON submitted answers"
        TEXT status "submitted | approved | denied"
        TEXT created_at "Submission timestamp"
        TEXT updated_at "Last answer or status update"
    }
```

### 3.3 Database Schema Specifications

#### Table: `users`
| Column | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `INTEGER` | `PRIMARY KEY AUTOINCREMENT` | Unique user identifier |
| `email` | `TEXT` | `UNIQUE NOT NULL` | Login email address |
| `password_hash` | `TEXT` | `NOT NULL` | 10-round bcrypt salted password hash |
| `role` | `TEXT` | `NOT NULL CHECK(role IN ('volunteer', 'organization', 'admin'))` | Security role determining UI views & API privileges |
| `profile` | `TEXT` | `NOT NULL DEFAULT '{}'` | Serialized JSON blob storing extended profile fields |
| `saved` | `TEXT` | `NOT NULL DEFAULT '[]'` | Serialized JSON array of saved opportunity IDs: `[1, 5, 12]` |
| `applied` | `TEXT` | `NOT NULL DEFAULT '[]'` | Serialized JSON array of applied opportunity IDs: `[2, 5]` |
| `created_at` | `TEXT` | `DEFAULT (datetime('now'))` | Account registration timestamp |

#### Table: `opportunities`
| Column | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `INTEGER` | `PRIMARY KEY AUTOINCREMENT` | Unique opportunity identifier |
| `title` | `TEXT` | `NOT NULL` | Role / event title |
| `organization` | `TEXT` | `NOT NULL` | Sponsoring organization name |
| `location` | `TEXT` | `DEFAULT ''` | Physical address or remote setting |
| `schedule` | `TEXT` | `DEFAULT ''` | Human-friendly time string (e.g. `Every Saturday 9am-1pm`) |
| `date` | `TEXT` | `DEFAULT ''` | ISO date `YYYY-MM-DD` |
| `start_time` | `TEXT` | `DEFAULT ''` | Start time `HH:MM` |
| `end_time` | `TEXT` | `DEFAULT ''` | End time `HH:MM` |
| `is_repeating` | `INTEGER` | `DEFAULT 0` | Boolean indicator for recurring events (0 = false, 1 = true) |
| `repeat_frequency`| `TEXT` | `DEFAULT NULL` | Cadence (`Weekly`, `Bi-weekly`, `Monthly`) |
| `age` | `TEXT` | `DEFAULT ''` | Age bracket requirement (e.g. `All ages`, `14+`, `18+`) |
| `accessibility` | `TEXT` | `DEFAULT ''` | Physical / sensory accommodations |
| `description` | `TEXT` | `DEFAULT ''` | Narrative description of responsibilities and mission |
| `requirements` | `TEXT` | `DEFAULT ''` | Screening, background check, or certification criteria |
| `tag` | `TEXT` | `DEFAULT ''` | Legacy / primary tag |
| `tags` | `TEXT` | `NOT NULL DEFAULT '[]'` | Serialized JSON string array of categories |
| `created_by` | `INTEGER` | `FOREIGN KEY REFERENCES users(id) ON DELETE SET NULL` | ID of creator user |
| `created_at` | `TEXT` | `DEFAULT (datetime('now'))` | Publication timestamp |

#### Table: `applications`
| Column | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `INTEGER` | `PRIMARY KEY AUTOINCREMENT` | Unique application identifier |
| `volunteer_id` | `INTEGER` | `NOT NULL`, FK to `users(id)` with cascade delete | Volunteer who submitted the application |
| `opportunity_id` | `INTEGER` | `NOT NULL`, FK to `opportunities(id)` with cascade delete | Opportunity being applied to |
| `application_data` | `TEXT` | `NOT NULL DEFAULT '{}'` | JSON with applicant name, contact details, interest, experience, and availability |
| `status` | `TEXT` | `NOT NULL DEFAULT 'submitted'`, check submitted/approved/denied | Organization decision displayed to the volunteer |
| `created_at` | `TEXT` | `DEFAULT (datetime('now'))` | Submission timestamp |
| `updated_at` | `TEXT` | `DEFAULT (datetime('now'))` | Most recent answer or status update |

Each volunteer can have one application per opportunity (`UNIQUE(volunteer_id, opportunity_id)`). Resubmitting updates the saved answers and resets status to `submitted`. A startup migration imports existing `users.applied` IDs into this table with profile-derived answers.

### 3.4 JSON Semi-Structured Attributes
To support rapid prototyping without schema migration overhead, polymorphic profile data is stored as JSON text:
- **Volunteer Profile Shape:**
  ```json
  {
    "firstName": "Jane",
    "lastName": "Doe",
    "location": "Guelph, ON",
    "phone": "519-555-0199",
    "aboutMe": "Passionate about local food security and community gardening."
  }
  ```
- **Organization Profile Shape:**
  ```json
  {
    "orgName": "Guelph Food Bank",
    "contactFirst": "Alex",
    "contactLast": "Smith",
    "location": "Downtown Guelph",
    "mission": "Supporting families facing emergency food insecurity.",
    "requirements": "Police background check required for front-line roles."
  }
  ```

---

## 4. Backend API Specifications

All endpoints communicate using standard JSON payloads over HTTP with session cookies enabled (`credentials: 'same-origin'`).

### 4.1 Authentication & Session Endpoints

| Method | Endpoint | Auth Required | Description | Status Codes |
| :--- | :--- | :---: | :--- | :--- |
| `POST` | `/api/auth/signup` | No | Creates volunteer or organization account after password confirmation, stores password hash, starts session; admin role is not public signup | `201 Created`<br>`400 Bad Request`<br>`409 Conflict` |
| `POST` | `/api/auth/login` | No | Verifies email/password with bcrypt, binds `userId` to session | `200 OK`<br>`400 Bad Request`<br>`401 Unauthorized` |
| `POST` | `/api/auth/logout` | No | Destroys session and purges `connect.sid` cookie | `200 OK`<br>`500 Error` |
| `GET` | `/api/auth/me` | Yes | Retrieves authenticated user record (excluding password hash) | `200 OK`<br>`401 Unauthorized`<br>`404 Not Found` |
| `PUT` | `/api/auth/me` | Yes | Updates profile fields and optionally changes the password using a matching confirmation | `200 OK`<br>`400 Bad Request`<br>`401 Unauthorized`<br>`500 Error` |

#### Sample Response: `GET /api/auth/me`
```json
{
  "id": 4,
  "email": "volunteer@example.com",
  "role": "volunteer",
  "profile": {
    "firstName": "Jane",
    "lastName": "Doe",
    "location": "Guelph, ON",
    "phone": "519-555-0199",
    "aboutMe": "Eager community volunteer."
  },
  "saved": [1, 3],
  "applied": [1],
  "createdAt": "2026-11-19 15:30:00"
}
```

### 4.2 Opportunity Management Endpoints

| Method | Endpoint | Auth Required | Description | Status Codes |
| :--- | :--- | :---: | :--- | :--- |
| `GET` | `/api/opportunities` | No | Lists all opportunities (supports `?mine=true` filter for creator) | `200 OK`<br>`500 Error` |
| `GET` | `/api/opportunities/:id` | No | Fetches complete detail for a single opportunity | `200 OK`<br>`404 Not Found` |
| `POST` | `/api/opportunities` | Yes | Creates and publishes a new volunteer opportunity | `201 Created`<br>`400 Bad Request`<br>`401 Unauthorized` |
| `PUT` | `/api/opportunities/:id` | Yes | Updates fields of an existing opportunity | `200 OK`<br>`404 Not Found`<br>`401 Unauthorized` |
| `DELETE` | `/api/opportunities/:id`| Yes | Deletes opportunity from database | `200 OK`<br>`404 Not Found`<br>`401 Unauthorized` |

### 4.3 Application & Bookmark Endpoints

| Method | Endpoint | Auth Required | Description | Status Codes |
| :--- | :--- | :---: | :--- | :--- |
| `POST` | `/api/opportunities/:id/save` | Yes | Toggles opportunity ID in user's `saved` list | `200 OK`<br>`401 Unauthorized` |
| `POST` | `/api/opportunities/:id/apply` | Volunteer | Saves submitted answers in `applications` and synchronizes the user's `applied` array | `200 OK`<br>`401 Unauthorized`<br>`403 Forbidden`<br>`404 Not Found` |
| `DELETE` | `/api/opportunities/:id/apply` | Yes | Removes opportunity ID from user's `applied` list | `200 OK`<br>`401 Unauthorized` |

### 4.4 Administration Endpoints

Admin account and opportunity listing endpoints require a signed-in user with the `admin` role. Signup only permits volunteer or organization roles; admins are provisioned through trusted database access. Organizations can read applications only for their own postings.

| Method | Endpoint | Auth Required | Description | Status Codes |
| :--- | :--- | :---: | :--- | :--- |
| `GET` | `/api/admin/users` | Admin | Lists volunteer and organization accounts | `200 OK`<br>`401 Unauthorized`<br>`403 Forbidden` |
| `PUT` | `/api/admin/users/:id` | Admin | Updates account email and profile fields; can promote a volunteer to admin | `200 OK`<br>`400 Bad Request`<br>`403 Forbidden`<br>`404 Not Found` |
| `DELETE` | `/api/admin/users/:id` | Admin | Deletes a volunteer or organization account | `200 OK`<br>`403 Forbidden`<br>`404 Not Found` |
| `GET` | `/api/admin/opportunities` | Admin | Lists all opportunities for the admin dashboard | `200 OK`<br>`401 Unauthorized`<br>`403 Forbidden` |
| `GET` | `/api/opportunities/:id/applications` | Owner organization or Admin | Lists applicants, saved answers, and status for a posting | `200 OK`<br>`401 Unauthorized`<br>`403 Forbidden`<br>`404 Not Found` |
| `GET` | `/api/applications/mine` | Volunteer | Lists the volunteer's submitted answers and review statuses | `200 OK`<br>`401 Unauthorized`<br>`403 Forbidden` |
| `PUT` | `/api/applications/:id/status` | Owner organization or Admin | Sets a submission status to `approved` or `denied` | `200 OK`<br>`400 Bad Request`<br>`403 Forbidden`<br>`404 Not Found` |

The admin dashboard filters loaded accounts and opportunities by a live text query. Account search matches role, email, and profile text; opportunity search matches title, organization, location, and description.

---

## 5. Frontend Architecture & Component Design

### 5.1 Reactive State-Driven Model
The frontend operates on a **unidirectional reactive rendering cycle**:
1. Global application state is held in the `state` object (`src/state.js`).
2. Any user interaction triggers a state modification or an API call.
3. The mutation triggers `render()` via a registered callback.
4. The entire DOM tree is recalculated and efficiently re-injected into `<div id="app"></div>`.
5. Event listeners remain preserved at the document root through the **Event Delegation** pattern.

```mermaid
flowchart TD
    UserAction["User Interaction (Click / Input)"] --> EventHandler["Global Event Delegate (app.js)"]
    EventHandler --> ActionOrAPI["API Call / State Mutator"]
    ActionOrAPI --> StateUpdate["State Mutation (state.js)"]
    StateUpdate --> Render["render() Execution"]
    Render --> PageGenerator["Page Template Function"]
    PageGenerator --> DOMUpdate["DOM Refresh (#app innerHTML)"]
```

### 5.2 State Store (`state.js`)
Key state properties:
- `page`: Active page key (`opportunities`, `detail`, `login`, `role`, `signup-volunteer`, `signup-organization`, `application`, `applications`, `profile`, `organization`, `event`, etc.).
- `role`: Current user role (`volunteer`, `organization`, or `admin`).
- `signedIn`: Boolean session status.
- `user`: Deserialized user object fetched from `/api/auth/me`.
- `opportunities`: In-memory array of loaded opportunity objects.
- `saved`: Integer array of opportunity IDs bookmarked by the user.
- `applied`: Integer array of opportunity IDs applied for by the user.
- `userApplications`: Current volunteer's submitted records and review statuses.
- `eventApplicants`: Organization's application records indexed by opportunity ID.
- `adminUsers`, `adminOpportunities`: Admin dashboard records, filtered by `adminUserQuery` and `adminOpportunityQuery`.
- `reviewApplicationId`: Application currently open in the organization dashboard.
- `selectedId`: ID of the currently selected opportunity for detail / edit views.
- `selectedTags`, `locationFilter`, `age`, `access`, `searchQuery`: Active filter criteria.
- `eventDraft`: Transient draft object for opportunity creation and editing in `EventPage`.

### 5.3 Client-Side Routing & View Resolution
Routing is implemented via internal state dispatch without page reloads:
- `go(nextPage)` updates `state.page`, resets mobile menus, initializes drafts if entering the event editor, triggers `render()`, and scrolls smoothly to top.
- Navigation links and action triggers use declarative HTML attributes:
  - `data-go="page-name"`: Route transition.
  - `data-view-id="123"`: Select opportunity and navigate to `detail`.
  - `data-save-id="123"`: Quick-save toggle from list card.
  - `data-edit-event="123"`: Populate draft and navigate to `event`.
  - `data-view-applicant="123"`: Open an application's submitted answers.
  - `data-review-status="approved|denied"`: Save an organization's decision.

### 5.4 Component Hierarchy

```
App Shell (index.html)
├── Header Component
│   ├── Brand / Logo ("United Way Volunteer Portal")
│   ├── Navigation Bar (Opportunities, Organizations, About, Contact)
│   └── Role / Account Menu (Avatar initials, Profile, Dashboard, Sign Out)
├── Toast Component (Self-dismissing notification banner)
├── LogoutModal Component (Confirmation dialog)
├── [Active Page View]
│   ├── OpportunitiesPage
│   │   ├── Search & Filter Bar
│   │   ├── Filters Sidebar (Location, Age, Accessibility, Category Tags)
│   │   └── OpportunityCard List (Cards with save toggles & tags)
│   ├── DetailPage
│   │   ├── Opportunity Metadata (Schedule, Location, Repeating Badges)
│   │   ├── Role Requirements & Descriptions
│   │   └── Action Sidebar (Apply Now, Save for Later)
│   ├── ApplicationPage (Multi-field application form with profile autofill)
│   ├── ApplicationsPage (Volunteer submitted applications dashboard)
│   ├── OrganizationPage (Organization listings management table)
│   │   └── Application review panel (submitted answers, approve / deny actions)
│   ├── AdminPage (searchable volunteer / organization accounts and opportunities)
│   ├── EventPage (Create / Edit opportunity form with repeating schedule rules)
│   ├── ProfilePage (Volunteer / Organization profile management)
│   └── Auth Pages (RolePage, LoginPage, SignupVolunteerPage, SignupOrganizationPage)
└── Footer Component
```

### 5.5 Page View Specifications

#### `OpportunitiesPage`
- **Purpose:** Primary discovery engine.
- **Capabilities:**
  - Real-time search query matching across title, organization, tags, and description.
  - Sidebar filters for minimum age, accessibility accommodations, geographic location, and tag chips.
  - View tabs (`All`, `Saved`, `Applied`) with active record counts.

#### `DetailPage`
- **Purpose:** Deep dive into opportunity specifics.
- **Capabilities:**
  - Detailed metadata breakdown (age limits, accessibility considerations, repeating frequency).
  - Role-aware call to action: disables apply button for organization accounts, prompts login for guest users, allows immediate application for volunteers.

#### `ApplicationPage`
- **Purpose:** Volunteer application submission.
- **Capabilities:**
  - Automated autofill from the logged-in volunteer's profile (name, email, phone, location, experience).
  - Custom motivation and availability fields.
  - Saves applicant contact details, interest, experience, and availability into the application record.
  - Reopens saved answers for editing or withdraws (deletes) an application.

#### `OrganizationPage`
- **Purpose:** Management hub for community partners.
- **Capabilities:**
  - Displays published listings and a scrollable applicant table for each posting.
  - Opens a volunteer's submitted answers and allows the organization to approve or deny the application.
  - Direct actions to edit or delete postings.

#### `EventPage`
- **Purpose:** Opportunity publishing and editing interface.
- **Capabilities:**
  - Full scheduling controls: date pickers, start/end time selectors, recurrence flags, and frequency presets.
  - Category tagging engine: preset selection plus custom tag creation.
  - Bi-directional sync between DOM form elements and `state.eventDraft`.

### 5.6 Administration, Profiles & Application Review

- **AdminPage:** Searches accounts by role, name/profile text, email, and location; searches opportunities by title, organization, location, and description. Results show matching counts and support inline account editing, account deletion, and opportunity editing/deletion.
- **ProfilePage and signup pages:** Volunteer profile photos and organization logos are image files stored as base64 data URLs in the profile JSON. Signup requires password confirmation. Profile editing supports an optional new password with confirmation.
- **ApplicationsPage:** Shows each applied opportunity with its current `Submitted`, `Approved`, or `Denied` status.
- **OrganizationPage:** Loads applicants for each owned posting, displays a bounded scrollable table, and opens a review panel with submitted answers and approve/deny actions.
- **Preview controls:** Profile and organization dashboard preview-role controls are removed. Navigation and privileges use the authenticated account role.

---

## 6. Key User Workflows & Sequence Diagrams

### 6.1 Authentication & Session Restoration Flow

```mermaid
sequenceDiagram
    autonumber
    actor User as Client Browser
    participant App as Frontend (app.js / state.js)
    participant API as Backend (/api/auth)
    participant DB as SQLite (app.db)

    Note over User, App: Page Load / Bootstrap
    App->>API: GET /api/auth/me (with session cookie)
    alt Session Exists
        API->>DB: SELECT * FROM users WHERE id = session.userId
        DB-->>API: User Row
        API-->>App: 200 OK { user object, saved, applied }
        App->>App: setUser(apiUser) & syncEvents()
    else No Active Session
        API-->>App: 401 Unauthorized
        App->>App: clearUser() (guest state)
    end
    App->>API: GET /api/opportunities
    API->>DB: SELECT * FROM opportunities ORDER BY id DESC
    DB-->>API: Opportunity Rows
    API-->>App: 200 OK [ opportunities array ]
    App->>App: setOpportunities() & render()
```

### 6.2 Opportunity Discovery & Application Flow

```mermaid
sequenceDiagram
    autonumber
    actor Vol as Volunteer
    participant Client as Frontend SPA
    participant Server as Express Server
    participant DB as SQLite DB

    Vol->>Client: Clicks "Apply now" on Detail Page
    Client->>Client: go("application")
    Client-->>Vol: Renders ApplicationPage with autofilled profile data
    Vol->>Client: Fills interest/availability & clicks "Send application"
    Client->>Server: POST /api/opportunities/:id/apply
    Server->>DB: UPDATE users SET applied = ? WHERE id = ?
    DB-->>Server: OK
    Server-->>Client: 200 OK { applied: [opId, ...] }
    Client->>Client: Updates state.applied, shows Toast notification
    Client->>Client: go("applications")
    Client-->>Vol: Displays My Applications dashboard
```

### 6.3 Organization Opportunity Posting Flow

```mermaid
sequenceDiagram
    autonumber
    actor Org as Organization User
    participant Client as Frontend SPA
    participant Server as Express Server
    participant DB as SQLite DB

    Org->>Client: Clicks "Create opportunity"
    Client->>Client: initEventDraft() & go("event")
    Org->>Client: Inputs title, location, schedule, accessibility & tags
    Org->>Client: Clicks "Publish opportunity"
    Client->>Server: POST /api/opportunities (Payload + session cookie)
    Server->>Server: requireAuth middleware validates session
    Server->>DB: INSERT INTO opportunities (...)
    DB-->>Server: lastInsertRowid
    Server-->>Client: 201 Created { opportunity object }
    Client->>Client: Prepend to state.opportunities & state.events
    Client->>Client: notify("Opportunity published") & go("organization")
    Client-->>Org: Shows updated Organization Dashboard with new listing
```

### 6.4 Volunteer Application Review Flow

```mermaid
sequenceDiagram
    autonumber
    actor Vol as Volunteer
    actor Org as Organization
    participant Client as Portal SPA
    participant API as Express API
    participant DB as SQLite

    Vol->>Client: Completes application answers
    Client->>API: POST /api/opportunities/:id/apply { applicationData }
    API->>DB: Save answers and synchronize users.applied
    Org->>Client: Opens owned posting and selects applicant
    Client->>API: GET /api/opportunities/:id/applications
    API->>DB: Load submissions and volunteer profiles
    Org->>Client: Selects Approve or Deny
    Client->>API: PUT /api/applications/:id/status
    API->>DB: Save decision
    Vol->>Client: Opens Applied-to page
    Client->>API: GET /api/applications/mine
    API-->>Client: Application answers and decision status
```

### 6.5 Administrator Management Flow

```mermaid
sequenceDiagram
    autonumber
    actor Admin as Administrator
    participant Client as AdminPage
    participant API as Express API
    participant DB as SQLite

    Admin->>Client: Searches accounts or opportunities
    Client->>Client: Filters records and updates result counts
    Admin->>Client: Edits account inline or manages an opportunity
    Client->>API: GET/PUT/DELETE /api/admin/* (session cookie)
    API->>API: Require authenticated admin role
    API->>DB: Read or mutate accounts/opportunities
    DB-->>API: Updated result
    API-->>Client: JSON response
    Client->>Client: Refresh dashboard records
```

---

## 7. Security, Privacy & Non-Functional Requirements

### 7.1 Authentication & Session Security
- **Password Protection:** Stored using `bcrypt` with 10 salt rounds. Passwords are never returned in JSON responses or written to logs.
- **Password Confirmation:** Signup requires matching password and confirmation fields. Profile password changes are optional and require matching confirmation.
- **Session Integrity:** Managed using `express-session` with cryptographic signing (`SESSION_SECRET`). Cookies are configured with `httpOnly: true` to prevent client-side JavaScript access and XSS theft.
- **Role-Based Authorization:** Admin endpoints verify the authenticated account has the admin role. Public signup cannot create admin accounts; trusted database provisioning assigns that role. Volunteers alone submit applications, and organizations may review only applications for their own postings.
- **Profile Images:** Volunteer photos and organization logos are limited to 2 MB and stored in profile JSON as image data URLs.
- **Application Privacy:** Submission details are available only to the applicant, the owning organization, and administrators.

### 7.2 Input Sanitization & XSS Defense
- **HTML Entity Encoding:** All user-supplied strings rendered into HTML templates are scrubbed via `escapeHtml(value)` in `src/utils.js`:
  ```javascript
  export function escapeHtml(value) {
    return String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }
  ```
- **Form Data Validation:** Field lengths and email structures are validated prior to database persistence.

### 7.3 Accessibility & Usability
- **WCAG Compliance:** High-contrast color palette utilizing United Way brand colors (`#ee2e24` primary brand red, `#1b365d` navy contrast, `#f8f9fa` backgrounds).
- **Semantic HTML:** Native elements (`<main>`, `<article>`, `<button>`, `<label>`) are used throughout to support screen readers and keyboard navigation.
- **Specialized Filters:** Dedicated accessibility filters allow users with physical constraints or mobility requirements to isolate seated, remote, or sensory-friendly opportunities.

### 7.4 Performance & Concurrency
- **Zero-Wait Database Operations:** SQLite runs with `journal_mode = WAL`, avoiding table lockouts during simultaneous reads and writes.
- **Optimistic Client State:** The frontend updates state and displays changes immediately while asynchronous API operations synchronize in the background.

---

## 8. File Structure & Build Pipeline

```
3750final/
├── package.json           # Dependencies (express, better-sqlite3, bcrypt, vite)
├── vite.config.js         # Dev proxy config (/api -> http://localhost:3001)
├── index.html             # Single entrypoint HTML containing #app root
├── README.md              # Project documentation & repo guidelines
├── DESIGN.md              # Software Design Document (this document)
│
├── data/
│   └── app.db             # Embedded SQLite database file (git-ignored)
│
├── server/
│   ├── index.js           # Server entry point & Express bootstrap
│   ├── db.js              # SQLite connection, pragmas & schema setup
│   ├── middleware/
│   │   └── auth.js        # requireAuth session validator
│   ├── models/
│   │   ├── User.js        # User model & authentication logic
│   │   ├── Opportunity.js # Opportunity CRUD data model
│   │   └── Application.js # Submitted answers and decision status
│   └── routes/
│       ├── auth.js        # Authentication endpoints (/api/auth)
│       ├── opportunities.js # Opportunity and owner-scoped applicant endpoints
│       ├── applications.js  # Volunteer applications and review status
│       └── admin.js          # Admin-only account and opportunity management
│
└── src/
    ├── app.js             # Client entry export
    ├── api.js             # Fetch API client wrapper
    ├── state.js           # Central state machine & mutation helpers
    ├── data.js            # Initial options, presets & tag definitions
    ├── utils.js           # HTML escaping & date/time formatting helpers
    ├── styles/
    │   └── styles.css     # Responsive United Way design system stylesheet
    ├── components/
    │   ├── index.js       # Component exports
    │   ├── Header.js      # Global navigation header
    │   ├── Footer.js      # Global footer
    │   ├── Field.js       # Reusable form field factory
    │   ├── Filters.js     # Sidebar faceted search filter
    │   ├── Icon.js        # SVG icon rendering library
    │   ├── LogoutModal.js # Sign out confirmation dialog
    │   ├── OpportunityCard.js # Opportunity summary listing card
    │   └── Toast.js       # Notification banner
    └── pages/
        ├── index.js       # Page exports
        ├── app.js         # Page routing, DOM events, and render orchestrator
        ├── OpportunitiesPage.js     # Search and filter listings view
        ├── DetailPage.js            # Single opportunity detail view
        ├── ApplicationPage.js       # Volunteer application form view
        ├── ApplicationsPage.js      # Volunteer applied dashboard
        ├── OrganizationPage.js      # Organization dashboard & postings
        ├── AdminPage.js             # Searchable admin management dashboard
        ├── EventPage.js             # Opportunity editor / creation view
        ├── ProfilePage.js           # User / organization profile view
        ├── LoginPage.js             # Sign in view
        ├── RolePage.js              # Signup role selection view
        ├── SignupVolunteerPage.js   # Volunteer registration view
        ├── SignupOrganizationPage.js# Organization registration view
        └── PlaceholderPage.js       # Static auxiliary views
```

### Build & Run Commands
- **Development Server (Frontend + Proxy):**  
  `npm run dev` (Starts Vite at `http://localhost:5173`)
- **Backend API Server:**  
  `npm run server` (Starts Express at `http://localhost:3001`)
- **Production Build:**  
  `npm run build` (Compiles client bundle to `/dist`)
- **Production Preview:**  
  `npm run preview`

---

## 9. Future Roadmap & Architectural Enhancements
1. **Email Notification System:**
   - Integrate Nodemailer / SendGrid for automated confirmation emails upon application submission and notification to organizations when new volunteers register.
