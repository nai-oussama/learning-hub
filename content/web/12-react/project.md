---
title: Notes App Front End (React)
difficulty: Advanced
time: 12–20 hours
summary: A complete React front end for your authenticated Notes API, with routing, auth context, CRUD, search, tags and polished loading and error states.
---

Build the user interface for the Notes API you've been developing since the Express module. When you're done, you'll have a real **full-stack application**.

## Pages

| Route | Page | Access |
| --- | --- | --- |
| `/login` | Login form | Public (redirect to `/notes` if already logged in) |
| `/register` | Sign-up form | Public |
| `/notes` | List of notes with search, tag filter and pagination | Logged in |
| `/notes/new` | Create a note | Logged in |
| `/notes/:id` | View and edit a note | Logged in |
| `*` | 404 page | – |

## Requirements

### Setup
- [ ] A Vite React project in a `client/` folder (your API lives in `server/`, in the same repo: a **monorepo**)
- [ ] A Vite proxy forwarding `/api` to the Express server
- [ ] React Router with the routes above, and a shared layout (navbar with the user's email and a Logout button)

### Auth
- [ ] `AuthContext` providing `user`, `loading`, `login`, `register` and `logout`
- [ ] On load, the app calls `/api/auth/me` to restore the session
- [ ] A `RequireAuth` wrapper for protected routes
- [ ] Login and register forms with validation, server error messages, and a disabled button while submitting

### Notes
- [ ] The list shows each note's title, a content preview, tags and its updated date. Pinned notes come first
- [ ] Search input (debounced) and tag filter chips, kept in the URL's query string (`?q=…&tag=…`), so refreshing keeps them
- [ ] Pagination controls
- [ ] Create and edit forms (title, content, tags as comma-separated text or chip input)
- [ ] Delete asks for confirmation, then removes the note from the UI
- [ ] Pin and unpin toggle

### Quality
- [ ] All API calls live in `src/api/`. Components never call `fetch` directly
- [ ] Every data view handles **loading, error and empty** states
- [ ] Responsive layout that works from 375px wide upward
- [ ] Accessible: labeled inputs, keyboard-usable, visible focus, buttons for actions
- [ ] No React warnings in the console (missing keys, and so on)

## Hints

:::tip Run both servers with one command
In the root `package.json`:
```json
"scripts": {
  "dev": "npm run dev --prefix server & npm run dev --prefix client"
}
```
Or use the `concurrently` package for nicer output that also works on Windows.
:::

:::tip Optimistic updates
For instant-feeling UIs, update the state first (for example, toggling `pinned`), then call the API. Roll back and show an error if the request fails.
:::

## Stretch goals

- [ ] Markdown rendering for note content (with a sanitizer!)
- [ ] Dark mode via CSS variables and a context
- [ ] Keyboard shortcuts: `n` for a new note, `/` to focus search
- [ ] Use TanStack Query for data fetching and caching
- [ ] Rewrite it in TypeScript
