---
title: Deploying to the Internet
minutes: 30
---

A project that only runs on `localhost` is invisible to employers. Let's put your full-stack app online with a real URL.

## Where to host what

| What | Good options (most have free tiers) |
| --- | --- |
| Static sites (HTML/CSS/JS, or a React build only) | GitHub Pages, Netlify, Vercel, Cloudflare Pages |
| Node.js servers | [Render](https://render.com), [Railway](https://railway.app), [Fly.io](https://fly.io) |
| PostgreSQL | [Neon](https://neon.tech), [Supabase](https://supabase.com), Render Postgres |

Free tiers change often, so check each provider's current limits. Some free servers "sleep" when idle and take a few seconds to wake up.

## Before you deploy: a production checklist

- [ ] `npm start` runs the app with `node` (not `--watch`)
- [ ] The port comes from `process.env.PORT`, because hosts assign it
- [ ] Every secret is in environment variables, and the app fails fast if one is missing
- [ ] `NODE_ENV=production` turns on `Secure` cookies and turns off dev-only logging
- [ ] `app.set('trust proxy', 1)` is set, because hosts put a proxy in front of your app. Secure cookies and rate limiting need it
- [ ] The React build is served by Express, or the CORS origins are configured correctly
- [ ] The database is persistent (see below)
- [ ] A `GET /api/health` route exists for uptime checks

## The SQLite question

Many hosting platforms have an **ephemeral filesystem**: files written at runtime disappear on every deploy or restart. That includes your `app.db`! You have two options:

1. **Attach a persistent disk/volume** (available on Render, Railway and Fly.io, sometimes only on paid plans) and point `DB_FILE` at it.
2. **Switch to hosted PostgreSQL** (Neon and Supabase have free tiers). Thanks to your service layer, only the database module and the queries change: `?` becomes `$1`, and calls become `await pool.query(...)`.

## Example: deploying to Render

1. Push your monorepo to GitHub.
2. On Render, create a **New → Web Service** and connect your repository.
3. Configure it:
   - **Build command:** `npm run build`
   - **Start command:** `npm start`
4. Add **environment variables**: `NODE_ENV=production`, `SESSION_SECRET=…` (a long random string), `DATABASE_URL` or `DB_FILE`, and so on.
5. Deploy and watch the **logs**. Most first-deploy errors are a missing environment variable or a wrong path.
6. Open your `https://your-app.onrender.com` URL. 🎉

From then on, every `git push` to `main` redeploys automatically. That's **continuous deployment**.

## Debugging a deployment

- **Read the logs first.** Build logs show install and build failures, and runtime logs show crashes.
- "It works locally" problems usually come from: environment variables, case-sensitive file paths (Linux servers treat `Note.js` and `note.js` as different files!), a hard-coded `localhost` URL, or a missing `trust proxy`.
- Test the production build locally first: `npm run build && NODE_ENV=production npm start`.

## Custom domains and HTTPS

Buy a domain (around $10–15 a year from a registrar like Cloudflare, Namecheap or Porkbun), add the DNS records your host gives you, and you'll get **free automatic HTTPS**. `yourname.dev` looks great on a CV.

## After launch

- **Uptime monitoring:** a free service like UptimeRobot pings `/api/health` and alerts you if the site goes down.
- **Error tracking:** [Sentry](https://sentry.io) (free tier) reports crashes along with stack traces.
- **Backups:** if you store user data, make sure the database is backed up (hosted Postgres services usually do this).

:::exercise Deploy your full-stack app
Deploy your Notes app (React + Express + database) to a public URL. Then register a fresh account from your phone, over mobile data rather than Wi-Fi, and use it end to end. Put the live link at the top of your README and on your portfolio.
:::

```quiz
? Why must your server read the port from process.env.PORT?
+ Hosting platforms assign the port your app must listen on
- Port 3000 is blocked on the internet
- It's needed for HTTPS
> Use `process.env.PORT || 3000`.

? Your SQLite data disappears after every deploy. Why?
- SQLite doesn't work on Linux
+ The host's filesystem is ephemeral, so you need a persistent volume or a hosted database
- You forgot to commit app.db
> Never rely on the local filesystem for data in production unless it's a persistent volume.

? What's the first thing to check when a deployment fails?
+ The build and runtime logs
- Rewrite the app
- Change hosting providers
> The logs almost always tell you exactly what's wrong.
```
