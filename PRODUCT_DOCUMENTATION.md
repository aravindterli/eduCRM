# CentraCRM Product Documentation

## 1. Executive Summary

**CentraCRM** is an enterprise-grade, multi-tenant Customer Relationship Management (CRM) and student lifecycle system tailored specifically for educational institutions, with configurable extensions for sectors such as Real Estate and Healthcare. It streamlines student acquisition, communication automation, counseling queues, application processing, fee management, and internal team collaboration.

### Key Value Propositions
- **Multi-Tenant SaaS Architecture**: Scalable, isolated workspace environments with tenant-specific custom fields, database schemas, and configurations.
- **Dynamic Field System**: Tailored data schemas based on sector type (`EDUCATION`, `REAL_ESTATE`, `HEALTHCARE`, `GENERIC`).
- **Omnichannel Communication Engine**: Native automation and broadcasts across Email, SMS, and WhatsApp, governed by a rules engine.
- **Unified Admissions & Payment Funnel**: Converts a lead to an applicant, handles multi-stage document verification, generates payment structures, and processes credit/debit card or UPI payments.
- **Enterprise-Grade Security**: Field-level data encryption for Personally Identifiable Information (PII) and comprehensive audit logging.
- **Real-Time Collaboration**: In-app team chats (Direct Messaging and Group channels) and live notification delivery.

---

## 2. System Architecture

CentraCRM is designed on a decoupled, service-oriented architecture with a reverse proxy layer routing and securing client-server traffic.

```mermaid
graph TD
    Client[Next.js PWA Frontend Client] -->|HTTP / WSS Requests| Caddy[Caddy Reverse Proxy]
    Caddy -->|Path: /api/*| Backend[Express.js TypeScript Server]
    Caddy -->|Other Paths| FrontendDev[Vite / Next.js Dev Server]
    Backend -->|Prisma ORM| DB[(PostgreSQL Database)]
    Backend -->|Realtime events| Socket[Socket.io Engine]
    Backend -->|Cron jobs| Cron[Node-Cron Engine]
    Backend -->|Third Party Integrations| API[Twilio / Razorpay / Stripe / Mailer]
```

### 2.1 Technology Stack Details

#### Backend Stack
- **Language/Runtime**: Node.js & TypeScript
- **Web Server Framework**: Express.js
- **Database & ORM**: PostgreSQL with Prisma ORM
- **Real-Time WebSockets**: Socket.io for live team chat and alerts
- **Authentication**: Stateless JSON Web Tokens (JWT) & bcrypt.js hashing
- **Background Schedulers**: Node-Cron for scheduled campaigns and auto-reminders
- **API Documentation**: Swagger UI Express
- **Core Libraries**: Nodemailer, Twilio SDK, Razorpay/Stripe SDKs, PDFKit, and SheetJS (`xlsx`)

#### Frontend Stack
- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **State Management**: Zustand (lightweight global store)
- **Data Fetching**: TanStack React Query (caching and sync)
- **Forms**: React Hook Form with Zod validation
- **Visualization**: Recharts for performance reporting and graphs
- **Animations**: Framer Motion
- **Telephony Integration**: Twilio Voice SDK (browser-based calling)
- **Utilities**: jsPDF & html2canvas (receipt generation), qrcode.react

#### Infrastructure
- **Reverse Proxy**: Caddy Server (proxies all API requests to the backend server and web requests to the Next.js runtime).

---

## 3. Database Schema & Data Model

The data layer is built on PostgreSQL, utilizing Prisma ORM. It enforces multi-tenancy at the query level by associating data models with a `Tenant` model.

### 3.1 Core Entity Relationship Model

The central database consists of the following key tables:

