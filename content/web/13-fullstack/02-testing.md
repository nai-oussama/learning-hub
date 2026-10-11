---
title: Testing Your Code
minutes: 30
---

Tests are code that checks your code. They let you change things confidently: if you break something, a test fails immediately, rather than a user finding the bug in production. Employers love seeing tests in portfolio projects.

## Types of tests

```text
        ▲  fewer, slower, more realistic
       ╱ ╲        End-to-end (Playwright): a real browser clicks through the app
      ╱───╲
     ╱     ╲      Integration: API routes + database, components + hooks
    ╱───────╲
   ╱         ╲    Unit: single functions in isolation
  ╱───────────╲   many, fast, focused
```

## Unit tests with node:test

Node has a built-in test runner, so there's nothing to install:

```js src/utils/slugify.js
export function slugify(text) {
  return text.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}
```

```js src/utils/slugify.test.js
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { slugify } from './slugify.js';

describe('slugify', () => {
  test('lowercases and joins words with dashes', () => {
    assert.equal(slugify('Hello World'), 'hello-world');
  });

  test('removes special characters', () => {
    assert.equal(slugify('  Rock & Roll!  '), 'rock-roll');
  });

  test('handles an empty string', () => {
    assert.equal(slugify(''), '');
  });
});
```

```bash
node --test          # finds and runs *.test.js files
node --test --watch  # re-runs on save
```

Each test follows the **Arrange → Act → Assert** pattern: set up the data, call the function, check the result. Test the edge cases: empty input, invalid input, boundaries.

## API integration tests with Supertest

**Supertest** sends real HTTP requests to your Express app without starting a server on a port. Export `app` separately from `app.listen()` to make that possible:

```js src/app.js
const app = express();
// …middleware and routes…
export default app;
```

```js src/server.js
import app from './app.js';
app.listen(process.env.PORT || 3000);
```

```bash
npm install -D supertest
```

```js test/notes.test.js
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';

process.env.DB_FILE = ':memory:';          // a fresh in-memory database for tests
const { default: app } = await import('../src/app.js');

let agent;
before(async () => {
  agent = request.agent(app);              // an agent keeps cookies between requests
  await agent.post('/api/auth/register').send({ email: 'test@example.com', password: 'password123' });
});

test('rejects unauthenticated requests', async () => {
  const res = await request(app).get('/api/notes');
  assert.equal(res.status, 401);
});

test('creates and fetches a note', async () => {
  const created = await agent.post('/api/notes').send({ title: 'Test note' });
  assert.equal(created.status, 201);
  assert.equal(created.body.title, 'Test note');

  const fetched = await agent.get(`/api/notes/${created.body.id}`);
  assert.equal(fetched.status, 200);
});

test('validates input', async () => {
  const res = await agent.post('/api/notes').send({ title: '' });
  assert.equal(res.status, 400);
});
```

## Testing React components

The standard tools are **Vitest** (a Vite-native test runner with a Jest-compatible API) and **React Testing Library**, which tests components the way users use them:

```bash
npm install -D vitest @testing-library/react @testing-library/user-event @testing-library/jest-dom jsdom
```

```jsx src/components/Counter.test.jsx
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, test } from 'vitest';
import Counter from './Counter';

test('increments when clicked', async () => {
  render(<Counter />);
  await userEvent.click(screen.getByRole('button', { name: /clicked 0 times/i }));
  expect(screen.getByRole('button')).toHaveTextContent('Clicked 1 times');
});
```

(Configure Vitest with `environment: 'jsdom'` in `vite.config.js`, plus a setup file that imports `@testing-library/jest-dom/vitest`.)

Query by **role and visible text**, as users and screen readers do, rather than by CSS classes. Accessible apps are easier to test.

## Continuous integration with GitHub Actions

Run your tests automatically on every push and pull request:

```text .github/workflows/test.yml
name: Tests
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
      - run: npm ci
        working-directory: server
      - run: npm test
        working-directory: server
```

A green ✓ next to your commits on GitHub is a great signal to employers.

## What to test first

1. **Business logic** (pure functions, services): unit tests.
2. **The API contract**: status codes, validation and auth rules (integration tests). Your two-user IDOR test is perfect here!
3. **Critical user flows**: sign up → create note → log out, as an end-to-end test once you're comfortable.

:::exercise Write a test suite
Add tests to your Notes API: unit tests for any utility functions, plus Supertest tests for register, login, wrong password (401), creating a note, validation (400), and **user B being unable to access user A's note (404)**. Add an `npm test` script and a GitHub Actions workflow.
:::

```quiz
? Which test type should you have the MOST of?
+ Unit tests
- End-to-end tests
- Manual tests
> They're fast, focused and cheap to maintain, which is the base of the pyramid.

? Why export `app` separately from `app.listen()`?
+ So tests can import the app and send requests without starting a real server on a port
- Express requires it
- To make the server faster
> Supertest drives the app directly.

? How does React Testing Library encourage you to find elements?
- By CSS class names
+ By role, label and visible text, the way users do
- By component name
> Tests that resemble real usage give more confidence.
```
