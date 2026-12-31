---
title: Logging, Monitoring & Incident Response
minutes: 20
---

Prevention eventually fails. What matters then is how fast you notice and how well you respond. The average breach goes undetected for months, usually discovered by someone outside the company. Good logging and monitoring turn that into hours.

## What to log

Log **security-relevant events**, with enough context to answer *who did what, to what, when, from where, and did it work*:

| Event | Why |
| --- | --- |
| Logins: success, failure, MFA challenges, lockouts | Credential stuffing, account takeover |
| Password, email and MFA changes; password resets | The steps of an account takeover |
| Access-control failures (403s) | Someone probing for IDOR and admin routes |
| Input validation failures at volume | Scanners, injection attempts |
| Admin actions, role and permission changes | Insider abuse, privilege escalation |
| Sensitive data exports and bulk reads | Data theft |
| API key and token creation and use | Persistence by an attacker |
| Rate-limit hits | Automated abuse |

```js
// Structured (JSON) logs: searchable, and immune to log injection through newlines
logger.info({
  event: 'auth.login.failed',
  userId: user?.id ?? null,
  emailHash: sha256(email.toLowerCase()),   // correlate without storing the email in plain text
  ip: req.ip,
  userAgent: req.get('user-agent'),
  reason: 'bad_password',
  requestId: req.id,
});
```

## What never to log

- Passwords (including failed attempts: they're often the real password with a typo, or a password for another site)
- Session ids, access and refresh tokens, API keys, `Authorization` and `Cookie` headers
- Full card numbers, CVVs, government ids, health data
- Reset and verification tokens, MFA codes

Configure your request logger to redact these fields, and test it. Logs are copied to many places (log services, backups, laptops) and are rarely protected as carefully as the database.

## Protect the logs themselves

- **Log injection:** if a username containing `\n2026-12-31 INFO admin login ok` is written to a plain-text log, the attacker writes fake log lines. Structured JSON logs encode newlines for you.
- **Integrity:** ship logs off the server quickly (an attacker with access will delete local logs), to append-only storage.
- **Retention:** long enough to investigate (many breaches are found months later), short enough to respect privacy law.

## Monitoring and alerting

Logs nobody reads don't help. Turn a few high-signal patterns into alerts:

- Many failed logins across many accounts from one IP or ASN (spraying), or for one account from many IPs (stuffing)
- A successful login from a new country immediately followed by an email or MFA change
- A burst of 403s or 404s from one user (enumeration)
- A user reading far more records than normal
- New admin accounts or API keys outside working hours
- WAF or CSP violation spikes

Start with a handful of alerts that are worth waking up for, and tune them until they rarely fire falsely; alert fatigue makes people ignore the real one.

## Incident response, in brief

When something does happen, a calm, rehearsed process beats heroics. The common phases (from NIST SP 800-61):

1. **Prepare:** know who's in charge, how to reach them, where the logs are, how to rotate every secret, and who must be notified (customers, regulators: GDPR gives you 72 hours).
2. **Detect and analyze:** confirm it's real; establish the scope and timeline from logs.
3. **Contain:** stop the bleeding: revoke sessions and keys, block the attacker, take a feature offline, patch.
4. **Eradicate and recover:** remove the attacker's access everywhere (backdoor accounts, keys, webhooks they created), restore clean systems, watch closely.
5. **Learn:** a blameless post-mortem: what happened, why our controls didn't stop or detect it sooner, and the concrete changes we'll make.

:::tip Write the runbook before you need it
A one-page "we've been breached" runbook, with names, phone numbers, and the commands to revoke all sessions and rotate each key, is worth more than any tool you could buy. Rehearse it once a year with a tabletop exercise: "it's Friday at 6 pm, and a researcher has emailed to say our user table is on a forum. Go."
:::

```quiz
? Which of these should never be written to logs?
- The user id of a failed login
+ The password typed in a failed login
- The client IP address
> Failed passwords are often real passwords with a typo, or passwords for other sites.

? Why use structured (JSON) logs?
+ They're easy to search and alert on, and newlines in user input can't forge fake log lines
- They're smaller
- They're encrypted
> Each field is encoded, so input can't break out of its field.

? A database password has leaked. In incident-response terms, rotating it is part of which phase?
- Preparation
+ Containment
- Lessons learned
> Containment limits further damage; eradication and recovery come after.
```
