---
title: Attacking JSON Web Tokens
minutes: 30
---

A **JSON Web Token** is three Base64URL-encoded parts joined by dots: a **header**, a **payload** of claims, and a **signature**. The server trusts the payload because the signature proves the server made it. Every JWT attack is a way of making the server accept a payload it didn't sign.

```text
eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9 . eyJzdWIiOiI0MiIsInJvbGUiOiJ1c2VyIn0 . 3q2K…signature
        {"alg":"HS256","typ":"JWT"}              {"sub":"42","role":"user"}
```

:::warning A JWT is not encrypted
Anyone can decode the payload. Never put secrets or sensitive personal data in it.
:::

## Attack 1: `alg: none`

The JWT standard includes an "unsecured" algorithm, `none`, with an empty signature. Libraries that take the algorithm from the token's own header, and allow `none`, accept anything:

```text
{"alg":"none","typ":"JWT"} . {"sub":"1","role":"admin"} .
```

Variations get past naive filters: `None`, `NONE`, `nOnE`.

## Attack 2: Weak HMAC secrets

`HS256` signs with a shared secret. If the secret is `secret`, `changeme`, the app's name, or anything from a wordlist, an attacker can test guesses offline, as fast as their hardware allows, with no requests to the server at all:

```bash
hashcat -m 16500 token.txt rockyou.txt     # or: jwt_tool <token> -C -d wordlist.txt
```

Once they have the secret, they can sign any token they want.

```playground Forge and crack JWTs
--- js
const enc = new TextEncoder();
const b64u = (s) => btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unb64u = (s) => atob(s.replace(/-/g, '+').replace(/_/g, '/'));
async function hmac(secret, data) {
  const k = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return b64u(String.fromCharCode(...new Uint8Array(await crypto.subtle.sign('HMAC', k, enc.encode(data)))));
}
async function sign(payload, secret) {
  const data = b64u(JSON.stringify({ alg: 'HS256', typ: 'JWT' })) + '.' + b64u(JSON.stringify(payload));
  return data + '.' + await hmac(secret, data);
}

// ❌ A vulnerable verifier: trusts the token's own "alg" header
async function verifyBad(token, secret) {
  const [h, p, s] = token.split('.');
  const { alg } = JSON.parse(unb64u(h));
  if (alg.toLowerCase() === 'none') return JSON.parse(unb64u(p));
  if (await hmac(secret, h + '.' + p) === s) return JSON.parse(unb64u(p));
  throw new Error('bad signature');
}

(async () => {
  const SERVER_SECRET = 'summer2026';          // a weak secret
  const mine = await sign({ sub: '42', role: 'user' }, SERVER_SECRET);
  console.log('My real token:', mine);

  // Attack 1: alg none
  const none = b64u(JSON.stringify({ alg: 'NoNe', typ: 'JWT' })) + '.' + b64u(JSON.stringify({ sub: '1', role: 'admin' })) + '.';
  console.log('alg:none accepted as', await verifyBad(none, SERVER_SECRET));

  // Attack 2: crack the secret offline with a wordlist, then sign anything
  const [h, p, s] = mine.split('.');
  for (const guess of ['secret', 'password', 'changeme', 'jwt-secret', 'summer2026', 'admin']) {
    if (await hmac(guess, h + '.' + p) === s) {
      console.log(`Cracked the secret: "${guess}"`);
      console.log('Forged admin token accepted as', await verifyBad(await sign({ sub: '1', role: 'admin' }, guess), SERVER_SECRET));
      break;
    }
  }
})();
```

## Attack 3: Algorithm confusion (RS256 → HS256)

With `RS256`, the server signs with a **private** key and verifies with a **public** key (which is, by definition, public, often at `/.well-known/jwks.json`). If the verifier takes the algorithm from the token, an attacker sends a token with `"alg":"HS256"` signed using the **public key as the HMAC secret**. The library runs `HMAC(publicKey, data)`, it matches, and the forged token is accepted.

## Attack 4: Header-controlled keys

The header can tell the server *which key* to use. If the server trusts that blindly:

- `jwk`: the token embeds its own public key. Sign with your key, embed your key.
- `jku` / `x5u`: a URL to fetch keys from. Point it at your server.
- `kid`: a key id, sometimes used in a file path (`../../dev/null` → an empty key) or a SQL query (`' UNION SELECT 'mykey'--`).

## Attack 5: Claims that aren't checked

Even with a perfect signature check, apps forget to validate the claims:

- `exp` ignored: tokens live forever.
- `aud` ignored: a token issued for *another* service by the same identity provider works here too.
- `iss` ignored: tokens from a different issuer accepted.
- No revocation: a logged-out or banned user's token keeps working until it expires.

## Verifying correctly

```js
import { jwtVerify, createRemoteJWKSet } from 'jose';

const JWKS = createRemoteJWKSet(new URL('https://auth.example.com/.well-known/jwks.json'));

const { payload } = await jwtVerify(token, JWKS, {
  algorithms: ['RS256'],                  // ✅ pinned: never taken from the token
  issuer: 'https://auth.example.com',     // ✅
  audience: 'api.example.com',            // ✅
  maxTokenAge: '15m',                     // ✅ in addition to exp
});
```

- **Pin the algorithm(s)** in your code.
- Use a **long random secret** (32+ bytes) for HS256, or asymmetric keys.
- Ignore `jwk`, `jku` and `x5u` headers unless you have a strict allowlist; validate `kid` against known keys.
- Check `exp`, `nbf`, `iss` and `aud`. Keep access tokens short-lived (minutes) and use refresh tokens, which can be revoked server-side.

:::exercise Juice Shop JWTs
Decode your Juice Shop token. Then solve **Forged Signed JWT** or **Unsigned JWT** (★★★★–★★★★★). Use [jwt_tool](https://github.com/ticarpi/jwt_tool) to run its automatic tests (`-M at`) against an endpoint that requires the token, and read what each test tried.
:::

```quiz
? Why does the "alg: none" attack work on some servers?
+ The verifier takes the algorithm from the attacker-controlled token header and accepts unsigned tokens
- The none algorithm is a weak hash
- The server's secret is empty
> Always pin the allowed algorithms on the server.

? How can an attacker find a weak HS256 secret without alerting the server?
- By sending many login requests
+ By testing wordlist guesses offline against a token they already have
- They can't
> Any token they've been issued is enough to check guesses with no further requests.

? In the RS256 → HS256 confusion attack, what does the attacker use as the HMAC secret?
- The private key
+ The server's public key
- An empty string
> The public key is public, so if the server accepts HS256, it'll verify an HMAC made with it.
```
