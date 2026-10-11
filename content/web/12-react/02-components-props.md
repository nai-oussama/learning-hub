---
title: Components, Props & Lists
minutes: 30
---

## Components

A component is a **function that returns JSX**. Its name **must start with a capital letter**, which is how React tells `<Button />` (yours) apart from `<button>` (HTML).

```jsx
function Button() {
  return <button className="btn">Click me</button>;
}

function App() {
  return (
    <div>
      <Button />
      <Button />
    </div>
  );
}
```

One component per file is a good convention: `Button.jsx` with `export default function Button() {…}`.

## Props: passing data down

**Props** are a component's inputs, like function arguments. They flow from parent to child:

```jsx
function Greeting({ name, emoji = '👋' }) {   // destructure props, with defaults
  return <p>{emoji} Hello, {name}!</p>;
}

<Greeting name="Ada" />
<Greeting name="Alan" emoji="🎉" />
```

- You can pass any value: strings, numbers (`count={3}`), booleans (`disabled` means `true`), arrays, objects and functions.
- Props are **read-only**. A component never modifies its own props.

## children

Whatever you put *between* a component's tags arrives as `children`. It's perfect for wrapper components:

```jsx
function Card({ title, children }) {
  return (
    <section className="card">
      <h2>{title}</h2>
      {children}
    </section>
  );
}

<Card title="Profile">
  <p>Any content goes here.</p>
  <Button />
</Card>
```

## Rendering lists

Use `map` to turn an array of data into an array of elements. Each item needs a stable, unique **`key`**:

```jsx
function TodoList({ todos }) {
  return (
    <ul>
      {todos.map((todo) => (
        <li key={todo.id}>{todo.text}</li>
      ))}
    </ul>
  );
}
```

:::warning Keys
Keys help React track which item is which between renders. Use a real id from your data. Avoid using the array index as a key when items can be reordered, added or removed, because it causes subtle bugs.
:::

## Conditional rendering

```jsx
{isLoggedIn ? <Dashboard /> : <Login />}        // either/or
{unread > 0 && <Badge count={unread} />}          // show or nothing
{error && <p className="error">{error}</p>}

// Early return for whole-component states
if (loading) return <Spinner />;
```

:::warning The 0 gotcha
`{items.length && <List />}` renders a literal **0** when the list is empty. Use `{items.length > 0 && <List />}`.
:::

```playground Components & props
--- jsx
function Badge({ children, color = '#6366f1' }) {
  return <span className="badge" style={{ background: color }}>{children}</span>;
}

function ProductCard({ product }) {
  const { name, price, tags, inStock } = product;
  return (
    <article className={`product ${inStock ? '' : 'sold-out'}`}>
      <h3>{name}</h3>
      <p className="price">${price.toFixed(2)}</p>
      <div>{tags.map((t) => <Badge key={t}>{t}</Badge>)}</div>
      {!inStock && <Badge color="crimson">Sold out</Badge>}
    </article>
  );
}

function ProductGrid({ products }) {
  if (products.length === 0) return <p>No products found.</p>;
  return (
    <div className="grid">
      {products.map((p) => <ProductCard key={p.id} product={p} />)}
    </div>
  );
}

const products = [
  { id: 1, name: 'Keyboard', price: 89, tags: ['tech', 'new'], inStock: true },
  { id: 2, name: 'Desk lamp', price: 35.5, tags: ['home'], inStock: false },
  { id: 3, name: 'Headphones', price: 129.99, tags: ['tech', 'audio'], inStock: true },
];

function App() {
  return (
    <>
      <h1>Shop</h1>
      <ProductGrid products={products} />
    </>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(<App />);
--- css
.grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(160px, 1fr)); gap: 12px; }
.product { border: 1px solid #e5e7eb; border-radius: 12px; padding: 14px; }
.product h3 { margin: 0; }
.price { font-weight: 700; color: #16a34a; }
.sold-out { opacity: 0.6; }
.badge { color: white; font-size: 12px; padding: 2px 8px; border-radius: 99px; margin-right: 4px; }
```

## Thinking in components

1. Sketch the UI and draw boxes around its parts.
2. Each box that has a clear job becomes a component: `Header`, `SearchBar`, `ProductGrid`, `ProductCard`.
3. Build them static first, with props only. Add interactivity (state) next.

:::exercise Break down a UI
Take the landing page you built in the CSS module and rebuild it in React as components: `Navbar`, `Hero`, `FeatureCard` (rendered from an array of feature objects), `PricingCard` (with a `highlighted` prop) and `Footer`. Use `children` for a reusable `Section` wrapper.
:::

```quiz
? Why must component names start with a capital letter?
+ React treats lowercase tags as HTML elements
- It's just a style convention
- JavaScript requires it for functions
> <button> is HTML, <Button> is your component.

? Can a component change its own props?
- Yes, with props.x = …
+ No, props are read-only
> Data that changes over time belongs in state (next lesson).

? What should you use as the key when rendering a list of todos from a database?
+ todo.id
- The array index
- Math.random()
> A key must be stable and unique. A random key changes on every render.
```
