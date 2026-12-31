---
title: GraphQL Security
minutes: 25
---

GraphQL gives clients a query language: one endpoint (`/graphql`), and the client asks for exactly the fields it wants, nested as deeply as the schema allows. That flexibility moves a lot of security decisions from the endpoint design to the resolver code, where they're easy to miss.

## Introspection: the whole schema, for free

GraphQL servers can describe themselves. If introspection is enabled in production, one query returns every type, field, query and mutation, including the ones the front end never uses:

```graphql
query { __schema { types { name fields { name type { name } } } } }
```

Tools like **GraphQL Voyager** turn the result into a map, and **InQL** (a Burp extension) generates every possible query from it. Even with introspection off, many servers leak field names through "Did you mean `passwordHash`?" suggestions in error messages, and tools like **Clairvoyance** rebuild the schema from them.

**Fix:** disable introspection and field suggestions in production (a schema that's secret isn't secure, but there's no reason to hand out the map).

## Authorization per field and per object

In REST, a forgotten check affects one endpoint. In GraphQL, every **resolver** needs its own check, and the same object is reachable through many paths:

```graphql
query {
  me { name }
  order(id: 1040) { total customer { email phone } }     # BOLA on order?
  product(id: 7) {
    reviews { author { email orders { total } } }         # or reach orders through reviews!
  }
}
```

`order(id:)` may check ownership, but `product.reviews.author.orders` reaches other users' orders through a path nobody thought about.

**Fix:** put authorization in the **data layer or business logic** (the function that loads an order checks the viewer), not in individual top-level resolvers. Libraries like GraphQL Shield, or directives like `@auth`, help keep it consistent.

## Denial of service by query shape

A single GraphQL request can ask for an enormous amount of work:

```graphql
# Deep nesting through a cycle (users → friends → users → …)
query { user(id: 1) { friends { friends { friends { friends { friends { name } } } } } } }

# Aliases: one request, a thousand expensive operations
query {
  a1: search(q: "a") { id }
  a2: search(q: "b") { id }
  # … a1000
}
```

**Fixes:** maximum query depth, **query cost analysis** (each field has a cost; reject queries over a budget), limits on aliases and list sizes, timeouts, and rate limits measured in cost rather than requests. In production, consider **persisted queries**: the server only runs queries from an allowlist your own front end registered.

## Batching and rate limits

Aliases and array batching (`[{query…}, {query…}]`) let attackers send many operations in one HTTP request, defeating rate limits that count requests:

```graphql
mutation {
  t0: login(email: "admin@shop.lab", password: "000000") { token }
  t1: login(email: "admin@shop.lab", password: "000001") { token }
  # … 1000 guesses in one request
}
```

The same trick brute-forces MFA codes and coupon codes. **Fix:** rate-limit on operations (and on sensitive mutations specifically), not HTTP requests.

## Injection still applies

GraphQL arguments end up in SQL queries, shell commands and URLs like any other input. A typed schema (`id: Int!`) helps; `String` arguments and custom scalars (`JSON`) need the same validation and parameterization as REST.

## CSRF on GraphQL

If the endpoint accepts `GET` queries, or `POST` with `application/x-www-form-urlencoded` or `text/plain` bodies, and uses cookie authentication, mutations can be forged cross-site. Require `application/json` and use the CSRF defenses from the Sessions module.

```playground Count what one query costs
--- js
// A toy cost calculator: every field costs 1, and list fields multiply their children by an assumed size.
const LIST_SIZE = 50;
function cost(q) {
  let total = 0, mult = [1], i = 0;
  const tokens = q.match(/[{}]|\w+/g);
  for (const t of tokens) {
    if (t === '{') mult.push(mult.at(-1) * (/s$/.test(tokens[i - 1]) ? LIST_SIZE : 1));
    else if (t === '}') mult.pop();
    else if (t !== 'query') total += mult.at(-1);
    i++;
  }
  return total;
}
const shallow = 'query { me { name email } }';
const deep = 'query { user { friends { friends { friends { friends { name } } } } } }';
console.log('shallow:', cost(shallow), 'units');
console.log('deep:   ', cost(deep).toLocaleString(), 'units  ← reject anything over a budget, say 1,000');
```

```quiz
? Introspection is disabled. Can an attacker still learn field names?
+ Often yes, through "Did you mean…?" suggestions in error messages
- No, the schema is completely hidden
- Only with the source code
> Disable suggestions too, and never rely on the schema being secret.

? Why can rate limiting by HTTP request fail against GraphQL?
- GraphQL doesn't use HTTP
+ Aliases and batching put hundreds of operations in a single request
- GraphQL requests are encrypted
> Count and limit operations, and their cost, not requests.

? Where should object-level authorization live in a GraphQL API?
- Only in the top-level query resolvers
+ In the data or business layer that every path to the object goes through
- In the front end
> Objects are reachable through many nested paths; a check on one path misses the others.
```