| Model Name | Purpose | Critical Relations |
| :--- | :--- | :--- |
| **Tenant** | Represents a client workspace / instance with individual plan types. | Has many `User`, `Role`, `Lead`, `Catalog`, `Campaign`, `Payment`, `AuditLog`. |
| **User** | Users within a tenant with custom settings (themes, accent color). | Belongs to `Tenant` and `Role`. Has many `Lead` (assigned), `FollowUp`, `ChatMessage`. |
| **Role** | Stores RBAC mapping for dynamic capabilities. | Belongs to `Tenant`, has many `User`. |
| **Lead** | Represents prospective customers/students. | Belongs to `Tenant`, `Campaign`, `Catalog`. Has many `FollowUp`, `CounselingLog`, `LeadNote`. |
| **Catalog** | Courses/programs (or apartments/services depending on sector). | Belongs to `Tenant`, linked to `Lead`, `Application`, `Admission`. |
| **Application** | Lifecycle status tracker for Admissions/Sales processing. | Relates `Lead` to `Catalog`, has many `Document` uploads. |
| **Admission** | Verified applicant enrolled in a catalog course. | Belongs to `Application`, has many `Fee` records. |
| **Fee** / **Payment** | Invoicing schedules and gateway transactions. | Fee maps to `Admission`, Payment maps to `Fee`. |
| **MarketingCampaign** | Target outreach triggers (Email, SMS, WhatsApp). | Belongs to `Tenant`, targets specific filtering lists. |
| **AdCampaign** | Tracks Meta/Google/LinkedIn paid campaign performance metrics. | Belongs to `Tenant`, records spend, clicks, impressions, ROAS. |
| **ChatConversation** | Internal collaboration spaces (DMs and groups). | Belongs to `Tenant`, has many `ChatParticipant`, `ChatMessage`. |

### 3.2 Prisma Schema Architecture Highlights
- **PII Storage**: Phone numbers and emails are encrypted at rest inside the database (see Security section).
- **Index Strategies**: Performance indexes are defined on `Lead(phone, email, tenantId)`, `Notification(userId, tenantId)`, `AdCampaign(tenantId, platform, status)`, and `MarketingCampaign(tenantId, campaignKind)` to ensure sub-second search times.
- **Cascading Deletions**: When a `Tenant` is removed, all associated leads, logs, users, campaigns, and payments cascade-delete to protect data isolation policies.

---

## 4. Key Functional Modules

### 4.1 Multi-Tenancy & RBAC Engine
- **Workspace Isolation**: Tenants are provisioned with unique database-level identifiers (`tenantId`). The server checks context validation via token-level validation.
- **Invitation Flow**: Administrators send an invitation via email to a new team member. An `Invitation` token is generated. On acceptance, the user is bound to the tenant and role.
- **Granular RBAC**: System capabilities (Read, Write, Update, Delete) are configured as a JSON permissions matrix inside the `Role` table. Standard roles include `ADMIN`, `MARKETING`, `TELECALLER`, `COUNSELOR`, and `FINANCE`.

### 4.2 Dynamic Custom Forms (`FormTemplate`)
- **Sector Adaptability**: CentraCRM dynamically generates lead forms, application portals, and catalog schemas according to the tenant's chosen sector:
  - **EDUCATION**: Fields for qualification, educational background, programs.
  - **REAL_ESTATE**: Fields for property preferences, location, unit counts, budget ranges.
  - **HEALTHCARE**: Fields for health conditions, treatment logs.
  - **GENERIC**: General fields.
- Form configurations are stored as a JSON array defining field name, type, options, and validation rules.

### 4.3 Intelligent Lead Ingestion & Distribution
- **Ingestion Channels**: Automated lead generation through direct API endpoints, website contact forms, Meta Lead Ads webhook integrations, and bulk CSV/Excel imports via SheetJS.
- **Workload-Based Routing**: Auto-distribution of leads dynamically assigns incoming queries to eligible counselors with the lowest current workload, preventing lead stagnation.
- **Lead Detail Timeline**: Provides a unified workspace displaying call history, scheduled follow-ups, internal notes, webinar registration details, and file uploads.

### 4.4 Counselors & Follow-Up Scheduler
- **Counseling Queue**: Dashboard queue sorting leads by prioritisation scoring and date of entry.
- **Session Logger**: Records counselor notes, recommendations, and status updates, creating a transparent student conversation history.
- **Follow-up Calendar**: Integrated scheduling module that fires real-time WebSocket notifications and push alerts when a call is due.

