---
title: Sessions, Cookies & JWTs
minutes: 30
---

HTTP is **stateless**: every request arrives on its own, and the server doesn't remember the last one. After a user logs in, how does the server know who's making the *next* request? There are two common approaches.

## Cookies, briefly

A **cookie** is a small piece of data the server asks the browser to store. The browser then sends it back automatically with every request to that site.

```text
Response:  Set-Cookie: sid=abc123; HttpOnly; Secure; SameSite=Lax; Max-Age=604800
Later:     Cookie: sid=abc123
```

| Flag | Protects against |
| --- | --- |
| `HttpOnly` | JavaScript can't read the cookie, so an **XSS** attack can't steal it ✅ |
| `Secure` | The cookie is only sent over HTTPS |
| `SameSite=Lax` or `Strict` | The cookie isn't sent with most cross-site requests, which helps against **CSRF** |
| `Max-Age` / `Expires` | Sets when it expires |

## Option 1: server-side sessions

1. The user logs in, and the server creates a session record `{ id: 'abc123', userId: 7 }` in a store (memory, a database or Redis).
2. The server sends `Set-Cookie: sid=abc123` (a random, meaningless id).
3. Every later request carries the cookie, and the server looks up the session to find the user.

```bash
npm install express-session
```

```js
import session from 'express-session';

app.use(session({
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 1000 * 60 * 60 * 24 * 7,   // 7 days
  },
  // store: use a persistent store in production (the default memory store loses sessions on restart)
}));

// in login, after the password check:
req.session.regenerate((err) => {      // new session id on login, to prevent session fixation
  if (err) return next(err);
  req.session.userId = user.id;
  res.json({ id: user.id, email: user.email });
});

// logout
app.post('/api/auth/logout', (req, res) => {
  req.session.destroy(() => res.sendStatus(204));
});
```

✅ Easy to revoke (just delete the session) · ✅ the cookie reveals nothing · ❌ needs a session store

## Option 2: JSON Web Tokens (JWT)

A JWT is a **signed** token that contains data. The server doesn't store anything. It checks the signature to confirm it issued the token and that nobody has tampered with it.

```text
eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOjcsImV4cCI6MTcxMDQ…}.Q3Jz1x0…
└──── header ───────┘ └──── payload (readable!) ─┘ └ signature ┘
```

:::warning JWTs are signed, not encrypted
Anyone can decode the payload (try pasting one into [jwt.io](https://jwt.io)). Never put secrets in a JWT. A user id and a role are fine.
:::

```bash
npm install jsonwebtoken cookie-parser
```

```js
import jwt from 'jsonwebtoken';
import cookieParser from 'cookie-parser';

app.use(cookieParser());

// login: sign a token and store it in an httpOnly cookie
const token = jwt.sign({ sub: user.id }, process.env.JWT_SECRET, { expiresIn: '7d' });
res.cookie('token', token, {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax',
  maxAge: 7 * 24 * 60 * 60 * 1000,
});

// on later requests
function requireAuth(req, res, next) {
  const token = req.cookies.token;
  if (!token) return res.status(401).json({ error: 'Not logged in' });
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);  // throws if invalid or expired
    req.userId = payload.sub;
    next();
  } catch {
    res.status(401).json({ error: 'Session expired, please log in again' });
  }
}

// logout
res.clearCookie('token');
```

✅ No session store · ✅ works across several servers · ❌ hard to revoke before it expires · ❌ easy to misuse

### Where should the token live?

- **httpOnly cookie ✅**: JavaScript can't read it, so XSS can't steal it. This is the recommended choice for browser apps.
- **localStorage ⚠️**: any script on the page (including an injected one) can read it. It's common in tutorials, but riskier.
- **The `Authorization: Bearer <token>` header**: the standard choice for mobile apps and server-to-server APIs.

## Which should I use?

For a typical web app with its own front end and back end, **sessions with httpOnly cookies** are simple and secure. JWTs make sense when many services need to verify identity without sharing a session store, or for mobile and third-party API clients. Both are fine if you follow the rules above.

:::tip Generate strong secrets
```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```
Put the result in `.env` as `JWT_SECRET` or `SESSION_SECRET`.
:::

```quiz
? What does the HttpOnly cookie flag do?
+ Stops JavaScript from reading the cookie
- Only sends the cookie over HTTP, not HTTPS
- Makes the cookie expire when the tab closes
> That's why XSS can't steal HttpOnly cookies.

? Can anyone read the payload of a JWT?
+ Yes, it's only base64-encoded. The signature prevents tampering, not reading
- No, it's encrypted
- Only the server can
> Never put sensitive data in a JWT payload.

? Which is easier to revoke instantly (for example, "log out everywhere")?
+ Server-side sessions
- JWTs
> Delete the session record, and the cookie stops working immediately.
```
