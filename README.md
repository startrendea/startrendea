# AlgoForge — Forex Bot Storefront + Admin

Next.js storefront with Telegram ordering and a password-protected admin dashboard.

## Deploy to Vercel (5 minutes)

1. Push this repo to GitHub.
2. Go to https://vercel.com/new and import the repo. Framework auto-detects as Next.js.
3. In Vercel dashboard → Storage → Create KV Database → Connect to this project (auto-adds KV env vars).
4. In Vercel → Settings → Environment Variables, add:
   - `ADMIN_PASSWORD` — your admin password (e.g. `MyStrongPass2025!`)
   - `ADMIN_SESSION_SECRET` — random 32+ char string (generate at https://random.org/strings/)
5. Redeploy (Deployments → ⋯ → Redeploy).

## Admin
- Visit `/admin` → log in with your `ADMIN_PASSWORD`.
- Manage bots (add/edit/delete/hide) and site settings (Telegram username, hero text, stats, footer).
- All changes are live immediately.

## Local development
```bash
npm install
cp .env.example .env.local   # fill values
npm run dev
