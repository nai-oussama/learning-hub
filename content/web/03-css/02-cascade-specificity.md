---
title: The Cascade, Specificity & Inheritance
minutes: 20
---

"Why isn't my CSS working?!" Nine times out of ten, the answer is in this lesson. When several rules target the same element, CSS needs a way to decide which one wins.

## The cascade

When rules conflict, the browser looks at these, in order:

1. **Importance:** `!important` beats everything else (avoid it).
2. **Specificity:** the more specific selector wins.
3. **Source order:** if specificity is equal, the rule that comes **last** wins.

```css
p { color: blue; }
p { color: red; }   /* wins: same specificity, comes later */
```

## Specificity

Think of specificity as a score with three columns: **(IDs, classes, types)**.

| Selector | Score | |
| --- | --- | --- |
| `p` | (0, 0, 1) | 1 type |
| `.intro` | (0, 1, 0) | 1 class |
| `p.intro` | (0, 1, 1) | 1 class + 1 type |
| `nav .link:hover` | (0, 2, 1) | class + pseudo-class + type |
| `#main` | (1, 0, 0) | 1 id |
| `style="…"` | beats all selectors | inline style |

Compare the columns from left to right. One ID beats any number of classes, and one class beats any number of types.

```css
#header a { color: red; }     /* (1,0,1) wins… */
.nav a.link { color: blue; }  /* (0,2,1) …even though this is later */
```

:::tip Keep specificity low and flat
Style mostly with single classes (`.card`, `.card-title`). Code like that is easy to override and easy to reason about. If you're reaching for `!important`, your selectors are probably too specific somewhere.
:::

## Inheritance

Some properties are **inherited** by children automatically, mostly text-related ones: `color`, `font-family`, `font-size`, `line-height`, `text-align`. Layout properties like `margin`, `padding`, `border` and `width` are **not** inherited.

That's why you can set the font once on `body` and every element follows it:

```css
body {
  font-family: system-ui, sans-serif;
  color: #222;
  line-height: 1.6;
}
```

You can force inheritance with `inherit`, or reset a property with `initial` or `unset`:

```css
button { font: inherit; }   /* buttons don't inherit fonts by default! */
```

## Debug with DevTools

Right-click an element and choose **Inspect**. The **Styles** panel shows every rule that applies, in specificity order. Rules that lost are ~~crossed out~~. You can toggle declarations and edit values live.

```playground Who wins?
--- html
<div id="box" class="card">
  <p class="text">What color am I?</p>
  <p>And me?</p>
</div>
--- css
/* Predict the color of each paragraph BEFORE you change anything. */

p { color: green; }

.card p { color: orange; }

.text { color: blue; }

#box .text { color: purple; }

div { color: red; } /* inherited only, so it loses to any direct rule */
```

:::exercise Specificity detective
In the playground above, write down the specificity score of each rule. Then predict what happens if you: (1) delete the `#box .text` rule, (2) move `p { color: green; }` to the bottom, (3) add `!important` to the `p` rule. Test each prediction.
:::

```quiz
? Which selector has higher specificity?
- .nav .item .link (three classes)
+ #nav a (one id, one type)
> An ID beats any number of classes: (1,0,1) > (0,3,0).

? Two rules have identical specificity. Which wins?
- The first one
+ The one that comes last in the CSS
- The one with more declarations
> Source order is the tie-breaker.

? Which property is inherited by default?
+ color
- border
- padding
> Text properties like color and font are inherited. Box properties are not.
```
