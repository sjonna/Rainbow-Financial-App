# Rainbow School Software Deployment

This package is the school management app only. Keep the public `.org` website separate.

## Server Requirements

- Node.js 18 or newer
- A VPS or Node hosting service
- A persistent folder for `data/state.json`
- SMTP email account for user credentials and OTP emails
- Meta WhatsApp Cloud API credentials for fee reminders

## Files To Upload

Upload these files and folders:

```text
assets/
app.js
index.html
package.json
package-lock.json
server.js
styles.css
.env.example
ecosystem.config.cjs
README.md
DEPLOYMENT.md
```

Do not upload:

```text
.env
node_modules/
data/state.json
org-website-local/
server.out.log
server.err.log
```

## Production Environment

On the server, copy `.env.example` to `.env` and fill real values:

```text
NODE_ENV=production
PORT=3000
DATA_DIR=/var/rainbow-school/data
SUPERADMIN_PASSWORD=choose-a-strong-password-before-first-run

SMTP_HOST=smtppro.zoho.in
SMTP_PORT=465
SMTP_SECURE=true
SMTP_USER=admin@rainbowconceptschool.com
SMTP_PASS=your-zoho-password-or-app-password
SMTP_FROM=admin@rainbowconceptschool.com

WHATSAPP_GRAPH_VERSION=v25.0
WHATSAPP_PHONE_NUMBER_ID=your-meta-phone-number-id
WHATSAPP_ACCESS_TOKEN=your-meta-whatsapp-access-token
WHATSAPP_MESSAGE_TYPE=template
WHATSAPP_TEMPLATE_NAME=fee_reminder
WHATSAPP_TEMPLATE_LANGUAGE=en
```

Use an app password if Zoho has two-factor authentication enabled.

## Install And Start

```bash
npm install --omit=dev
npm start
```

For VPS hosting with PM2:

```bash
npm install -g pm2
pm2 start ecosystem.config.cjs
pm2 save
pm2 startup
```

## Reverse Proxy

Point Nginx/Apache/Hostinger Node proxy to:

```text
http://127.0.0.1:3000
```

Use HTTPS on the domain.

## Health Check

After starting the app:

```text
https://your-domain.example/api/health
```

Expected response includes:

```json
{
  "ok": true,
  "emailMode": "smtp",
  "whatsappMode": "cloud"
}
```

`whatsappMode` remains `test` until WhatsApp credentials are added.

## WhatsApp Template

Create an approved Meta WhatsApp template named `fee_reminder`.

Recommended body:

```text
Dear {{1}}, fee reminder from Rainbow Concept School. {{2}} has {{3}} due of {{4}} for academic year {{5}}. Please clear it at the earliest.
```

The app sends:

```text
{{1}} Parent / guide name
{{2}} Student name
{{3}} Term label
{{4}} Due amount
{{5}} Academic year
```

## Backup

Back up this folder regularly:

```text
DATA_DIR
```

The main data file is:

```text
state.json
```
