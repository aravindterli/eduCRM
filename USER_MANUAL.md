# CentraCRM User & Operations Manual

Welcome to **CentraCRM**! This manual guides administrators, telecallers, counselors, marketing teams, finance officers, and applicants through the workflows of the platform.

---

## 🔑 1. Getting Started & Dashboard Overview

### 1.1 Accessing the CRM
1. Open your browser and navigate to the custom CRM domain provided by your administrator (e.g., `https://crm.yourinstitution.com`).
2. Log in using one of two methods:
   - **Standard Credentials**: Enter your email address and password.
   - **Single Sign-On (SSO)**: Click "Login with SSO" to use your corporate credentials (via Authentik/IdP integrations).
3. If you have been invited to a new workspace, click the invite link sent to your email to register your user account and automatically bind to your tenant.

### 1.2 The Dashboard Workspace
Once authenticated, you will land on the **Analytics Dashboard**. Your dashboard changes based on your role, showing relevant KPIs:
- **Lead Metrics**: Total registered leads, new conversions, and conversion rate percentage.
- **Finance Counters**: Total monthly revenue, outstanding dues, and upcoming billing schedules.
- **Acquisition Source Chart**: Recharts-powered pie and bar graphs showing whether leads are coming from Campaign, Website, Social, or Offline channels.
- **Activity Feed**: A real-time audit stream showing recent lead status changes and system events.

---

## 👥 2. Roles, Permissions & Access Levels

CentraCRM enforces a strict Role-Based Access Control (RBAC) schema. Refer to the table below to see what your account has access to:

| Action / Module | Superadmin | Tenant Admin | Marketing | Counselor | Telecaller | Finance |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **Manage Tenants & Billing** | Yes | No | No | No | No | No |
| **Manage Users & Custom Fields** | Yes | Yes | No | No | No | No |
| **Import / Export Leads** | Yes | Yes | Yes | No | No | No |
| **Verify Documents / Applications** | Yes | Yes | No | Yes | No | No |
| **Manage Webinars & Ad Budgets** | Yes | Yes | Yes | No | No | No |
| **Log Counseling Interactions** | Yes | Yes | No | Yes | Yes | No |
| **Fee Structuring & Payments** | Yes | Yes | No | No | No | Yes |
| **Access Team Chat & Personal Alerts**| Yes | Yes | Yes | Yes | Yes | Yes |

---

## 📈 3. Lead Lifecycle & Ingestion

Leads represent potential customers or students who have expressed interest. Managing them is central to the CRM.

```mermaid
flowchart LR
    Ingestion[Lead Captured] --> Scoring[Lead Scoring & Assignment]
    Scoring --> StageNew[New Lead]
    StageNew --> StageContacted[Contacted]
    StageContacted --> StageCounseling[Counseling Queue]
    StageCounseling --> StageApplied[Applied]
    StageApplied --> StageAdmitted[Admitted / Won]
```

### 3.1 Capturing and Adding Leads
There are three ways leads enter CentraCRM:
- **Manual Input**: Click the **Add Lead** button on the leads list, enter the name, email, phone number, location, and educational details.
- **Bulk Import**: Click the **Import Leads** button, download the CSV template, populate it, and upload it back. The database will automatically check for duplicates based on the encrypted phone number.
- **Mobile Quick-Add (FAB)**: If using the Progressive Web App (PWA) on a mobile device, tap the floating circular "+" action button in the bottom right corner for immediate single-lead capture.

### 3.2 Lead Details & Interaction Pane
Clicking on any lead row opens the **Lead Details Sidebar**:
- **Communication Shortcuts**: Tap the phone receiver or green WhatsApp icon to trigger outbound calling (via Twilio WebRTC client) or launch WhatsApp Web with pre-filled templates.
- **Lead Scoring**: Review the priority level (High, Medium, Low) dynamically calculated based on details provided and system engagement.
- **Timeline**: View an audit trail of every modification, logged phone call summary, notes, and template messaging logs.

---

## 🎓 4. Telecalling & Counseling Queue

Counselors and telecallers use CentraCRM to manage outreach lists and nurture prospective students.

### 4.1 Navigating the Daily Queue
1. Navigate to the **Counseling** tab.
2. The **Daily Active Queue** displays leads assigned to you who are currently in stages `NEW` or `CONTACTED`.
3. Filter this queue by location, priority score, or last touchpoint date to target your calls.

### 4.2 Logging Counseling Sessions
After completing a call or WhatsApp discussion, log the interaction immediately to keep documentation complete:
1. Click **Log Interaction** on the lead timeline or details pane.
2. Select the **Interaction Type** (e.g., General Remark, Student Feedback, Discussion Summary).
3. Type a description of the discussion, write down recommendations (e.g., "Interested in Computer Science B.Tech, needs scholarship details"), and click **Save**.

### 4.3 Scheduling Follow-Ups
To ensure no lead goes cold, set follow-up tasks:
1. In the sidebar, click **Schedule Follow-Up**.
2. Select a target date and time, and add task notes.
3. If it is a virtual counseling session, enter a Zoom/Google Meet URL.
4. Click **Create**. This task will appear on your dashboard calendar. The system will send a live pop-up alert and an email reminder when the follow-up is due.

---

## 📣 5. Integrated Marketing & Ad Campaigns

The marketing module handles both organic webinars and paid outbound advertisements.

