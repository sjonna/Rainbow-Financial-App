# Rainbow Concept School Software

Cloud web application for Rainbow Concept School, Bharath Nagar, Hyderabad.

## Run Locally

Install Node.js 18 or newer, then run:

```powershell
npm start
```

Open:

```text
http://localhost:3000
```

Do not open `index.html` directly for cloud/server mode. The app now needs `server.js` so all users save to the same server-side data file.

## Server Upload

Upload the full folder to a Node.js hosting server, including:

- `index.html`
- `styles.css`
- `app.js`
- `server.js`
- `package.json`
- `assets/`
- `data/`

Then run:

```bash
npm start
```

Most servers provide a `PORT` environment variable automatically. The app uses that if available.

For VPS or production hosting with email and WhatsApp gateways, see [DEPLOYMENT.md](./DEPLOYMENT.md).

## Login And Roles

Default first Super Admin:

- User name: `Sreenivas`
- Password: `admin3`

Super Admin can create and update Admin and Staff users from the User Management tab. Admin and Staff users should be created there instead of editing code.

When Super Admin creates a user, the app prepares a test-mode email notice containing the user ID and temporary password. The first successful login forces that user to open My Account, change the temporary password, and save recovery email and mobile number before using other tabs.

For real hosting, set a stronger first Super Admin password before first run:

```bash
SUPERADMIN_PASSWORD=yourStrongSuperAdminPassword
```

Role rules:

- Super Admin can manage users, roles, passwords, and system-level access.
- Admin can manage school operations such as records, fees, salaries, reminders, reports, TC records, and expenses.
- Staff can add master data and fee payments only, and cannot edit/delete existing records.

Forgot Password is available on the login page for Admin and Staff users. In this development build, OTP delivery is test mode only: the OTP appears on screen so the flow can be tested. A real email/SMS/WhatsApp provider can be connected later without changing the user workflow.

## Email Gateway

The app can send new user credentials and forgot-password OTPs through an SMTP email account. Copy `.env.example` to `.env`, then fill in the real email settings from your provider:

```text
SMTP_HOST=smtp.your-email-provider.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=admin@rainbowconceptschool.org
SMTP_PASS=your-email-password-or-app-password
SMTP_FROM=admin@rainbowconceptschool.org
```

Use `SMTP_SECURE=true` when the provider gives port `465`. Use `SMTP_SECURE=false` for port `587` with STARTTLS.

When SMTP is configured, Super Admin-created user IDs and temporary passwords are emailed automatically. If SMTP is not configured, the app stays in test mode and shows the prepared message on screen.

## WhatsApp Gateway

The Fee Reminders tab can send reminders through Meta WhatsApp Cloud API. Add these values to `.env` after creating a WhatsApp Business app and an approved message template:

```text
WHATSAPP_GRAPH_VERSION=v25.0
WHATSAPP_PHONE_NUMBER_ID=your-meta-phone-number-id
WHATSAPP_ACCESS_TOKEN=your-meta-whatsapp-access-token
WHATSAPP_MESSAGE_TYPE=template
WHATSAPP_TEMPLATE_NAME=fee_reminder
WHATSAPP_TEMPLATE_LANGUAGE=en
```

Recommended template body for `fee_reminder`:

```text
Dear {{1}}, fee reminder from Rainbow Concept School. {{2}} has {{3}} due of {{4}} for academic year {{5}}. Please clear it at the earliest.
```

The app fills those placeholders as:

```text
{{1}} Parent / guide name
{{2}} Student name
{{3}} Term label
{{4}} Due amount
{{5}} Academic year
```

If WhatsApp values are not configured, the app records reminders in test mode and does not send real messages.

## Data Storage

Data is saved on the server in:

```text
data/state.json
```

Back up this file regularly. Do not delete it unless you want to reset the application data.

Staff can add master data and fee payments only. After master data is entered, only Admin or Super Admin can edit, update, or delete student and staff records.

## What It Covers

- Pastel rainbow theme with compact office-style forms, tabs, and tables
- Server-side login and shared cloud data storage
- Super Admin user management for creating Admin and Staff users
- First-login password change with recovery email and mobile update
- SMTP email gateway for user credentials and forgot-password OTPs, with test-mode fallback
- Academic year and fee collection cycle from June to next June
- Fee collection in three terms:
  - Term 1: June to September
  - Term 2: October to January
  - Term 3: February to June
- Student-wise annual fees, payments, and accumulated dues
- Student data with parent/guide, phone numbers, address, emergency contact, blood group, and automatic roll numbers
- Staff data for teaching and non-teaching staff with designation, subject, contacts, address, emergency contact, blood group, and standard salary
- Separate admin-only staff leaves entry with multi-date calendar selection, monthly leave days, and no. of work days
- Staff monthly salaries with paid/unpaid salary status
- Printable fee paid receipts and salary slips
- WhatsApp fee reminder system with Meta Cloud API support, test-mode fallback, per-student sending, bulk sending, and reminder history
- Admin-only inactive staff archive and TC records
- Rent, electricity, and other expenses
- Balance sheet preview and Excel downloads
- Date defaults and generated print dates use India Standard Time (IST)
