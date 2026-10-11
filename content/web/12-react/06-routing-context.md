---
title: Routing, Context & App Structure
minutes: 30
---

Real apps have several pages: `/login`, `/notes`, `/notes/42`. A **router** maps URLs to components without full page reloads. And **context** shares app-wide data, like the current user, without passing props through every layer.

## React Router

```bash
npm install react-router
```

```jsx src/main.jsx
import { BrowserRouter } from 'react-router';

createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <App />
  </BrowserRouter>,
);
```

```jsx src/App.jsx
import { Routes, Route, Link, NavLink } from 'react-router';

export default function App() {
  return (
    <>
      <nav>
        <NavLink to="/">Home</NavLink>        {/* NavLink adds an "active" class automatically */}
        <NavLink to="/notes">Notes</NavLink>
      </nav>

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/notes" element={<NotesPage />} />
        <Route path="/notes/:id" element={<NoteDetail />} />
        <Route path="/login" element={<Login />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  );
}
```

Use `<Link to="…">`, not `<a href>`, for internal links. It changes the URL without reloading the page.

### URL params and navigation

```jsx
import { useParams, useNavigate, useSearchParams } from 'react-router';

function NoteDetail() {
  const { id } = useParams();                    // /notes/42 → '42'
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();   // ?tag=work

  async function handleDelete() {
    await deleteNote(id);
    navigate('/notes');                          // redirect in code
  }
  // …
}
```

## Context: sharing global data

```jsx src/auth/AuthContext.jsx
import { createContext, useContext, useEffect, useState } from 'react';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/auth/me', { credentials: 'include' })
      .then((r) => (r.ok ? r.json() : null))
      .then(setUser)
      .finally(() => setLoading(false));
  }, []);

  async function login(email, password) {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ email, password }),
    });
    if (!res.ok) throw new Error((await res.json()).error);
    setUser(await res.json());
  }

  async function logout() {
    await fetch('/api/auth/logout', { method: 'POST', credentials: 'include' });
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
```

Any component can now call `const { user, logout } = useAuth();`.

### Protected routes

```jsx
import { Navigate } from 'react-router';

function RequireAuth({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <p>Loading…</p>;
  if (!user) return <Navigate to="/login" replace />;
  return children;
}

<Route path="/notes" element={<RequireAuth><NotesPage /></RequireAuth>} />
```

:::warning Front-end guards are UX, not security
Hiding routes stops users seeing pages they can't use. The **real** protection is your API checking the session on every request, which you built in the Auth module.
:::

## Talking to your API in development

Your React app runs on `localhost:5173` and your API on `localhost:3000`. Vite's **proxy** forwards `/api` requests to the API, so the browser sees them as same-origin: no CORS problems, and cookies just work:

```js vite.config.js
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': 'http://localhost:3000',
    },
  },
});
```

## A scalable folder structure

```text
src/
├── main.jsx
├── App.jsx            ← routes
├── api/               ← fetch functions: notesApi.js, authApi.js
├── auth/              ← AuthContext, RequireAuth
├── components/        ← reusable UI: Button, Modal, Spinner
├── pages/             ← one component per route: NotesPage, LoginPage
├── hooks/             ← custom hooks: useFetch, useDebounce
└── styles/
```

Keep `fetch` calls in `api/` modules, so components never build URLs or headers themselves:

```js src/api/notesApi.js
async function request(path, options = {}) {
  const res = await fetch(`/api${path}`, {
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  if (res.status === 204) return null;
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
  return data;
}

export const listNotes = (params = '') => request(`/notes${params}`);
export const createNote = (note) => request('/notes', { method: 'POST', body: JSON.stringify(note) });
export const updateNote = (id, data) => request(`/notes/${id}`, { method: 'PATCH', body: JSON.stringify(data) });
export const deleteNote = (id) => request(`/notes/${id}`, { method: 'DELETE' });
```

## What else is out there

- **Frameworks:** [Next.js](https://nextjs.org) and React Router's framework mode add server rendering, file-based routing and data loading. Learn them after plain React.
- **Styling:** CSS Modules (built into Vite), Tailwind CSS.
- **TypeScript:** JavaScript with types. Highly recommended as your next step (see the final module).

```quiz
? Why use <Link> instead of <a href> for internal navigation?
+ It changes the URL without a full page reload, so app state is kept
- <a> doesn't work in React
- Link is required for SEO
> Single-page apps swap components instead of reloading.

? How do you read :id from the URL /notes/:id?
- props.id
+ const { id } = useParams()
- window.location.id
> useParams returns all the URL parameters as an object.

? What problem does Context solve?
+ Passing data deep into the tree without threading props through every level
- Making components render faster
- Fetching data from APIs
> It's ideal for global things like the current user, the theme or the language.
```
