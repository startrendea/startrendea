# STARTREND Centralized MT5 EA Licensing Platform

Complete self-hosted licensing platform for the STARTREND MT5 EA portfolio.

## Components
- **Public storefront** — landing page, separate Free EAs (via IB) and Paid EAs (packages), FAQ, legal
- **Customer portal** — register/login, apply, upload payment screenshot, view keys, assign accounts to unbound keys
- **Admin dashboard** — Applications queue with **manual IB/payment verification** workflow, Subscription Packages, Broker Portals, Issued Licenses, Audit Log
- **Backend API** — FastAPI, PostgreSQL, Redis, Argon2, RSA-2048 signed tokens, 72h offline grace
- **MQL5 SDK** — `STARTREND_License.mqh` + example EA integration

## Security Model (approved-only activation)
A license key activates an EA **only if all of these pass**:
1. Key hash exists in DB (only admin-issued keys exist)
2. Parent application (if any) status is `approved`
3. Product code matches the EA's `STARTREND_PRODUCT_CODE`
4. License status is `active` and not expired
5. `binding_status == bound_active` (account assigned)
6. `bound_account` equals the MT5 account number
7. `bound_broker` equals the MT5 `ACCOUNT_COMPANY` (canonicalized)

Everything else is rejected with clear error messages — no unauthorized EA activation is possible.

## Deploy (5 minutes)

1. Copy `.env.example` → `.env` and fill:
   - `POSTGRES_PASSWORD`, `DATABASE_URL`
   - `JWT_SECRET` (long random string)
   - `ADMIN_EMAIL`, `ADMIN_PASSWORD`
   - `SMTP_*` (optional — falls back to console logging)
   - `NEXT_PUBLIC_API_URL` = `https://license.startrend.com/api/v1` (or `http://YOUR_IP/api/v1` for testing)
   - `NEXT_PUBLIC_TELEGRAM_SUPPORT` = your support handle (no @)

2. Start:
   ```bash
   docker compose up -d --build
