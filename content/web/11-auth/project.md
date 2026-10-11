---
title: Multi-User Notes API with Authentication
difficulty: Advanced
time: 8–12 hours
summary: Add registration, login, logout and per-user data to your Notes API, with hashed passwords, secure cookies, ownership checks and rate limiting.
---

Turn your Notes API into a secure, multi-user service. Each user only ever sees their own notes. This API is the back end for your React app in the next module.

## Endpoints

| Method | Path | Auth | Description |
| --- | --- | --- | --- |
| `POST` | `/api/auth/register` | – | Create an account, then log in |
| `POST` | `/api/auth/login` | – | Log in (sets an httpOnly cookie) |
| `POST` | `/api/auth/logout` | ✅ | Log out |
| `GET` | `/api/auth/me` | ✅ | The current user |
| `*` | `/api/notes…` | ✅ | The same as before, but scoped to the current user |
| `GET` | `/api/admin/users` | ✅ admin | List users with their note counts |

## Requirements

### Accounts
- [ ] A `users` table with a unique email (case-insensitive), `password_hash`, `role` and `created_at`
- [ ] Passwords hashed with bcrypt (cost 12). The hash never appears in any response
- [ ] Registration is validated with Zod (valid email, password of 8 to 128 characters)
- [ ] Login returns a generic error message, and logout clears the session or cookie

### Sessions
- [ ] Either `express-session` **or** a JWT in a cookie. Explain your choice in the README
- [ ] Cookies are `HttpOnly`, `SameSite=Lax`, and `Secure` in production
- [ ] Secrets come from `.env`

### Authorization
- [ ] `notes.user_id` is a foreign key to `users.id`, with `ON DELETE CASCADE`
- [ ] **Every** notes query is scoped with `AND user_id = ?`
- [ ] The owner always comes from the session, never from the request body
- [ ] `requireAuth` and `requireRole('admin')` middleware

### Hardening
- [ ] `helmet`, CORS with an explicit origin allowlist and `credentials: true`
- [ ] Rate limiting on `/api/auth/login` and `/api/auth/register`
- [ ] A body size limit on `express.json`
- [ ] `npm audit` shows no high or critical issues

### Proof
- [ ] A `requests.http` file (or a collection) demonstrating the two-user IDOR test: user B can't read, update or delete user A's notes

## Stretch goals

- [ ] Change password (requires the current password)
- [ ] "Log out of all devices" (easy with sessions in the database; think about how you'd do it with JWTs)
- [ ] Email verification or password reset with time-limited tokens (use a tool like [Ethereal](https://ethereal.email) as a fake SMTP inbox)
- [ ] "Sign in with GitHub" using OAuth
