---
title: Lists & Tables
minutes: 15
---

## Lists

There are three kinds of lists:

```html
<!-- Unordered (bullets): order doesn't matter -->
<ul>
  <li>Milk</li>
  <li>Eggs</li>
</ul>

<!-- Ordered (numbers): order matters -->
<ol>
  <li>Preheat oven</li>
  <li>Mix ingredients</li>
</ol>

<!-- Description list: term + description pairs -->
<dl>
  <dt>HTML</dt>
  <dd>Structure of web pages</dd>
  <dt>CSS</dt>
  <dd>Presentation of web pages</dd>
</dl>
```

The only element allowed directly inside `<ul>` and `<ol>` is `<li>`. To make a **nested list**, put a new list *inside* an `<li>`:

```html
<ul>
  <li>Frontend
    <ul>
      <li>HTML</li>
      <li>CSS</li>
    </ul>
  </li>
  <li>Backend</li>
</ul>
```

:::tip Lists are everywhere
Navigation menus, image galleries and product grids are usually lists under the hood. Once CSS removes the bullets, you'd never know.
:::

`<ol>` has handy attributes: `start="5"`, `reversed`, and `type="A"` (or `a`, `I`, `i`).

## Tables

Tables are for **tabular data**: information with rows and columns, like a spreadsheet. (In the early days, people used tables for page layout. Don't. That's what CSS is for.)

```html
<table>
  <caption>Monthly savings</caption>
  <thead>
    <tr>
      <th scope="col">Month</th>
      <th scope="col">Savings</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>January</td>
      <td>$100</td>
    </tr>
  </tbody>
  <tfoot>
    <tr>
      <td>Total</td>
      <td>$100</td>
    </tr>
  </tfoot>
</table>
```

| Element | Meaning |
| --- | --- |
| `<table>` | The table |
| `<caption>` | Its title (good for accessibility) |
| `<thead>`, `<tbody>`, `<tfoot>` | Header rows, body rows, footer rows |
| `<tr>` | **T**able **r**ow |
| `<th>` | **T**able **h**eader cell (bold and centered by default) |
| `<td>` | **T**able **d**ata cell |

Cells can span several columns or rows with `colspan="2"` or `rowspan="2"`.

```playground Lists and tables
--- html
<h2>Learning plan</h2>
<ol>
  <li>HTML
    <ul>
      <li>Elements</li>
      <li>Forms</li>
    </ul>
  </li>
  <li>CSS</li>
  <li>JavaScript</li>
</ol>

<table>
  <caption>Weekly schedule</caption>
  <thead>
    <tr><th scope="col">Day</th><th scope="col">Topic</th><th scope="col">Hours</th></tr>
  </thead>
  <tbody>
    <tr><td>Mon</td><td>HTML</td><td>2</td></tr>
    <tr><td>Tue</td><td>CSS</td><td>2</td></tr>
    <tr><td colspan="2">Weekend project</td><td>4</td></tr>
  </tbody>
</table>
--- css
table { border-collapse: collapse; margin-top: 16px; }
th, td { border: 1px solid #ccc; padding: 6px 12px; }
caption { font-weight: bold; margin-bottom: 6px; }
```

:::exercise Your timetable
Build a table of your weekly learning schedule with a caption, `thead`, `tbody`, and at least one cell that uses `colspan`. Then add an ordered list of your top 5 goals for this course, with a nested list under one of them.
:::

```quiz
? Which element(s) can be direct children of <ul>?
- <ul> and <li>
+ Only <li>
- Any element
> Nested lists go inside an <li>, not directly inside the <ul>.

? What is the right use for HTML tables?
- Page layout with columns
+ Data with rows and columns
- Navigation menus
> Use CSS (Flexbox/Grid) for layout. Tables are for tabular data.

? Which attribute makes a cell stretch across two columns?
- span="2"
+ colspan="2"
- width="2"
> colspan for columns, rowspan for rows.
```
