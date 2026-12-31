---
title: Setting Up Your Lab
minutes: 30
---

A security lab is a set of tools and targets on your own machine where you can break things freely. You'll use this one in every module from now on.

## 1. Your browser's DevTools

You already have the most-used security tool there is. Open DevTools (`F12`, or `Cmd+Option+I` on a Mac) and get to know four panels:

| Panel | What a security tester uses it for |
| --- | --- |
| **Network** | Every request the page makes: URLs, methods, headers, cookies, bodies. Right-click any request → **Copy as cURL** to replay it from a terminal |
| **Application** (Storage in Firefox) | Cookies and their flags, localStorage, sessionStorage |
| **Elements** | The live DOM, including hidden fields and disabled buttons you can simply re-enable |
| **Console** | Run JavaScript in the page, inspect global variables, call the app's own functions |

```playground What the page can see
--- html
<form id="buy">
  <input type="hidden" name="price" value="49.99">
  <input name="qty" type="number" min="1" max="5" value="1">
  <button disabled>Buy (sold out)</button>
</form>
--- js
// Nothing in the browser is a security control. Everything here can be changed:
const form = document.querySelector('#buy');
form.price.value = '0.01';                       // the "hidden" price
form.qty.removeAttribute('max');                  // the limit
form.qty.value = '-3';
form.querySelector('button').disabled = false;    // the disabled button
console.log('What the server would receive:', new URLSearchParams(new FormData(form)).toString());
```

## 2. An intercepting proxy: Burp Suite or ZAP

An **intercepting proxy** sits between your browser and the server. Every request stops in the proxy, where you can read it, change it, and send it on, or replay it a hundred times with small changes. It's the core tool of web security testing.

Pick one (both are free):

- **[Burp Suite Community Edition](https://portswigger.net/burp/communitydownload)**: the industry standard. Its built-in browser is already configured to use the proxy.
- **[OWASP ZAP](https://www.zaproxy.org)**: fully open source, with a good automated scanner.

The Burp features you'll use most:

- **Proxy → HTTP history:** every request your browser made, searchable.
- **Repeater:** edit a request by hand and resend it as many times as you like. You'll live here.
- **Intruder:** send a request many times with a list of values (the Community Edition is slowed down, but fine for labs).
- **Decoder:** encode and decode URL, HTML, Base64 and hex.

:::tip The proxy loop
Almost every test follows the same loop: use the app normally in the proxy's browser → find an interesting request in the history → send it to Repeater → change one thing → resend → compare the response. Get fast at this loop and you'll be fast at everything else.
:::

## 3. Docker, to run vulnerable apps safely

Install [Docker Desktop](https://www.docker.com/products/docker-desktop/). Containers let you start a deliberately vulnerable application in one command and throw it away just as easily.

```bash
# OWASP Juice Shop: your main lab target for this program
docker run --rm -p 127.0.0.1:3000:3000 bkimminich/juice-shop
# then open http://localhost:3000

# DVWA, the classic PHP target (log in with admin / password, then click "Create / Reset Database")
docker run --rm -p 127.0.0.1:8080:80 vulnerables/web-dvwa
```

:::warning Bind to 127.0.0.1
These apps are vulnerable on purpose. The `127.0.0.1:` prefix in `-p` makes them reachable only from your own computer, not from everyone on your Wi-Fi network. Don't run them on a server that's exposed to the internet.
:::

## 4. Command-line tools

```bash
curl -i https://example.com                  # see the response headers too
curl -s -o /dev/null -w '%{http_code}\n' URL # just the status code
curl -b 'session=abc123' URL                 # send a cookie
curl -X POST -H 'Content-Type: application/json' -d '{"a":1}' URL
```

You'll also meet a few specialized tools later: `sqlmap` for SQL injection, `ffuf` for finding hidden files and parameters, and `jwt_tool` for JSON Web Tokens. Install them when you get there.

## 5. A notebook

Keep notes in Markdown, one file per target. Professionals write down every request that looked odd, every hypothesis, and every dead end. It's how you find bugs that need two or three small observations combined, and it's what your report is written from.

```markdown
# Juice Shop — notes
## Recon
- API under /rest and /api. Angular front end.
- JWT in localStorage (key: token). alg = RS256.
## Ideas
- [ ] /rest/products/search?q= : does q reach SQL?
- [ ] basket id in /rest/basket/6 : IDOR?
```

:::exercise Set up and explore
1. Start Juice Shop in Docker and open it through Burp's (or ZAP's) browser.
2. Register an account, add something to your basket, and check out.
3. In the proxy history, find: the login request, the request that adds to the basket, and where your login token is stored afterwards.
4. Send the basket request to Repeater and resend it. What changes if you change the basket id?

Don't worry about solving challenges yet; just map the app.
:::

```quiz
? What does an intercepting proxy like Burp Suite let you do?
+ Read, change and replay every request between your browser and the server
- Encrypt your traffic so the server can't see it
- Scan the internet for vulnerable sites
> It sits in the middle of your own traffic, so you can see and edit everything the browser sends.

? A page shows a disabled "Delete" button for non-admins. What does that tell you about security?
- Non-admins can't delete
+ Nothing: the server must check the user's role on the delete request itself
> Anyone can re-enable the button or send the request directly.

? Why bind lab containers with -p 127.0.0.1:3000:3000?
- It makes the app faster
+ It keeps the deliberately vulnerable app reachable only from your own computer
- Docker requires it
> Without it, anyone on your network could attack your lab.
```
