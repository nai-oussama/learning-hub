---
title: Access Control Assessment
difficulty: Advanced
time: 8–12 hours
summary: Audit a multi-user, multi-role app for IDOR, privilege escalation, mass assignment and race conditions, then fix it with centralized authorization and automated access-control tests.
---

Access control bugs are the most common serious findings in real assessments. In this lab you'll test a multi-tenant app systematically, the way professionals do, and then make the fixes hard to regress.

## Part 1: Practice

- [ ] Juice Shop: **View Basket**, **Manipulate Basket**, **Admin Section**, **Admin Registration**, **Forged Review**, **Payback Time** (negative quantity)
- [ ] PortSwigger: three **Access control** labs, including "User ID controlled by request parameter with password disclosure"
- [ ] PortSwigger: the **Race conditions** lab "Limit overrun race conditions"

## Part 2: Assess the team-notes app

Build (or extend your Notes API into) a small multi-tenant app:

- Organizations, each with users in roles `owner`, `editor`, `viewer`
- Notes belong to an organization; viewers can read, editors can write, owners can manage members
- A one-time "welcome credit" coupon per organization
- An admin API under `/api/admin` for site staff

Deliberately leave in: one IDOR on note reads, one missing check on note **deletes**, a `PATCH /api/me` with mass assignment, an `/api/admin` route that only checks login, an org invite that accepts a `role` from the body, and a coupon redemption with a check-then-act race.

Then, testing it **as if you didn't know** where the bugs are:

- [ ] Create a test matrix: every endpoint × every role (anonymous, viewer, editor, owner, other-org user, admin) × expected result
- [ ] Use Burp with Autorize (or a script) to replay requests across roles, and record every mismatch
- [ ] Exploit the race with Burp's parallel send and redeem the coupon more than once
- [ ] Write each finding up with severity (use the CVSS calculator at [first.org](https://www.first.org/cvss/calculator/4.0))

## Part 3: Fix structurally

- [ ] A single authorization module (`can(user, action, resource)`) used by every route, failing closed
- [ ] Queries scoped through the organization and user, never by bare id
- [ ] Schemas with explicit allowed fields for every write endpoint
- [ ] An atomic coupon redemption with a unique constraint
- [ ] An automated test generated from your Part 2 matrix that checks **every** cell, so a new endpoint without a policy fails the build

## Stretch goals

- [ ] Add Postgres row-level security as a second layer and show that a query missing its `WHERE` still returns only the tenant's rows
- [ ] Write an "access control" section for the project README explaining the model to future contributors
