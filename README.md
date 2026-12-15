# STARTRENDEA — Forex EA Storefront + Admin (v2)

Next.js storefront with:
- **Free-via-IB license model** (like eagoldtrap.com)
- **Separate EA list, Pricing, and Free Access pages**
- **Admin dashboard** for EAs, pricing tiers, IB settings, and site content
- **Upstash Redis** storage

## ⚠️ First thing after deploy
The default `telegramUsername` and `ibLinkGlobal` are placeholders. Log in to `/admin` and change both:
- **Site Settings → Telegram Username** (no `@`)
- **IB / Free Access → IB broker name & IB referral link**

## Deploy to Vercel

1. Push this repo to GitHub.
2. Import at https://vercel.com/new — Next.js auto-detected.
3. Vercel → **Storage** → **Create** → **Upstash for Redis** → connect to this project.
   - This auto-injects `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN`.
4. Vercel → **Settings → Environment Variables**:
   - `ADMIN_PASSWORD` — your admin password
   - `ADMIN_SESSION_SECRET` — random 32+ char string
5. Redeploy.

## Admin
- Visit `/admin` → log in.
- Tabs: **EAs**, **Pricing Tiers**, **IB / Free Access**, **Site Settings**, **Help**.
- Changes are live immediately.

## Pages
- `/` — home + EA list (each card shows free-IB and/or paid options)
- `/free-access` — IB steps + eligible EAs
- `/pricing` — paid tiers only
- `/admin` — login
- `/admin/dashboard` — admin panel

## Local dev
```bash
npm install
cp .env.example .env.local   # fill in all four env vars
npm run dev
