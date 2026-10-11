---
title: Forms & Inputs
minutes: 25
---

Forms are how users send information: logging in, searching, checking out. Later you'll send form data to your own Node.js server. For now, let's learn to build forms properly.

## The form element

```html
<form action="/signup" method="POST">
  <!-- inputs go here -->
  <button type="submit">Sign up</button>
</form>
```

- `action`: the URL the data is sent to.
- `method`: `GET` puts the data in the URL (good for searches). `POST` sends it in the request body (good for anything that creates or changes data, or is private).

## Inputs and labels

```html
<label for="email">Email</label>
<input type="email" id="email" name="email" placeholder="you@example.com" required>
```

- Every input needs a **`<label>`**. Connect them with matching `for` and `id` values. Clicking the label then focuses the input, and screen readers announce the label.
- **`name`** is the key the data is sent under (`email=you@example.com`). Without a `name`, the value isn't sent at all!
- `placeholder` is a hint, **not** a replacement for a label.

## Input types

The `type` attribute changes the control and the keyboard shown on phones. It also gives you free validation:

| Type | Use |
| --- | --- |
| `text` | General text |
| `email` | Email addresses (validated) |
| `password` | Hidden characters |
| `number` | Numbers, with `min`, `max` and `step` |
| `tel`, `url` | Phone numbers, web addresses |
| `date`, `time` | Date and time pickers |
| `checkbox` | On/off choices; several can be ticked |
| `radio` | Pick exactly one option from a group (same `name`) |
| `range` | A slider |
| `color` | A color picker |
| `file` | File upload |

## Other form controls

```html
<label for="msg">Message</label>
<textarea id="msg" name="message" rows="4"></textarea>

<label for="country">Country</label>
<select id="country" name="country">
  <option value="">Choose…</option>
  <option value="us">United States</option>
  <option value="ma">Morocco</option>
</select>

<fieldset>
  <legend>Experience level</legend>
  <label><input type="radio" name="level" value="beginner" checked> Beginner</label>
  <label><input type="radio" name="level" value="pro"> Pro</label>
</fieldset>
```

`<fieldset>` and `<legend>` group related controls under a caption. That's very helpful for radio buttons.

## Built-in validation

HTML can check the input before it's sent, with no JavaScript:

- `required`: the field can't be empty.
- `minlength` / `maxlength`: limits on text length.
- `min` / `max`: limits on numbers and dates.
- `pattern="[A-Za-z]{3,}"`: must match a regular expression.

:::warning Never trust the browser alone
Users can bypass browser validation easily. You'll **always** validate again on the server. Client-side validation is just there to give users quick feedback.
:::

## Try it

Submit the form with empty or invalid fields and watch the browser stop you.

```playground Sign-up form
--- html
<form id="signup">
  <h2>Join the club</h2>

  <label for="name">Full name</label>
  <input id="name" name="name" required minlength="2">

  <label for="email">Email</label>
  <input id="email" name="email" type="email" required>

  <label for="age">Age</label>
  <input id="age" name="age" type="number" min="13" max="120">

  <fieldset>
    <legend>Favorite language</legend>
    <label><input type="radio" name="lang" value="html" checked> HTML</label>
    <label><input type="radio" name="lang" value="css"> CSS</label>
    <label><input type="radio" name="lang" value="js"> JavaScript</label>
  </fieldset>

  <label><input type="checkbox" name="news"> Send me the newsletter</label>

  <button type="submit">Sign up</button>
</form>
--- css
form { display: grid; gap: 8px; max-width: 320px; font-family: sans-serif; }
input, button { padding: 8px; font-size: 15px; }
input:invalid:not(:placeholder-shown) { border-color: crimson; }
fieldset { border-radius: 6px; }
--- js
// Peek at what would be sent to a server
document.querySelector('#signup').addEventListener('submit', (e) => {
  e.preventDefault(); // stop the page from reloading
  const data = Object.fromEntries(new FormData(e.target));
  console.log(data);
});
```

:::exercise Build a survey
Create a "Developer survey" form with: name (required), email (required), years of experience (number, 0–50), a `select` for preferred editor, radio buttons for "frontend / backend / full-stack", checkboxes for the languages they know, a textarea for comments, and a submit button. Every control must have a label.
:::

```quiz
? What happens if an input has no `name` attribute?
- The form won't submit
+ Its value isn't included in the submitted data
- The browser makes up a name
> `name` is the key under which the value is sent.

? How do you make a group of radio buttons where only one can be chosen?
- Give them the same id
+ Give them the same name
- Wrap them in a <select>
> Radio buttons with the same `name` form a group.

? Why should you still validate on the server if HTML already validates?
- HTML validation doesn't work in Chrome
+ Users can bypass client-side validation
- Servers can't read form data otherwise
> Anyone can send any request to your server. Never trust the client.
```
