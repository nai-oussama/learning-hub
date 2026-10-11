---
title: Why React? Setup & JSX
minutes: 30
---

In the DOM module you built a todo app with a `render()` function that rebuilt the UI from state. **React** is that same idea, industrialized: you describe *what* the UI should look like for the current data, and React works out the minimal DOM updates for you.

## Imperative vs declarative

```js
// Vanilla JS (imperative): step-by-step DOM instructions
const li = document.createElement('li');
li.textContent = todo.text;
if (todo.done) li.classList.add('done');
list.append(li);

// React (declarative): describe the result
<li className={todo.done ? 'done' : ''}>{todo.text}</li>
```

Why React became the most popular UI library:

- **Components:** build the UI from small, reusable pieces.
- **State → UI:** change the data, and the UI updates automatically.
- **Ecosystem:** routing, data fetching, UI kits, React Native for mobile apps, and a huge job market.

## Creating a project with Vite

**Vite** is a fast build tool and dev server:

```bash
npm create vite@latest my-app -- --template react
cd my-app
npm install
npm run dev
```

Open the URL it prints (usually `http://localhost:5173`).

```text
my-app/
├── index.html          ← contains <div id="root"></div>
├── package.json
├── vite.config.js
└── src/
    ├── main.jsx        ← mounts <App /> into #root
    ├── App.jsx         ← your root component
    ├── App.css
    └── index.css
```

```jsx src/main.jsx
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import './index.css';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
```

## JSX

JSX lets you write HTML-like markup inside JavaScript. It compiles to function calls (`React.createElement`). The rules:

1. **Return one root element.** Wrap siblings in a `<div>` or a fragment `<>...</>`.
2. **Close every tag:** `<img />`, `<br />`, `<input />`.
3. **`className`** instead of `class`, and **`htmlFor`** instead of `for`.
4. **camelCase** attributes: `onClick`, `tabIndex`, `strokeWidth`.
5. **`{ }`** embeds any JavaScript *expression*: variables, math, function calls, ternaries.
6. **`style`** takes an object: `style={{ color: 'red', fontSize: 20 }}`.

```jsx
function App() {
  const name = 'Ada';
  const tasks = 3;
  return (
    <>
      <h1 className="title">Hello, {name}!</h1>
      <p>You have {tasks} tasks {tasks > 2 ? '😅' : '🙂'}</p>
      <p>Today is {new Date().toLocaleDateString()}</p>
    </>
  );
}
```

## Try it

The playground runs real React. (In the playground, `useState` and other hooks come from the global `React` object. In a Vite project you `import` them instead.)

```playground Your first component
--- jsx
function App() {
  const user = { name: 'Ada', role: 'Engineer', avatar: '👩‍💻' };
  const skills = ['HTML', 'CSS', 'JavaScript', 'React'];
  const isAvailable = true;

  return (
    <div className="card">
      <div className="avatar">{user.avatar}</div>
      <h1>{user.name}</h1>
      <p className="role">{user.role}</p>
      <p>Knows {skills.length} technologies: {skills.join(', ')}</p>
      <p style={{ color: isAvailable ? 'green' : 'gray' }}>
        {isAvailable ? '● Available for hire' : '○ Not available'}
      </p>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(<App />);
--- css
.card {
  max-width: 280px;
  padding: 24px;
  border-radius: 16px;
  box-shadow: 0 4px 20px rgb(0 0 0 / 0.1);
  text-align: center;
}
.avatar { font-size: 56px; }
h1 { margin: 8px 0 0; }
.role { color: #6366f1; font-weight: 600; margin-top: 0; }
```

:::tip Install React DevTools
Get the **React Developer Tools** browser extension. It adds Components and Profiler tabs to DevTools, where you can inspect each component's props and state.
:::

:::exercise JSX practice
Change the playground so that it shows a list of skills, using `skills.map(s => <li key={s}>{s}</li>)` inside a `<ul>`. Then set up a real Vite project on your computer, replace `App.jsx` with your card, and delete the boilerplate CSS.
:::

```quiz
? Which attribute sets a CSS class in JSX?
- class
+ className
- cssClass
> `class` is a reserved word in JavaScript.

? What goes inside { } in JSX?
+ Any JavaScript expression
- Only variable names
- Only strings
> Variables, function calls, ternaries and math all work. Statements like if/for don't.

? A component returns two sibling <p> elements and nothing else. What's wrong?
- Nothing
+ JSX must return a single root, so wrap them in a fragment <>…</>
- <p> isn't allowed in components
> Fragments group elements without adding a DOM node.
```
