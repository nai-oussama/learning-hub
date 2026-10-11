---
title: Forms & Lifting State Up
minutes: 25
---

## Controlled inputs

In React, the usual pattern is to make inputs **controlled**: state holds the value, and the input reflects it.

```jsx
const [email, setEmail] = useState('');

<input value={email} onChange={(e) => setEmail(e.target.value)} />
```

For forms with several fields, use one object, with each input's `name` matching a key:

```jsx
function SignupForm({ onSubmit }) {
  const [form, setForm] = useState({ name: '', email: '', plan: 'free', terms: false });
  const [errors, setErrors] = useState({});

  function handleChange(e) {
    const { name, value, type, checked } = e.target;
    setForm({ ...form, [name]: type === 'checkbox' ? checked : value });   // computed key!
  }

  function handleSubmit(e) {
    e.preventDefault();
    const errs = {};
    if (!form.name.trim()) errs.name = 'Name is required';
    if (!form.email.includes('@')) errs.email = 'Enter a valid email';
    if (!form.terms) errs.terms = 'Please accept the terms';
    setErrors(errs);
    if (Object.keys(errs).length === 0) onSubmit(form);
  }

  return (
    <form onSubmit={handleSubmit}>
      <input name="name" value={form.name} onChange={handleChange} />
      {errors.name && <p className="error">{errors.name}</p>}
      {/* …other fields… */}
    </form>
  );
}
```

:::tip Uncontrolled forms work too
For simple forms, you can skip per-field state and read everything on submit with `new FormData(e.target)`, exactly as you did in vanilla JS. Libraries like **React Hook Form** handle complex forms efficiently.
:::

## Lifting state up

When **two components need the same state**, move it up to their closest common parent, then pass it down as props, along with functions to change it:

```text
           App  (owns: notes, selectedId)
          /    \
   NoteList     NoteEditor
 (gets notes,   (gets the selected note,
  onSelect)      onSave)
```

```jsx
function App() {
  const [notes, setNotes] = useState(initialNotes);
  const [selectedId, setSelectedId] = useState(null);
  const selected = notes.find((n) => n.id === selectedId);

  const saveNote = (updated) =>
    setNotes(notes.map((n) => (n.id === updated.id ? updated : n)));

  return (
    <div className="layout">
      <NoteList notes={notes} selectedId={selectedId} onSelect={setSelectedId} />
      {selected && <NoteEditor key={selected.id} note={selected} onSave={saveNote} />}
    </div>
  );
}
```

**Data flows down (props), and events flow up (callback props).** This one-way data flow is what makes React apps predictable.

```playground Lifting state up
--- jsx
const { useState } = React;

const initialNotes = [
  { id: 1, title: 'Shopping', body: 'Milk, eggs, coffee' },
  { id: 2, title: 'Ideas', body: 'Build a habit tracker' },
];

function NoteList({ notes, selectedId, onSelect }) {
  return (
    <ul className="list">
      {notes.map((n) => (
        <li key={n.id}>
          <button className={n.id === selectedId ? 'sel' : ''} onClick={() => onSelect(n.id)}>{n.title}</button>
        </li>
      ))}
    </ul>
  );
}

function NoteEditor({ note, onSave }) {
  // Local draft state; the `key` prop on <NoteEditor> resets it when you switch notes
  const [draft, setDraft] = useState(note);
  const change = (e) => setDraft({ ...draft, [e.target.name]: e.target.value });
  return (
    <form className="editor" onSubmit={(e) => { e.preventDefault(); onSave(draft); }}>
      <input name="title" value={draft.title} onChange={change} />
      <textarea name="body" rows="5" value={draft.body} onChange={change} />
      <button>Save</button>
    </form>
  );
}

function App() {
  const [notes, setNotes] = useState(initialNotes);
  const [selectedId, setSelectedId] = useState(1);
  const selected = notes.find((n) => n.id === selectedId);
  const save = (updated) => setNotes(notes.map((n) => (n.id === updated.id ? updated : n)));

  return (
    <div className="layout">
      <NoteList notes={notes} selectedId={selectedId} onSelect={setSelectedId} />
      {selected && <NoteEditor key={selected.id} note={selected} onSave={save} />}
    </div>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(<App />);
--- css
.layout { display: grid; grid-template-columns: 140px 1fr; gap: 12px; }
.list { list-style: none; padding: 0; margin: 0; }
.list button { width: 100%; text-align: left; padding: 8px; border: 0; background: #f3f4f6; margin-bottom: 4px; border-radius: 6px; cursor: pointer; }
.list .sel { background: #6366f1; color: white; }
.editor { display: grid; gap: 6px; }
.editor input, .editor textarea { padding: 8px; font: inherit; }
```

Edit a note and click Save: the list updates, because both components read from the same state in `App`.

:::note Avoiding prop drilling
When you have to pass props through many layers that don't use them, look at **Context** (`createContext` + `useContext`) for app-wide data like the current user or the theme. You'll use it for auth in the routing lesson.
:::

:::exercise Add "new note" and "delete"
Extend the playground with a "+ New" button above the list (it creates an empty note and selects it), and a "Delete" button in the editor. Where does each function have to live? Which props need to be passed down?
:::

```quiz
? What makes an input "controlled"?
+ Its value comes from React state and changes through onChange
- It has the required attribute
- It's inside a <form>
> State is the single source of truth for the input's value.

? Two sibling components need the same data. Where should the state live?
- Duplicated in both
+ In their closest common parent, passed down as props
- In a global variable
> This is called "lifting state up".

? How does a child tell its parent that something happened?
- It changes the parent's state variable directly
+ It calls a callback function the parent passed as a prop
- It dispatches a DOM event
> Data flows down, and events flow up through callbacks.
```
