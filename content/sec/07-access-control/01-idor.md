---
title: IDOR & Horizontal Access Control
minutes: 25
---

**Broken access control** is number one on the OWASP Top 10, and its most common form is beautifully simple. The app checks that you're *logged in*, but not that the thing you asked for is *yours*. Change an id in the request, get someone else's data. It's called an **IDOR**: insecure direct object reference.

## The bug

```js
// ❌ Authenticated, but not authorized
app.get('/api/invoices/:id', requireLogin, async (req, res) => {
  const invoice = await db.get('SELECT * FROM invoices WHERE id = ?', [req.params.id]);
  if (!invoice) return res.sendStatus(404);
  res.json(invoice);
});
```

Your invoice is 1041. You request 1040. You get your neighbor's name, address and purchase history. A script requests 1 through 100,000.

```js
// ✅ The query itself is scoped to the current user
app.get('/api/invoices/:id', requireLogin, async (req, res) => {
  const invoice = await db.get(
    'SELECT * FROM invoices WHERE id = ? AND user_id = ?', [req.params.id, req.session.userId]);
  if (!invoice) return res.sendStatus(404);     // same answer for "missing" and "not yours"
  res.json(invoice);
});
```

```playground Find the IDOR
--- js
// A fake API with two users. You're logged in as ana (user 2).
const invoices = {
  1040: { owner: 1, customer: 'Ben Okafor',  address: '12 Elm St', total: 312.0 },
  1041: { owner: 2, customer: 'Ana Silva',   address: '9 Oak Ave', total: 48.5 },
  1042: { owner: 1, customer: 'Ben Okafor',  address: '12 Elm St', total: 19.99 },
};
const session = { userId: 2 };

function getInvoiceVulnerable(id) { return invoices[id] ?? null; }
function getInvoiceFixed(id) { const inv = invoices[id]; return inv && inv.owner === session.userId ? inv : null; }

for (const id of [1040, 1041, 1042, 1043]) {
  console.log(`GET /api/invoices/${id}`, '\n   vulnerable →', JSON.stringify(getInvoiceVulnerable(id)), '\n   fixed      →', JSON.stringify(getInvoiceFixed(id)));
}
```

## IDORs hide in many places

Ids aren't always in the URL path. Look for references to objects **everywhere** a request carries them:

- Path: `/users/42/settings`
- Query: `?order_id=1041`, `?file=report-1041.pdf`
- Body: `{"addressId": 7, "orderId": 1041}`
- Headers and cookies: `X-User-Id: 42`, `account=42`
- Nested and indirect: an endpoint that takes *your* order id but a *different* address id; a share link that includes the owner's id
- Write operations: `PUT`, `PATCH`, `DELETE` on the same resource (often less protected than `GET`)
- Exports, downloads, attachments, images: `/uploads/invoices/1041.pdf` served straight from storage with no check
- GraphQL: `query { invoice(id: 1040) { … } }` and every nested object (covered in the API module)

## "But the ids are UUIDs"

Unguessable ids (UUIDv4) make IDORs harder to *exploit*, not *fixed*:

- Ids leak: in URLs shared in chats, in `Referer` headers, in other API responses ("list of collaborators"), in emails, in logs.
- Some "UUIDs" are time-based (v1) or sequential, and partly predictable.
- One endpoint that lists ids turns every other IDOR on the site into a full data leak.

Use random ids *and* authorization checks.

## Testing for IDOR the efficient way

Use **two accounts** (A and B), in two browsers or two Burp sessions:

1. As A, use every feature and collect every object id A owns.
2. As B, replay A's requests with B's session. Every success is a finding.
3. Also try with **no** session at all.
4. Don't forget writes: can B update or delete A's objects?

Burp extensions like **Autorize** do this automatically: browse as A, and it replays every request with B's cookies and flags the ones that succeed.

:::tip Prove impact without harming anyone
On authorized tests, demonstrate IDOR between **your own** two accounts. Never enumerate real users' data "to show the scale": one request between test accounts, plus "ids are sequential," is enough for a critical finding.
:::

## Fixing it structurally

Checking ownership by hand in every handler is how bugs happen; someone forgets one. Make the safe path the default:

- **Scope queries through the user.** `currentUser.invoices.find(id)` (Rails), `Invoice.objects.filter(owner=request.user).get(pk=id)` (Django), a repository method that always takes the user.
- **Centralize authorization** in a policy layer: `authorize(user, 'read', invoice)`, with libraries like CASL (JS), Pundit (Ruby) or django-guardian. Make it fail closed: no policy, no access.
- **Row-level security in the database** (Postgres RLS, Supabase): even a query that forgets the filter returns only the user's rows.
- **Test it:** for each endpoint, an automated test that user B gets a 404 on user A's object.

```quiz
? An endpoint checks that the user is logged in, then returns any order by id. What is this?
+ An IDOR: authentication without object-level authorization
- SQL injection
- CSRF
> Logged in only answers "who are you", not "is this yours".

? Do random UUIDs fix an IDOR?
- Yes, they can't be guessed
+ No, they make it harder to exploit, but ids leak in many places; the authorization check is still needed
- Only for GET requests
> Defense in depth, not a fix.

? What's the most efficient way to test a whole app for IDORs?
+ Two test accounts: replay every request from account A with account B's session
- Guess ids with a wordlist
- Read the JavaScript
> Every request that succeeds for the wrong account is a candidate finding.
```
