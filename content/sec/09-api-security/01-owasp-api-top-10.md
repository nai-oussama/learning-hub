---
title: The OWASP API Security Top 10
minutes: 25
---

Modern apps are mostly APIs: a single-page front end, a mobile app, partners and internal services, all calling the same endpoints. APIs expose the data model directly, so their bugs look a little different from classic web bugs. OWASP keeps a separate [API Security Top 10](https://owasp.org/API-Security/) for them.

## The list

| # | Risk | In one line |
| --- | --- | --- |
| API1 | **Broken Object Level Authorization** (BOLA) | IDOR, the API's number-one bug: `GET /api/orders/1040` |
| API2 | **Broken Authentication** | Weak tokens, no rate limit on login, JWT flaws |
| API3 | **Broken Object Property Level Authorization** | Returning fields the user shouldn't see (excessive data exposure) or accepting fields they shouldn't set (mass assignment) |
| API4 | **Unrestricted Resource Consumption** | No limits on page size, upload size, request rate, or expensive operations |
| API5 | **Broken Function Level Authorization** | A user calling admin functions: `DELETE /api/users/42` |
| API6 | **Unrestricted Access to Sensitive Business Flows** | Bots buying all the tickets, creating 10,000 accounts, scraping every price |
| API7 | **Server-Side Request Forgery** | URL parameters fetched by the server |
| API8 | **Security Misconfiguration** | Verbose errors, permissive CORS, debug endpoints, missing headers |
| API9 | **Improper Inventory Management** | Forgotten `v1` endpoints, staging APIs exposed, undocumented routes |
| API10 | **Unsafe Consumption of APIs** | Trusting data from third-party APIs as if it were your own |

You've already met 1, 2, 5 and 7. Here are the ones that are especially "API-shaped."

## API3: Too much data, both ways

Front ends often filter what to display, so developers return the whole object and let the client pick:

```http
GET /api/users/42/profile

{"id":42,"name":"Ana","avatar":"…",
 "email":"ana@shop.lab","phone":"+44…","passwordHash":"$2b$12$…","resetToken":"9f2c…","isAdmin":false}
```

The page shows a name and avatar. The API hands every viewer the email, phone, password hash and a live reset token. Always read the **raw** API response, not the page.

```js
// ✅ Explicit response shapes per audience
const publicProfile = (u) => ({ id: u.id, name: u.name, avatar: u.avatar });
res.json(publicProfile(user));
```

The write side is mass assignment (from the access control module): accepting fields like `isAdmin` in updates. Both are fixed by **explicit schemas for input and output**.

## API4: Unrestricted resource consumption

```text
GET /api/products?limit=1000000
GET /api/search?q=a*a*a*a*a*a*a*a*a*b         (a regex that takes forever)
POST /api/reports {"from":"1970-01-01","to":"2099-12-31"}
POST /api/sms/send-code   (each call costs you money)
```

Defend with: maximum page sizes, request body limits, timeouts on queries and outbound calls, rate limits per user and per IP, quotas on costly operations (SMS, email, AI calls, PDF generation), and pagination by cursor.

## API9: Inventory

Attackers love the API you forgot:

- `/api/v1/…` still running after `v2` added authorization checks
- `staging-api.example.com` pointing at production data, with debug on
- Swagger/OpenAPI docs at `/swagger`, `/api-docs`, `/openapi.json` listing every route, including "internal" ones
- Mobile app endpoints that the web app doesn't use (decompile the APK to find them)

Testing tip: when you find `/api/v2/users/42`, always try `/api/v1/users/42`, `/api/v3/…`, `/api/internal/…` and `/api/beta/…`.

## API10: Unsafe consumption

Data from a partner API, a webhook or a scraped site is still untrusted input. Validate it, encode it on output, don't follow its redirects blindly, and verify webhook signatures (Stripe, GitHub and others sign their webhooks; check the HMAC before trusting the body).

## How to test an API

1. **Get the map.** OpenAPI docs if they exist; otherwise the proxy history from using every feature, the front-end JavaScript, and the mobile app.
2. **Import it** into Burp, Postman or Bruno so every endpoint is one click away.
3. **For each endpoint, run the checklist:** no auth, another user's auth (BOLA), a lower role (BFLA), extra fields in the body (mass assignment), the full response (excessive exposure), large and negative values and huge limits (resource consumption), other HTTP methods and API versions.

```quiz
? A profile page shows a name, but the API response also includes the user's password hash. Which API risk is this?
- API1 BOLA
+ API3 Broken Object Property Level Authorization (excessive data exposure)
- API9 Improper Inventory Management
> The user may see the object, but not every property of it.

? You find /api/v2/accounts/42 is properly protected. What should you test next?
+ /api/v1/accounts/42 and other versions, which may lack the newer checks
- Nothing, the endpoint is secure
- Only the POST method
> Old API versions are often still deployed and still reachable.

? A sign-up endpoint sends an SMS code with no limit. Which risk applies most directly?
- SSRF
+ Unrestricted resource consumption: an attacker can run up your SMS bill or spam numbers
- Mass assignment
> Costly operations need rate limits and quotas.
```
