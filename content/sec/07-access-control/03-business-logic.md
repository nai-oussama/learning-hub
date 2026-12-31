---
title: Business Logic Flaws & Race Conditions
minutes: 25
---

Scanners find injection. They don't find "you can apply the same coupon fifty times" or "a negative quantity gives you a refund." **Business logic flaws** are bugs in what the application *means* to do, and they need a human who understands the app and asks "what did the developers assume?"

## Assumptions worth breaking

| Assumption | Break it with |
| --- | --- |
| Quantities are positive | `-1`, `0`, `0.0001`, `1e9`, `NaN` |
| Prices come from the server | Send `price` in the request anyway |
| Steps happen in order | Skip from step 1 straight to step 4 (`/checkout/confirm`) |
| Each thing happens once | Replay the request; send it 20 times at the same moment |
| Users only use the UI | Call the API with values the UI never offers |
| Values fit their type | Integer overflow, very long strings, unicode lookalikes |
| One account per person | Unlimited sign-ups for a one-time bonus |
| The currency is fixed | Pay in a cheaper currency, get credited in a dearer one |

```playground Shop logic bugs
--- js
const products = { mug: 12, laptop: 1200 };
function checkout(cart, coupons = []) {
  let total = 0;
  for (const { id, qty } of cart) total += products[id] * qty;    // ❌ qty never validated
  for (const c of coupons) if (c === 'SAVE10') total *= 0.9;        // ❌ same coupon stackable
  return Math.round(total * 100) / 100;
}

console.log('normal:          ', checkout([{ id: 'laptop', qty: 1 }]));
console.log('negative qty:    ', checkout([{ id: 'laptop', qty: 1 }, { id: 'mug', qty: -99 }]));
console.log('coupon x 20:     ', checkout([{ id: 'laptop', qty: 1 }], Array(20).fill('SAVE10')));
console.log('fractional qty:  ', checkout([{ id: 'laptop', qty: 0.001 }]));

// ✅ Validate every value against the business rules, on the server:
const valid = ({ qty }) => Number.isInteger(qty) && qty >= 1 && qty <= 10;
console.log('fixed accepts -99?', valid({ qty: -99 }), '| 0.001?', valid({ qty: 0.001 }));
```

## Race conditions

Many checks follow a **check-then-act** pattern. If two requests arrive at the same moment, both can pass the check before either acts:

```js
// ❌ A gift card can be redeemed twice in parallel
const card = await db.get('SELECT * FROM gift_cards WHERE code = ?', [code]);
if (card.redeemed) return res.status(400).send('Already used');
await addCredit(req.user.id, card.amount);                       // ← both requests get here
await db.run('UPDATE gift_cards SET redeemed = 1 WHERE code = ?', [code]);
```

The window between the check and the update is milliseconds, but attackers can send dozens of requests that arrive within that window. Burp Repeater's **"Send group in parallel"** (single-packet attack) sends up to 20–30 requests in one TCP packet so they arrive together.

Classic race targets: redeeming coupons and gift cards, withdrawals and transfers, "one per customer" limits, voting and likes, invitation acceptance, MFA attempt counters, and rate limiters themselves.

**Fixes** make the check and the action one atomic step:

```sql
-- ✅ The update only succeeds once; check how many rows changed
UPDATE gift_cards SET redeemed = 1, redeemed_by = ? WHERE code = ? AND redeemed = 0;
```

```js
const { changes } = await db.run(
  'UPDATE gift_cards SET redeemed = 1, redeemed_by = ? WHERE code = ? AND redeemed = 0', [req.user.id, code]);
if (changes !== 1) return res.status(400).send('Already used');
await addCredit(req.user.id, card.amount);      // inside the same transaction
```

Other tools: database transactions with the right isolation level, `SELECT … FOR UPDATE` row locks, unique constraints (`UNIQUE(user_id, coupon_id)`), and idempotency keys for payment-like operations.

## Workflow bypasses

Multi-step flows (checkout, onboarding, KYC verification, password reset) often trust that you came through earlier steps:

- Skip payment: go from `/cart` straight to `/order/confirm`.
- Change the cart **after** paying but before confirmation.
- Repeat a step: request the "first purchase discount" on every purchase.
- Drop a parameter: remove `verification_required=true`.

Fix: keep the workflow's state on the server and check it at every step ("is this order paid, and was the cart locked when it was?").

## Finding logic flaws

There's no payload list for these. What works:

1. **Learn the app deeply.** Read its help pages and terms. Know what *should* be impossible.
2. **List every rule** you discover ("one coupon per order", "refunds only within 30 days", "free tier: 3 projects").
3. **For each rule, ask how it's enforced** and try to break it: the UI, the API, ordering, timing, repetition, extreme values.
4. **Think about money and limits.** Anything that changes a balance, a quota or a price deserves extra time.

```quiz
? Two requests redeem the same gift card at the same moment and both succeed. What's the bug?
+ A race condition: the "already used" check and the update aren't atomic
- SQL injection
- An IDOR
> Make check-and-update a single atomic operation, such as a conditional UPDATE.

? Why don't automated scanners find most business logic flaws?
- They're too rare
+ The bug depends on what the app is meant to do, which the scanner doesn't know
- They're always in the front end
> Logic flaws need someone who understands the rules the app is supposed to enforce.

? A cart accepts quantity -5 for a cheap item, lowering the total. What's the right fix?
- Hide negative numbers in the UI
+ Validate quantities on the server: integers within an allowed range
- Recalculate the total in JavaScript
> The UI isn't a control. The server must enforce the business rules.
```
