---
title: OAuth, OpenID Connect & SSO Pitfalls
minutes: 30
---

"Sign in with Google" and "Connect your GitHub account" run on **OAuth 2.0** and **OpenID Connect** (OIDC). The protocols are sound, but they're full of options, and every option is a chance to get it wrong. Bugs here often lead straight to account takeover.

## The authorization code flow, briefly

```text
 You (browser)            App (client)                 Provider (Google)
     │  click "Sign in"       │                                │
     │───────────────────────▶│                                │
     │  302 to provider: client_id, redirect_uri, state, code_challenge
     │◀───────────────────────│                                │
     │  log in, approve ─────────────────────────────────────▶ │
     │  302 to redirect_uri?code=abc&state=xyz ◀───────────────│
     │───────────────────────▶│                                │
     │                        │  POST /token code, secret, verifier
     │                        │───────────────────────────────▶│
     │                        │  access_token, id_token  ◀─────│
     │  logged in             │                                │
```

- **OAuth** is about *authorization*: letting an app access an API on your behalf (an **access token**).
- **OpenID Connect** adds *authentication*: who you are (an **ID token**, a signed JWT with your identity).

## The classic bugs

### 1. Redirect URI not validated exactly

The provider sends the `code` to `redirect_uri`. If the provider (or a custom auth server) accepts loosely matching URIs, the attacker crafts a login link that sends the victim's code to them:

```text
https://auth.example/authorize?client_id=app&redirect_uri=https://app.example.evil.net/cb
https://auth.example/authorize?client_id=app&redirect_uri=https://app.example/cb/../open-redirect?to=evil.example
```

**Fix:** exact string matching of registered redirect URIs. No wildcards, no prefix matching. And an open redirect anywhere on your domain can turn a "valid" redirect URI into a leak.

### 2. Missing or unchecked `state` (login CSRF)

`state` is a random value tied to the user's session, checked when the code comes back. Without it, an attacker can finish **their own** login flow in the victim's browser, so the victim is silently logged in to the **attacker's** account (and then saves their card details to it), or the attacker's social account gets linked to the victim's profile, giving the attacker a way in forever.

### 3. No PKCE

**PKCE** (Proof Key for Code Exchange) binds the code to the browser that started the flow: the app sends a hash of a secret `code_verifier` at the start, and must present the verifier to redeem the code. A stolen code is useless without it. Use PKCE for **every** client, including server-side ones. OAuth 2.1 makes it mandatory.

### 4. The implicit flow

The old implicit flow (`response_type=token`) put the access token directly in the URL fragment, where it leaked through history, referrers and browser extensions. It's deprecated: use the code flow with PKCE, even in single-page apps.

### 5. Trusting the wrong claim

```js
// ❌ Identifying users by email from the provider
const user = await db.findUserByEmail(idToken.email);
```

Some providers let users set any email, or don't verify it. An attacker registers on a lax provider with `victim@company.com` and signs in to the victim's existing account. **Identify users by the pair (issuer, `sub`)**, the provider's stable user id. If you link accounts by email at all, require `email_verified: true` from a provider you trust for that domain.

### 6. Not validating the ID token

An ID token must be checked: signature (with the provider's published keys), `iss` (the expected issuer), `aud` (**your** client id; a token issued to another app must be rejected), `exp`, and the `nonce` you sent. Use the provider's SDK or a certified library; never decode a JWT and trust it without verification. (You'll forge JWTs in the next module.)

### 7. Scope and token handling

- Ask for the **least scope** you need. A "sign in" that requests access to the user's whole mailbox is a liability.
- Keep access and refresh tokens on the server. Never put a client secret in front-end or mobile code: it's public the moment you ship it.

## SAML and enterprise SSO

Large companies often use **SAML**, an older XML-based protocol. It's notorious for XML signature bugs: signature wrapping (moving the signed part so the app reads an unsigned part), comments that change how a username is parsed (`admin<!---->@evil.example`), and apps that don't check that a signature exists at all. If you must implement SAML, use a well-maintained library and keep it updated; never parse assertions yourself.

:::tip Testing an OAuth login
Capture the whole flow in your proxy. Then: change `redirect_uri` (subdomains, paths, `../`, other domains); remove or reuse `state`; replay a used `code`; check whether PKCE is required (drop `code_challenge`); look for tokens in URLs, logs or the `Referer`; and try linking a social account whose email matches someone else's.
:::

```quiz
? What does the state parameter protect against?
+ CSRF on the login flow: an attacker completing their own OAuth login in the victim's browser
- Stolen passwords
- Expired tokens
> state ties the callback to the session that started the flow.

? An app logs users in by matching the email in the provider's ID token to an existing account. What's the risk?
- None, emails are unique
+ An attacker who can set an unverified email on some provider can sign in to another user's account
- The email might be too long
> Identify users by issuer + sub, and only trust verified emails from providers authoritative for them.

? What does PKCE do?
- Encrypts the access token
+ Binds the authorization code to the client that started the flow, so a stolen code can't be redeemed
- Replaces the state parameter
> Only the holder of the original code_verifier can exchange the code.
```
