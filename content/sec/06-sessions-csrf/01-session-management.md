---
title: Session Management Done Right
minutes: 20
---

In the fundamentals module you met cookies and their flags. This lesson is about the whole **life** of a session: how it starts, how it's checked, how it ends, and where each stage goes wrong.

## Server-side sessions vs. stateless tokens

| | Server-side session | Stateless token (JWT) |
| --- | --- | --- |
| The cookie holds | A random id | The data itself, signed |
| The server stores | The session (in Redis, a database…) | Nothing |
| Log out / revoke instantly | ✅ Delete the row | ❌ Hard: the token stays valid until it expires |
| Change a user's role mid-session | ✅ Immediate | ❌ Not until a new token is issued |
| Scales without shared storage | Needs a shared store | ✅ |

For a typical web app with its own back end, **server-side sessions are the simpler and safer default**. Stateless tokens solve a real problem (many services verifying identity without a shared database) and bring real problems with them (revocation, which you'll see in the next lesson).

## The session lifecycle

```js
// express-session, configured carefully
import session from 'express-session';
import RedisStore from 'connect-redis';

app.use(session({
  store: new RedisStore({ client: redis }),
  secret: process.env.SESSION_SECRET,            // signs the cookie; from the environment
  name: 'sid',                                    // don't advertise "connect.sid"
  resave: false,
  saveUninitialized: false,                       // no session until there's something to store
  cookie: { httpOnly: true, secure: true, sameSite: 'lax', maxAge: 8 * 60 * 60 * 1000 },
  rolling: true,                                  // idle timeout: renewed on activity
}));

app.post('/login', async (req, res, next) => {
  const user = await verifyCredentials(req.body);
  if (!user) return res.status(401).json({ error: 'Invalid email or password' });
  req.session.regenerate((err) => {               // ✅ new id on login: no fixation
    if (err) return next(err);
    req.session.userId = user.id;
    req.session.createdAt = Date.now();           // for an absolute timeout
    res.json({ ok: true });
  });
});

app.post('/logout', (req, res) => {
  req.session.destroy(() => {                     // ✅ deleted on the server
    res.clearCookie('sid').json({ ok: true });
  });
});
```

| Stage | Get it right | Common bug |
| --- | --- | --- |
| Creation | Random id from a CSPRNG | Predictable ids, ids in URLs (`;jsessionid=`) that leak through `Referer` and logs |
| Login | **Regenerate** the id | Session fixation |
| Privilege change | Regenerate again (sudo mode, role change, MFA completed) | Same |
| Each request | Look up the session; check absolute and idle timeouts | Sessions that never expire |
| Password change / reset | Revoke **all other** sessions | Attacker stays logged in |
| Logout | Destroy server-side, clear the cookie | Only the cookie is cleared; the old id still works |

## Re-authentication for sensitive actions

Even a valid session shouldn't be enough to change the email, password, MFA settings or payout bank account. Ask for the password (or a fresh MFA) again, or require a login within the last few minutes. It limits what a stolen session, an XSS payload, or someone at an unlocked laptop can do.

## Showing users their sessions

A "Where you're logged in" page, listing devices with *Log out* buttons and a *Log out everywhere* option, lets users spot and kill a stolen session. It's only possible with server-side sessions (or a token deny-list), which is another reason to prefer them.

## Testing checklist

- [ ] Session id changes on login and on privilege changes
- [ ] Logging out kills the id server-side (replay an old request)
- [ ] Changing the password kills other sessions (log in on two browsers)
- [ ] Idle and absolute timeouts actually exist
- [ ] The id never appears in a URL, a log, or a response body
- [ ] Sensitive actions ask for re-authentication
- [ ] Two sessions for the same user don't interfere in odd ways (race conditions on the session store)

```quiz
? What's the main advantage of server-side sessions over stateless JWTs for a typical web app?
+ Sessions can be revoked instantly, on logout, password change or compromise
- They're smaller
- They don't need cookies
> Deleting a session row ends it immediately. A JWT stays valid until it expires.

? A user changes their password because they suspect it was stolen. What should happen to their other sessions?
- Nothing
+ They should all be revoked, so an attacker who logged in with the old password is kicked out
- They should be extended
> Otherwise the attacker keeps access with the session they already have.

? Why ask for the password again before changing the account's email address?
+ It limits what a stolen session or an XSS payload can do on its own
- To check the user remembers it
- It's required by law
> Changing the email is the first step of a full account takeover.
```
