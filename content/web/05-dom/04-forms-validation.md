---
title: Forms with JavaScript
minutes: 25
---

Forms are where users give you data. JavaScript lets you read that data, validate it with friendly messages, and respond without reloading the page.

## Handling submit

Listen for `submit` on the **form**, not `click` on the button. That way pressing Enter in a field works too:

```js
const form = document.querySelector('#signup');

form.addEventListener('submit', (e) => {
  e.preventDefault();

  // Option 1: read the fields one by one
  const email = form.querySelector('#email').value.trim();

  // Option 2: FormData reads every named field at once ✅
  const data = Object.fromEntries(new FormData(form));
  // { name: 'Ada', email: 'ada@example.com', plan: 'pro' }

  form.reset(); // clear the form
});
```

:::note Checkboxes in FormData
Unchecked checkboxes are **not included** in FormData. A checked one has the value `'on'`, or whatever its `value` attribute is. For a simple true/false, read `checkbox.checked`.
:::

## Custom validation

HTML validation (`required`, `type="email"`) is a good start. JavaScript lets you add custom rules and friendlier messages:

```js
function validate({ username, password, confirm }) {
  const errors = {};
  if (username.length < 3) errors.username = 'Username must be at least 3 characters';
  if (!/[0-9]/.test(password)) errors.password = 'Password needs at least one number';
  if (password !== confirm) errors.confirm = 'Passwords do not match';
  return errors;
}
```

Show each error next to its field, mark the field invalid for screen readers, and clear the errors when the user fixes them.

## Accessible error messages

```html
<label for="username">Username</label>
<input id="username" name="username" aria-describedby="username-error">
<p id="username-error" class="error" role="alert"></p>
```

```js
input.setAttribute('aria-invalid', 'true');
errorEl.textContent = 'Username must be at least 3 characters';
```

## Full example

```playground Validated sign-up form
--- html
<form id="form" novalidate>
  <div class="field">
    <label for="username">Username</label>
    <input id="username" name="username" aria-describedby="username-error">
    <p class="error" id="username-error"></p>
  </div>
  <div class="field">
    <label for="password">Password</label>
    <input id="password" name="password" type="password" aria-describedby="password-error">
    <p class="error" id="password-error"></p>
  </div>
  <div class="field">
    <label for="confirm">Confirm password</label>
    <input id="confirm" name="confirm" type="password" aria-describedby="confirm-error">
    <p class="error" id="confirm-error"></p>
  </div>
  <button>Create account</button>
  <p id="success"></p>
</form>
--- css
body { font-family: system-ui, sans-serif; }
form { max-width: 300px; display: grid; gap: 4px; }
.field { display: grid; gap: 2px; }
input { padding: 8px; border: 2px solid #ccc; border-radius: 6px; }
input[aria-invalid="true"] { border-color: crimson; }
.error { color: crimson; font-size: 13px; margin: 0; min-height: 18px; }
button { padding: 10px; background: #4f46e5; color: white; border: 0; border-radius: 6px; cursor: pointer; }
#success { color: green; font-weight: bold; }
--- js
const form = document.querySelector('#form');

function validate({ username, password, confirm }) {
  const errors = {};
  if (username.trim().length < 3) errors.username = 'At least 3 characters, please.';
  if (password.length < 8) errors.password = 'Use 8 or more characters.';
  else if (!/\d/.test(password)) errors.password = 'Include at least one number.';
  if (confirm !== password) errors.confirm = "Passwords don't match.";
  return errors;
}

function showErrors(errors) {
  for (const name of ['username', 'password', 'confirm']) {
    const input = form.elements[name];
    const msg = errors[name] || '';
    document.querySelector(`#${name}-error`).textContent = msg;
    input.setAttribute('aria-invalid', msg ? 'true' : 'false');
  }
}

form.addEventListener('submit', (e) => {
  e.preventDefault();
  const data = Object.fromEntries(new FormData(form));
  const errors = validate(data);
  showErrors(errors);
  if (Object.keys(errors).length === 0) {
    document.querySelector('#success').textContent = `Welcome, ${data.username}! 🎉`;
    console.log('Would send to server:', data);
    form.reset();
  }
});

// Re-validate a field as the user fixes it
form.addEventListener('input', () => {
  if (form.querySelector('[aria-invalid="true"]')) showErrors(validate(Object.fromEntries(new FormData(form))));
});
```

`novalidate` on the form turns off the browser's built-in popups, so your own messages are shown instead.

:::exercise Tip calculator
Build a form with a bill amount, a tip percentage (as radio buttons: 10/15/20/custom) and the number of people. Show the tip and the total per person, updating **live** on `input`. Validate that the bill is a positive number and that there's at least 1 person.
:::

```quiz
? Why listen for 'submit' on the form instead of 'click' on the button?
+ submit also fires when the user presses Enter in a field
- click doesn't work on buttons inside forms
- submit is faster
> Handling submit covers every way a form can be submitted.

? What does `Object.fromEntries(new FormData(form))` produce?
- An array of input elements
+ An object of { fieldName: value } for every named field
- A JSON string
> Fields need a `name` attribute to be included.

? What does the `novalidate` attribute on a form do?
- Disables JavaScript validation
+ Turns off the browser's built-in validation popups
- Makes every field optional on the server
> Use it when you show your own validation messages.
```
