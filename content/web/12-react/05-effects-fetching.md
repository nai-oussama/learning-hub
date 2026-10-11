---
title: Effects & Fetching Data
minutes: 30
---

Rendering should be **pure**: given the same props and state, a component returns the same JSX. But apps also need **side effects**: fetching data, timers, subscriptions, updating `document.title`. For those, React has `useEffect`.

## useEffect

```jsx
import { useEffect, useState } from 'react';

useEffect(() => {
  // runs AFTER the component renders
  document.title = `${count} new messages`;
}, [count]);   // ← dependency array: run again only when count changes
```

| Dependency array | When the effect runs |
| --- | --- |
| `[a, b]` | After the first render, and whenever `a` or `b` changes |
| `[]` | Once, after the first render |
| *(omitted)* | After **every** render (rarely what you want) |

## Cleanup

Return a function to clean up timers, listeners and subscriptions. React runs it before the effect runs again, and when the component unmounts:

```jsx
useEffect(() => {
  const id = setInterval(() => setSeconds((s) => s + 1), 1000);
  return () => clearInterval(id);   // cleanup
}, []);
```

:::note Why does my effect run twice?
In development, `<StrictMode>` deliberately mounts, unmounts and remounts components to help you find missing cleanups. It doesn't happen in production.
:::

## Fetching data

```jsx
function UserProfile({ userId }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError(null);

    fetch(`/api/users/${userId}`, { signal: controller.signal })
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then(setUser)
      .catch((err) => {
        if (err.name !== 'AbortError') setError(err.message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();   // cancel the request if userId changes or the component unmounts
  }, [userId]);

  if (loading) return <p>Loading…</p>;
  if (error) return <p className="error">{error}</p>;
  return <h2>{user.name}</h2>;
}
```

There are always three states to handle: **loading, error and success**.

## Custom hooks: reuse stateful logic

Any function whose name starts with `use` and that calls other hooks is a **custom hook**:

```jsx
function useFetch(url) {
  const [state, setState] = useState({ data: null, loading: true, error: null });

  useEffect(() => {
    const controller = new AbortController();
    setState({ data: null, loading: true, error: null });
    fetch(url, { signal: controller.signal })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(`HTTP ${r.status}`))))
      .then((data) => setState({ data, loading: false, error: null }))
      .catch((e) => e.name !== 'AbortError' && setState({ data: null, loading: false, error: e.message }));
    return () => controller.abort();
  }, [url]);

  return state;
}

// usage
const { data: posts, loading, error } = useFetch('/api/posts');
```

```playground Fetching with hooks
--- jsx
const { useState, useEffect } = React;

function useFetch(url) {
  const [state, setState] = useState({ data: null, loading: true, error: null });
  useEffect(() => {
    const controller = new AbortController();
    setState({ data: null, loading: true, error: null });
    fetch(url, { signal: controller.signal })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(`HTTP ${r.status}`))))
      .then((data) => setState({ data, loading: false, error: null }))
      .catch((e) => e.name !== 'AbortError' && setState({ data: null, loading: false, error: e.message }));
    return () => controller.abort();
  }, [url]);
  return state;
}

function Pokemon({ name }) {
  const { data, loading, error } = useFetch(`https://pokeapi.co/api/v2/pokemon/${name}`);
  if (loading) return <p>Loading {name}…</p>;
  if (error) return <p className="error">Couldn't load "{name}" ({error})</p>;
  return (
    <div className="poke">
      <img src={data.sprites.front_default} alt={data.name} width="96" height="96" />
      <div>
        <h2>{data.name}</h2>
        <p>{data.types.map((t) => t.type.name).join(' / ')}</p>
      </div>
    </div>
  );
}

function App() {
  const [name, setName] = useState('pikachu');
  const [query, setQuery] = useState('pikachu');
  return (
    <>
      <form onSubmit={(e) => { e.preventDefault(); setName(query.trim().toLowerCase()); }}>
        <input value={query} onChange={(e) => setQuery(e.target.value)} />
        <button>Search</button>
      </form>
      <Pokemon name={name} />
      <p className="hint">Try: bulbasaur, gengar, eevee, or a name that doesn't exist</p>
    </>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(<App />);
--- css
.poke { display: flex; align-items: center; gap: 12px; margin-top: 12px; }
.poke h2 { text-transform: capitalize; margin: 0; }
.error { color: crimson; }
.hint { color: #888; font-size: 13px; }
```

## When you DON'T need an effect

- To compute a value from props or state, just calculate it during render.
- To respond to a user action, do the work in the event handler, not in an effect that watches state.

:::tip Data-fetching libraries
In real apps, **TanStack Query** (React Query) handles caching, refetching, retries and loading states for you. Learn the manual way first (you just did!), then try it.
:::

:::exercise Debounced search
Build a search box that fetches results from `https://api.github.com/search/repositories?q=…` as the user types, but only **500ms after they stop typing** (use `setTimeout` in an effect, with a cleanup that clears it). Show loading, error and empty states.
:::

```quiz
? When does `useEffect(fn, [])` run?
+ Once, after the first render (plus cleanup on unmount)
- Before every render
- Never
> An empty dependency array means it doesn't depend on any changing values.

? What is the cleanup function for?
- Resetting state to its initial values
+ Undoing side effects (timers, subscriptions, requests) before the effect re-runs or the component unmounts
- Deleting the component
> For example, clearInterval or controller.abort().

? You want `fullName` from `first` and `last` state. What should you do?
- useEffect that sets a fullName state
+ const fullName = `${first} ${last}` during render
> Derived values don't need effects or extra state.
```