### 4.5 Marketing Automation & Omnichannel Broadcasts
- **Direct Campaigns**: Broadcast emails, SMS, and WhatsApp messages to specific dynamic lists of leads filtered by stage, source, or campaign engagement.
- **Drip Automation**: Configurable workflows that release messages at specific offsets (e.g., Send WhatsApp template 2 hours after registration, then Email follow-up 24 hours later).
- **Paid Ads Dashboard**: Integrates Meta, Google, and LinkedIn ad platforms. Pulls live metrics (Impressions, Clicks, Spend, Leads, CPC, CPL, CTR, ROAS) directly to compare the acquisition cost per platform.
- **Webinars Manager**: Integrated Zoom/Meet webinar scheduler. Automates invitations, registration links, attendance logging, and follow-up templates for attendees vs. non-attendees.

### 4.6 Admissions & Fee Verification Funnel
- **Online Application Portal (`/apply`)**: Public/authenticated page where applicants submit details, select courses, and upload documents.
- **Document Management**: Verification workflow where counselors/admins review, comment, and change document statuses (`PENDING`, `VERIFIED`, `REJECTED`).
- **Fee Management**: Automatically structures base fees into custom schedules (Installments, Admission fees).
- **Integrated Payments**: Direct Razorpay and Stripe API bindings to handle digital checkouts. Generates payment status updates (`PENDING`, `SUCCESS`, `FAILED`, `REFUNDED`), auto-notifying the finance desk upon verification.

### 4.7 Real-time Collaboration (Team Chat)
- **Direct Messaging & Group Channels**: Real-time messaging service powered by Socket.io. Features unread badge indicators and instant message delivery across team workspaces.

---

## 5. Security & Compliance

CentraCRM places a premium on security, ensuring tenant boundaries and client details are strictly protected.

### 5.1 Field-Level Cryptography (PII Protection)
- All student/lead email addresses and phone numbers are encrypted prior to database insertion using standard AES-256-CBC encryption.
- Encrypted data is decrypted in the service repository layer just before sending to the client, preventing unauthorized personnel with database-level read access from viewing PII.

### 5.2 Global Audit Logs
- Every state-altering HTTP method (POST, PUT, DELETE) is tracked inside the `AuditLog` table.
- Logs include timestamp, `userId`, `action`, IP address, and a JSON payload detailing the difference between old and new states.

### 5.3 Authentication & Session Protocols
- JSON Web Tokens (JWT) store the user context including role scope, sector, and tenant details. Tokens have a 24-hour expiration window.
- SSO (Single Sign-On) protocols integrate seamlessly via Authentik, managing auth callbacks securely.

---

## 6. Integrations & Exporters

| Provider | Purpose | Delivery Mechanism |
| :--- | :--- | :--- |
| **Twilio SMS / Voice** | In-app browser dialer and SMS messaging. | REST API / WebRTC Client SDK |
| **WhatsApp API** | Template broadcasts and automated follow-ups. | Twilio / Meta Cloud API |
| **Nodemailer** | System emails, invite cards, and report notifications. | SMTP Protocol |
| **Razorpay / Stripe** | Tuition fee collections and online invoice clearing. | Hosted Checkout / Webhook Listeners |
| **PDFKit** | In-app invoice, fee receipt, and student scorecard creation. | Server-side Stream |
| **SheetJS / xlsx** | Bulk export of lead lists and marketing analysis sheets. | Client-side File Buffer |

---

## 7. Deployment & Configuration

### 7.1 Reverse Proxy Setup (Caddy)
The project includes a `Caddyfile` designed to route clean URLs, manage traffic, and run SSL certificates automatically.
```caddy
# Caddy Routing configuration
:3000 {
    # Proxy API requests to backend Express server
    handle /api/* {
        reverse_proxy localhost:5000
    }

    # Proxy all other requests to the frontend Next.js server
    handle {
        reverse_proxy localhost:3002
    }
}
```

### 7.2 Configuration Variables (`.env`)
The backend service relies on the following configurations:
- `DATABASE_URL`: PostgreSQL connection string.
- `ENCRYPTION_KEY`: A 32-byte hex-encoded key for AES encryption.
- `JWT_SECRET`: Signature key for encoding JSON Web Tokens.
- `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`: For system-generated mailings.
- `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`: For telephony services.
- `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`: For fee collections.
