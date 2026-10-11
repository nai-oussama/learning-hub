---
title: State & Events
minutes: 30
---

Props come from the parent. **State** is data a component owns and can change: a counter, the text in an input, whether a menu is open. When state changes, React **re-renders** the component with the new values.

## useState

```jsx
import { useState } from 'react';

function Counter() {
  const [count, setCount] = useState(0);
  //     │       │                   └ initial value
  //     │       └ the function that updates it
  //     └ the current value

  return (
    <button onClick={() => setCount(count + 1)}>
      Clicked {count} times
    </button>
  );
}
```

- Never assign directly (`count = 5` ❌). **Always use the setter.** That's what tells React to re-render.
- Each `<Counter />` instance has its **own** state.

## Handling events

```jsx
<button onClick={handleClick}>Save</button>           // pass the function itself
<button onClick={() => remove(item.id)}>Delete</button> // wrap it to pass arguments
<input onChange={(e) => setText(e.target.value)} />
<form onSubmit={(e) => { e.preventDefault(); save(); }}>
```

:::warning Don't call the handler
`onClick={handleClick()}` **calls** it during rendering. Write `onClick={handleClick}` or `onClick={() => handleClick(id)}`.
:::

## Updating based on the previous state

When the new value depends on the old one, pass a function to the setter:

```jsx
setCount((c) => c + 1);
```

That's always correct, even when several updates happen together.

## State with objects and arrays: never mutate

React compares the old and new values to decide whether to re-render. If you mutate the same array or object, React may not notice. **Always create new arrays and objects** with spread, `map` and `filter`:

```jsx
const [todos, setTodos] = useState([]);

// Add
setTodos([...todos, { id: crypto.randomUUID(), text, done: false }]);

// Remove
setTodos(todos.filter((t) => t.id !== id));

// Update one item
setTodos(todos.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));

// Object state
const [user, setUser] = useState({ name: '', email: '' });
setUser({ ...user, email: 'new@example.com' });

// ❌ These mutate, so React may not re-render:
todos.push(newTodo);
user.email = 'x';
```

All the `map`, `filter` and spread practice you did earlier pays off here.

## Derived values: don't store what you can calculate

```jsx
const [todos, setTodos] = useState([]);
const remaining = todos.filter((t) => !t.done).length;   // ✅ calculated on each render
// ❌ don't keep a separate `remaining` state that you have to keep in sync
```

```playground Interactive todo list
--- jsx
const { useState } = React;

function TodoApp() {
  const [todos, setTodos] = useState([
    { id: 1, text: 'Learn useState', done: true },
    { id: 2, text: 'Build something', done: false },
  ]);
  const [text, setText] = useState('');
  const [filter, setFilter] = useState('all');

  function addTodo(e) {
    e.preventDefault();
    if (!text.trim()) return;
    setTodos([...todos, { id: Date.now(), text: text.trim(), done: false }]);
    setText('');
  }

  const toggle = (id) => setTodos(todos.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));
  const remove = (id) => setTodos(todos.filter((t) => t.id !== id));

  const visible = todos.filter((t) => filter === 'all' || (filter === 'done' ? t.done : !t.done));
  const remaining = todos.filter((t) => !t.done).length;

  return (
    <div className="app">
      <form onSubmit={addTodo}>
        <input value={text} onChange={(e) => setText(e.target.value)} placeholder="What needs doing?" />
        <button>Add</button>
      </form>

      <div className="filters">
        {['all', 'active', 'done'].map((f) => (
          <button key={f} className={filter === f ? 'active' : ''} onClick={() => setFilter(f)}>{f}</button>
        ))}
      </div>

      <ul>
        {visible.map((t) => (
          <li key={t.id} className={t.done ? 'done' : ''}>
            <label>
              <input type="checkbox" checked={t.done} onChange={() => toggle(t.id)} /> {t.text}
            </label>
            <button onClick={() => remove(t.id)} aria-label={`Delete ${t.text}`}>✕</button>
          </li>
        ))}
      </ul>
      <p>{remaining} item{remaining === 1 ? '' : 's'} left</p>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(<TodoApp />);
--- css
.app { max-width: 360px; }
form { display: flex; gap: 6px; }
input:not([type]) { flex: 1; padding: 8px; }
ul { list-style: none; padding: 0; }
li { display: flex; justify-content: space-between; padding: 6px 0; border-bottom: 1px solid #eee; }
li.done label { text-decoration: line-through; color: #999; }
li button { border: 0; background: none; color: crimson; cursor: pointer; }
.filters { display: flex; gap: 4px; margin-top: 10px; }
.filters button { text-transform: capitalize; border: 1px solid #ddd; background: white; border-radius: 6px; padding: 4px 10px; cursor: pointer; }
.filters .active { background: #6366f1; color: white; border-color: #6366f1; }
```

Compare this with your vanilla JS todo app. The logic is very similar, but there's no manual DOM code at all.

:::exercise Add features
Add these to the playground: (1) a "Clear completed" button, (2) a double-click to edit a todo's text, using an `editingId` state, and (3) a counter showing "x of y done".
:::

```quiz
? Why should you call setTodos([...todos, newTodo]) instead of todos.push(newTodo)?
+ React detects changes by reference, and mutating the same array may not trigger a re-render
- push doesn't work on arrays inside components
- It's only a style preference
> Always create new arrays and objects for state.

? What's wrong with `<button onClick={save()}>`?
- Nothing
+ save runs immediately during render instead of on click
- onClick should be lowercase
> Pass a function: onClick={save} or onClick={() => save()}.

? You need the number of completed todos. What's best?
- A separate useState that you update whenever todos change
+ Calculate it from todos during render
> Derived data should be computed, not stored.
```