### 5.1 Outbound Broadcasts & Message Templates
1. Navigate to the **Marketing > Templates** manager.
2. Create communication templates for Email, SMS, or WhatsApp. You can customize templates using placeholders (e.g., `{{name}}`, `{{catalogName}}`).
3. Save the template. Once approved (or auto-approved by the Admin), go to the **Broadcast** tab.
4. Filter target leads (e.g., "Leads registered in last 3 days in the Engineering catalog").
5. Select your template and hit **Send**.

### 5.2 Marketing Campaigns & Drip Automation
- **Drip Rules**: In the **Notification Rules** page, set up rules like: "When a lead registers, wait 10 minutes and send Template A via WhatsApp. If stage is not updated within 48 hours, send Template B via Email."
- **Node-Cron Service**: The system automatically checks queue schedules every hour to dispatch queued text messages or emails.

### 5.3 Paid Ads Integrations
Go to the **Marketing > Paid Ads** dashboard to view performance metrics across integrated networks (Meta/Facebook Business Suite, Google Ads, LinkedIn Campaign Manager):
- View total spent, impressions generated, clicks registered, leads collected, CTR (Click-Through Rate), CPC (Cost Per Click), and CPL (Cost Per Lead).
- Track return on ad spend (ROAS) directly alongside internal CRM conversions.

### 5.4 Webinar Scheduler
1. Go to the **Webinars** tab.
2. Click **Schedule Webinar**, specify title, description, and link the webinar to a Zoom meeting ID.
3. The system generates public registration pages. When leads register, they are automatically added to the lead list and tagged under the webinar campaign.
4. After the webinar, mark attendees as "Attended" to trigger targeted post-webinar counseling.

---

## 📄 6. Student Applications & Document Verification

When a student decides to apply, their lead lifecycle converts into the **Application Funnel**.

### 6.1 Public Application Form (`/apply`)
1. Share the portal registration link with the applicant or direct them to `/apply` inside the CRM tenant domain.
2. The applicant fills in their personal details, qualifications, and selects their desired program (from the tenant's Catalog).
3. Under the **Documents** section, they upload PDF/image files of required credentials (e.g., high school transcripts, ID proofs).

### 6.2 Reviewing and Verifying Documents
For counselors and admins:
1. Go to the **Applications** or **Documents** menu.
2. Open a pending application to view the uploaded files.
3. Review each document using the built-in viewer.
4. For each file, select:
   - **VERIFIED**: Document meets all requirements.
   - **REJECTED**: Add a remark detailing why (e.g., "Image is blurry, upload a clear PDF scan").
5. The applicant automatically receives a real-time notification to re-upload any rejected items.
6. Once all documents are marked `VERIFIED`, change the Application Status to `VERIFIED` to generate the Admission and fee record.

---

## 💳 7. Finance, Fees & Gateways

The finance desk manages invoice structures, installment tracks, and gateway transactions.

### 7.1 Invoice Creation & Installments
When an application is verified, the system generates a corresponding **Admission** profile:
1. Navigate to the **Finances** tab.
2. View the student's program cost fetched from the **Catalog**.
3. Create custom **Fee Installments** by specifying amounts and due dates.
4. The system will email invoice links to the student.

### 7.2 Processing Online Payments
- Students click the invoice payment link, opening the Razorpay/Stripe checkout screen.
- Payment status triggers:
  - **PENDING**: Student has opened the portal but not completed authentication.
  - **SUCCESS**: Payment confirmed by the gateway webhook. The invoice marks itself `PAID`, generates a downloadable PDF receipt, and notifies the registrar.
  - **FAILED** / **REFUNDED**: Logs the transaction failure details for review.

---

## 💬 8. In-App Team Collaboration

CentraCRM has built-in real-time chat so teams can collaborate without leaving the workspace.

### 8.1 Starting Conversations
1. Click the **Chat** icon in the top header or side navigation panel.
2. To send a direct message, click the **New Message** icon, select a team member from the directory list, and start typing.
3. To start a group discussion, click **Create Group Chat**, name the channel (e.g., "Admissions Team 2026"), select participants, and click **Create**.

---

## 📱 9. Mobile App Installation (PWA)

CentraCRM is built to run natively on mobile devices.

### 9.1 Installing on iOS
1. Open Safari on your iPhone or iPad and navigate to your tenant URL.
2. Tap the **Share** button in the Safari navigation bar.
3. Scroll down and select **Add to Home Screen**.
4. The application icon will appear on your device's home screen.

### 9.2 Installing on Android
1. Open Chrome on your Android device and navigate to your tenant URL.
2. Tap the three dots menu icon in the top right.
3. Select **Install App** or **Add to Home Screen**.
4. Launch the CRM directly from your app drawer.

---

## 🛠️ 10. Troubleshooting & FAQ

#### Q: The student states their invite link says "Invalid or Expired Token."
**A**: Invitation tokens are valid for 48 hours for security reasons. Ask your Admin to navigate to **Settings > Users**, locate the user's invite record, delete it, and generate a new invite.

#### Q: We are not receiving live call/SMS updates via Twilio.
**A**: Ensure your Admin has configured the correct credentials under **Settings > Connectors**. Double-check that your `TWILIO_ACCOUNT_SID` and `TWILIO_AUTH_TOKEN` are updated.

#### Q: How do we test checkouts without using real money?
**A**: Ensure the payment gateway environment is in **Test Mode** inside the connector configuration. Use test card numbers provided by Stripe or Razorpay documentation to clear pending status mockups.
