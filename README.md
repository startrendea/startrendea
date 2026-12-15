# STARTRENDEA — Forex EA Storefront + Admin (v3)

## Features
- Separate **Free EAs** and **Paid EAs** sections on the homepage
- **Multiple IB brokers** — each with its own name, link, and note
- Customizable **How to Get a Free EA** steps on `/free-access`
- Header **Telegram** button (white text fixed)
- Admin dashboard: EAs, Pricing Tiers, IB Brokers & Free Steps, Site Settings
- Upstash Redis persistence

## Deploy
1. Push to GitHub → import at https://vercel.com/new
2. Vercel → Storage → Create → **Upstash for Redis** → Connect to project
3. Add env vars: `ADMIN_PASSWORD`, `ADMIN_SESSION_SECRET`
4. Redeploy

## After deploy — MUST DO
1. Go to `/admin` → log in
2. **Site Settings** → set **Telegram Username** to your real handle (no `@`)
3. **IB Brokers & Free Steps** → replace placeholder broker URLs with your real IB links, add/remove brokers, edit steps
4. Save both tabs

## Pages
- `/` — Hero, stats, separate Free EAs + Paid EAs, features, FAQ
- `/free-access` — Steps + multiple broker cards + eligible EAs
- `/pricing` — Paid tiers
- `/admin` / `/admin/dashboard`
