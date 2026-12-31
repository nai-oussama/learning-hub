---
title: Privilege Escalation & Mass Assignment
minutes: 25
---

Horizontal access control is "you can't touch other users' things." **Vertical** access control is "you can't do things above your role": a customer can't use admin functions, a viewer can't edit, a free user can't use paid features. Breaking it is **privilege escalation**.

## Hidden isn't protected

```text
GET /admin                       → 302 to /login (good)
GET /admin/api/users             → 200 OK, the full user list
POST /admin/api/users/42/role    → 200 OK
```

The admin **page** checks the role; the admin **API** it calls doesn't. This is the most common vertical bug, and it's found by:

- Reading the front-end JavaScript bundle for routes the menu doesn't show (`/admin`, `/internal`, `/debug`, `/api/v1/…`).
- Using an admin account in a test environment (or the app's demo), recording its requests, then replaying them as a normal user.
- Guessing: `/api/users` exists, so try `/api/admin/users`, `/api/users?all=true`, `/api/internal/users`.

```js
// ✅ Role checks on the server, on every route, failing closed
const requireRole = (...roles) => (req, res, next) =>
  roles.includes(req.user?.role) ? next() : res.sendStatus(403);

const admin = express.Router();
admin.use(requireLogin, requireRole('admin'));   // the whole router: nothing can be forgotten
admin.get('/users', listUsers);
admin.post('/users/:id/role', setRole);
app.use('/admin/api', admin);
```

## Client-side role checks

```js
// ❌ The front end decides what the user is allowed to do
if (user.role === 'admin') showDeleteButton();
// or: localStorage.isAdmin = "true"   /   Cookie: role=user
```

UI checks are for hiding buttons. The server must check again on every request. If you see a role or permission in a cookie, `localStorage`, a hidden field or an unsigned token, change it and see what the server trusts.

## Mass assignment

Frameworks make it easy to copy a whole request body into a database record. Too easy:

```js
// ❌ Every field the client sends is written to the user row
app.patch('/api/me', requireLogin, async (req, res) => {
  await User.update(req.body, { where: { id: req.user.id } });
  res.json(await User.findByPk(req.user.id));
});
```

The profile form only sends `name` and `bio`. The attacker sends:

```json
{ "name": "Ana", "role": "admin", "isVerified": true, "credits": 999999, "orgId": 1 }
```

```playground Mass assignment
--- js
const user = { id: 2, name: 'Ana', bio: '', role: 'user', credits: 10, email_verified: false };

// ❌ Spread the whole body into the record
const updateVulnerable = (body) => Object.assign({ ...user }, body);

// ✅ Copy only the fields this endpoint is meant to change
const EDITABLE = ['name', 'bio'];
const updateFixed = (body) => ({ ...user, ...Object.fromEntries(EDITABLE.filter((k) => k in body).map((k) => [k, body[k]])) });

const attackerBody = { name: 'Ana', role: 'admin', credits: 999999, email_verified: true };
console.log('vulnerable:', updateVulnerable(attackerBody));
console.log('fixed:     ', updateFixed(attackerBody));
```

How to find it: look at what the API **returns** (the full object often reveals field names like `role`, `is_admin`, `plan`), then send those fields back in updates. Also try them on **registration**, which often uses the same model.

How to fix it: **allowlist** the fields each endpoint may set, with a schema (`z.object({ name: z.string().max(80), bio: z.string().max(500) }).strict()`), DTOs, Rails' `params.require(:user).permit(:name, :bio)`, or Django forms with explicit `fields`. Never use a blocklist; new sensitive columns get added later.

## Other escalation paths

- **Parameter-based roles:** `?admin=true`, `"debug": 1`, `X-Original-URL: /admin` (some proxies route by that header while the app checks the original path).
- **Path normalization tricks:** the proxy blocks `/admin`, but `/ADMIN`, `/admin/`, `/admin;x`, `//admin` or `/%61dmin` reach the same route in the app.
- **Multi-step processes:** step 1 checks the role, step 3 (the one that does the work) doesn't.
- **Multi-tenant bugs:** a user in organization A adds `orgId: B` to a request and acts inside B.
- **Invites and roles:** inviting yourself as an owner, or accepting an invite meant for someone else.

:::exercise Juice Shop escalation
Solve **Admin Section** (★★), **Admin Registration** (★★★: mass assignment at signup) and **View Basket** (★★: horizontal). For each, write the one-line fix in the server code.
:::

```quiz
? The admin page redirects normal users to /login, but its API endpoints return data to anyone logged in. What's wrong?
+ Authorization is only enforced on the page, not on the API routes it calls
- Nothing, the page is protected
- The redirect should be a 404
> Every route enforces its own access control. The UI is just one client.

? What's the most robust fix for mass assignment?
- Delete "role" from req.body before saving
+ An allowlist (schema or DTO) of exactly the fields each endpoint may change
- Hide the role field in the API response
> Blocklists miss fields added in the future. Allowlists don't.

? A cookie contains role=user. What should you test?
+ Change it to admin and see whether the server trusts it
- Nothing, cookies are secure
- Delete the cookie
> If the server makes decisions from a value the client can edit, the client decides.
```
