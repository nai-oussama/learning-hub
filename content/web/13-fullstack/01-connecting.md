---
title: Connecting Front End & Back End
minutes: 25
---

You've built the pieces separately. Now let's look at the whole system, and at how to run it as **one app** in production.

## The full picture

```text
 Browser                                   Server (Node + Express)            Database
┌─────────────────────┐   HTTPS + JSON   ┌──────────────────────────┐  SQL  ┌──────────┐
│ React app (UI)      │ ───────────────▶ │ routes → middleware      │ ────▶ │ SQLite / │
│  - components       │                  │   → controllers          │       │ Postgres │
│  - api/ fetch calls │ ◀─────────────── │   → services (SQL)       │ ◀──── │          │
└─────────────────────┘   cookie: sid    └──────────────────────────┘       └──────────┘
```

Follow one action from start to finish, for example "user creates a note":

1. A React form's `onSubmit` calls `createNote(data)` in `api/notesApi.js`.
2. `fetch('/api/notes', { method: 'POST', credentials: 'include', body })`.
3. Express: `helmet` → `cors` → `express.json()` → session → `requireAuth` → `validate(schema)` → controller.
4. Controller → `notesService.create(req.user.id, req.body)` → a parameterized `INSERT`.
5. The response is `201` with the new note as JSON.
6. React updates its state, and the new note appears.

If you can explain every step of that flow, you understand full-stack development. 🎉

## Two ways to deploy

### Option A: one server serves both (simplest)

Build the React app into static files, and let Express serve them alongside the API:

```bash
cd client && npm run build      # outputs client/dist/
```

```js server/app.js
import path from 'node:path';

const clientDist = path.join(import.meta.dirname, '..', '..', 'client', 'dist');

app.use('/api', apiRouter);                 // API routes first
app.use(express.static(clientDist));        // then the static files

// SPA fallback: any other GET returns index.html, so React Router can handle /notes/42 on refresh
app.get('/{*splat}', (req, res) => {
  res.sendFile(path.join(clientDist, 'index.html'));
});
```

✅ Same origin, so no CORS headaches and cookies just work · ✅ one deployment

### Option B: separate hosting

The front end goes on a static host (Netlify, Vercel, Cloudflare Pages) and the API on a Node host (Render, Railway, Fly.io).

- Configure the API URL with Vite environment variables: `import.meta.env.VITE_API_URL`.
- Enable CORS on the API for the front end's exact origin, with `credentials: true`.
- Cross-site cookies need `SameSite=None; Secure`, and some browsers block third-party cookies. Putting both apps on subdomains of one domain (`app.example.com` and `api.example.com`) avoids most of the pain.

:::tip Start with Option A
For your portfolio projects, a single server is simpler, cheaper and avoids a whole class of cookie and CORS problems.
:::

## Environment-specific config

```js server/config.js
export const config = {
  port: Number(process.env.PORT) || 3000,
  isProd: process.env.NODE_ENV === 'production',
  sessionSecret: process.env.SESSION_SECRET,
  dbFile: process.env.DB_FILE || 'app.db',
};

if (config.isProd && !config.sessionSecret) {
  throw new Error('SESSION_SECRET must be set in production');   // fail fast!
}
```

```env client/.env.development
VITE_API_URL=/api
```

Only variables prefixed with `VITE_` are exposed to the front end, and they're **public**, because they end up in the JavaScript bundle. Never put secrets there.

## Recommended monorepo layout

```text
notes-app/
├── package.json        ← root scripts: dev, build, start
├── client/             ← Vite + React
│   ├── package.json
│   └── src/
├── server/             ← Express API
│   ├── package.json
│   └── src/
└── README.md
```

```json package.json
{
  "scripts": {
    "dev": "concurrently \"npm run dev --prefix server\" \"npm run dev --prefix client\"",
    "build": "npm install --prefix client && npm run build --prefix client && npm install --prefix server",
    "start": "npm start --prefix server"
  },
  "devDependencies": { "concurrently": "^9.0.0" }
}
```

:::exercise Ship it locally
Combine your React front end and Notes API into one monorepo. Make `npm run build && NODE_ENV=production npm start` serve the whole app from a single port. Refresh on `/notes/1` and confirm that it still works (that's the SPA fallback doing its job).
:::

```quiz
? Why is serving the React build from Express convenient?
+ Everything is on the same origin, so there's no CORS configuration and cookies work simply
- It makes React render faster
- Express compiles JSX
> One origin means far fewer moving parts.

? What is the SPA fallback route for?
- Serving API errors
+ Returning index.html for unknown paths so the client-side router can handle them on refresh
- Redirecting to the home page
> Without it, refreshing /notes/42 would give a 404 from the server.

? Is it safe to put a secret API key in a VITE_ environment variable?
- Yes, env variables are always secret
+ No, VITE_ variables are bundled into the public JavaScript
> Secrets stay on the server.
```
