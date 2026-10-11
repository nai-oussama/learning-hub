---
title: async/await & Fetching Data from APIs
minutes: 30
---

`async`/`await` is syntax built on top of promises. It lets you write asynchronous code that reads like ordinary, top-to-bottom code. Combined with `fetch`, it lets your page talk to any API on the internet.

## async / await

```js
// Promise chain
function loadUser() {
  return fetch('/api/user')
    .then((res) => res.json())
    .then((user) => console.log(user));
}

// Same thing with async/await ✅
async function loadUser() {
  const res = await fetch('/api/user');
  const user = await res.json();
  console.log(user);
}
```

- `async` before a function makes it **always return a promise**.
- `await` pauses *that function* (not the whole page) until the promise settles, then gives you the value.
- You can only use `await` inside `async` functions (or at the top level of ES modules).

### Error handling with try/catch

```js
async function loadUser() {
  try {
    const res = await fetch('/api/user');
    const user = await res.json();
    return user;
  } catch (err) {
    console.error('Could not load user:', err);
  } finally {
    hideSpinner();
  }
}
```

## What is an API?

An **API** (Application Programming Interface) is a way for programs to talk to each other. A **web API** (or REST API) is a set of URLs that return **data**, usually JSON, instead of HTML pages. In the back-end modules you'll build your own.

## fetch

`fetch(url)` makes an HTTP request and returns a promise for a **Response**:

```js
const res = await fetch('https://api.github.com/users/octocat');

res.ok;        // true if the status is 200–299
res.status;    // 200, 404, 500…
const data = await res.json();   // parse the JSON body (this is async too!)
```

:::warning fetch doesn't throw on 404 or 500
`fetch` only rejects on **network** failures. A 404 or 500 response still *resolves*. Always check `res.ok`:

```js
if (!res.ok) throw new Error(`HTTP ${res.status}`);
```
:::

### Sending data (POST)

```js
const res = await fetch('/api/todos', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ text: 'Learn fetch', done: false }),
});
const created = await res.json();
```

You'll use exactly this to talk to your own Express API later.

## Loading, error and success states

Every UI that loads data needs to handle three states. Show a spinner while loading, a helpful message on error, and the data on success.

```playground Fetch from a real API
--- html
<form id="form">
  <input id="username" value="octocat" placeholder="GitHub username">
  <button>Search</button>
</form>
<div id="result"></div>
--- css
body { font-family: system-ui, sans-serif; }
.card { display: flex; gap: 14px; align-items: center; margin-top: 16px; padding: 14px; border: 1px solid #ddd; border-radius: 10px; }
.card img { width: 72px; height: 72px; border-radius: 50%; }
.error { color: crimson; }
--- js
const result = document.querySelector('#result');

async function getUser(username) {
  const res = await fetch(`https://api.github.com/users/${encodeURIComponent(username)}`);
  if (res.status === 404) throw new Error('User not found');
  if (!res.ok) throw new Error(`Request failed (${res.status})`);
  return res.json();
}

async function showUser(username) {
  result.textContent = 'Loading…';
  try {
    const user = await getUser(username);
    console.log(user);
    result.innerHTML = `
      <div class="card">
        <img src="${user.avatar_url}" alt="">
        <div>
          <strong></strong>
          <p>${user.public_repos} public repos · ${user.followers} followers</p>
        </div>
      </div>`;
    result.querySelector('strong').textContent = user.name || user.login; // textContent for API text
  } catch (err) {
    result.innerHTML = `<p class="error"></p>`;
    result.querySelector('.error').textContent = err.message;
  }
}

document.querySelector('#form').addEventListener('submit', (e) => {
  e.preventDefault();
  showUser(document.querySelector('#username').value.trim());
});

showUser('octocat');
```

## Free APIs for practice (no key needed)

| API | Data |
| --- | --- |
| [Open-Meteo](https://open-meteo.com) | Weather forecasts |
| [PokéAPI](https://pokeapi.co) | Pokémon |
| [JSONPlaceholder](https://jsonplaceholder.typicode.com) | Fake posts, users and todos (supports POST) |
| [REST Countries](https://restcountries.com) | Country info |
| [Dog CEO](https://dog.ceo/dog-api/) | Random dog pictures 🐶 |

:::exercise Pokédex lookup
Build a small page that fetches `https://pokeapi.co/api/v2/pokemon/{name}` and shows the Pokémon's image (`sprites.front_default`), its types and its stats. Handle the loading state, a "not found" error, and empty input.
:::

```quiz
? What does an async function always return?
- undefined
+ A Promise
- The value directly
> Even `return 5` inside an async function gives you a promise that resolves to 5.

? Does `fetch` reject when the server responds with 404?
- Yes
+ No, so you must check res.ok yourself
> fetch only rejects on network errors.

? How do you send JSON in a POST request with fetch?
- fetch(url, { data: obj })
+ fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(obj) })
- fetch.post(url, obj)
> The body must be a string, and the header tells the server it's JSON.
```
