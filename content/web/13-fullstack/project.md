---
title: Capstone: Your Own Full-Stack App
difficulty: Advanced
time: 30–60 hours
summary: Plan, design, build, test and deploy an original full-stack application from scratch. This is your flagship portfolio project.
---

This is it: the project that proves you're a full-stack developer. You choose the idea, and you own every decision. Take your time and do it properly. This is the project you'll talk about in interviews.

## Choose an idea

Pick something **you or someone you know would actually use**. Some starting points:

- **Habit tracker:** daily check-ins, streaks, a calendar heatmap and stats charts
- **Book club / reading tracker:** shelves, progress, reviews, and shared lists between friends
- **Event planner:** create events, invite people with a link, RSVPs, comments
- **Job application tracker:** a kanban board of applications, notes, reminders and stats
- **Local business booking:** services, time slots, bookings, and an admin dashboard
- **Recipe manager:** recipes with scalable ingredients, meal plans and an auto-generated shopping list

## Phase 1: Plan (don't skip this!)

- [ ] Write a one-paragraph **pitch**: who it's for and what problem it solves
- [ ] List **user stories** ("As a user, I can… so that…"). Mark them as MVP (must-have) or later
- [ ] Sketch **wireframes** of each page (paper or [Excalidraw](https://excalidraw.com))
- [ ] Design the **database schema** (tables, relationships, constraints)
- [ ] Plan the **API endpoints** (method, path, auth, request and response bodies)
- [ ] Create a GitHub repo and a **project board** (GitHub Projects) with issues for each user story

## Phase 2: Build the MVP

### Back end
- [ ] Express API with a layered structure (routes, controllers, services) and centralized error handling
- [ ] A SQL database with at least **3 related tables** (including a one-to-many relationship)
- [ ] Authentication (hashed passwords, secure cookies) and **per-user authorization** on every resource
- [ ] Zod validation on all input, and parameterized queries only

### Front end
- [ ] React + React Router, with at least 4 pages, an auth context and protected routes
- [ ] Full CRUD for your main resource, with loading, error and empty states everywhere
- [ ] A responsive, accessible design, with a consistent look built on CSS variables
- [ ] At least one "wow" feature: search/filter, charts, drag and drop, file upload, real-time updates, a public share link…

## Phase 3: Quality & ship

- [ ] Tests: unit tests for business logic, and API integration tests that include the auth/IDOR rules
- [ ] A GitHub Actions workflow runs the tests on every push
- [ ] Deployed to a public URL with a persistent database
- [ ] Seed data or a **demo account** (put the credentials in the README) so reviewers can try it instantly
- [ ] A great README: pitch, screenshots or GIF, live link, features, tech stack, architecture diagram, local setup steps, and what you'd do next
- [ ] Lighthouse: Accessibility 90+ and Best Practices 90+
- [ ] Added to your portfolio site as the featured project

## Working tips

:::tip Build in vertical slices
Don't build the entire back end and then the entire front end. Build **one feature end to end** (database → API → UI), get it working and deployed, then start the next. Deploy early. Day 1 isn't too soon.
:::

:::tip When you get stuck
1. Read the error message carefully. 2. Isolate the problem in the smallest example you can. 3. Search for the exact error text. 4. Check the official docs. 5. Explain it out loud (to a rubber duck). 6. Ask for help with a clear question: what you expected, what happened, and what you tried.
:::

:::tip Scope ruthlessly
A finished, polished small app beats an ambitious unfinished one every time. Ship the MVP first, then add features from your "later" list.
:::

## Stretch goals

- [ ] TypeScript on the front end and back end
- [ ] Real-time features with WebSockets (Socket.IO)
- [ ] Image uploads to cloud storage (Cloudinary, S3)
- [ ] Email notifications
- [ ] An end-to-end test suite with Playwright
- [ ] Docker Compose for local development

**Congratulations on reaching the end of the path. Now go build! 🚀**
