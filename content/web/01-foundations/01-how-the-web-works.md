---
title: How the Web Works
minutes: 15
---

Welcome! Before writing any code, it helps to know what happens when you type an address into a browser and press Enter. Everything you learn later fits into this picture.

## Clients and servers

The web is a conversation between two kinds of computers:

- **Client**: the device asking for something. Usually that's a **browser** (Chrome, Firefox, Safari) on your laptop or phone.
- **Server**: a computer somewhere on the internet that's always on. It waits for requests and sends back responses.

When you visit `https://example.com`, your browser (the client) sends a **request** to the server for `example.com`. The server sends back a **response**, usually an HTML file. The browser then reads that file and draws the page.

```text
  You (browser)                          Server
  ─────────────                          ──────
  GET /index.html  ───── request ─────▶
                   ◀──── response ─────  200 OK + <html>…</html>
  Renders the page,
  then asks for CSS, JS, images…  ───▶
```

## What happens when you visit a URL

1. **You type a URL**, like `https://www.example.com/about`.
2. **DNS lookup:** computers find each other with numeric **IP addresses** (like `93.184.215.14`). DNS, the "phone book of the internet", turns the domain name into an IP address.
3. **Connection:** the browser connects to that server. The `https` means the connection is encrypted with TLS, so nobody in between can read it.
4. **HTTP request:** the browser sends a message like `GET /about`.
5. **HTTP response:** the server answers with a **status code** (`200 OK`, `404 Not Found`…) and the content.
6. **Rendering:** the browser reads the HTML, finds links to CSS, JavaScript and images, requests those too, and paints the page.

## Anatomy of a URL

```text
https://shop.example.com:443/products/shoes?color=red&size=42#reviews
└─┬─┘   └──────┬───────┘└┬┘└──────┬──────┘└────────┬────────┘└──┬──┘
protocol     domain    port     path            query string   fragment
```

| Part | What it means |
| --- | --- |
| Protocol | How to talk to the server: `http` or `https` (secure) |
| Domain | Which server to talk to |
| Port | Which "door" on the server (usually hidden: 443 for https, 80 for http) |
| Path | Which resource you want |
| Query string | Extra options as `key=value` pairs |
| Fragment | A spot inside the page (never sent to the server) |

## The three languages of the browser

Every web page you've seen is built from three languages, each with one job:

| Language | Job | Analogy |
| --- | --- | --- |
| **HTML** | Structure and content | The skeleton and walls of a house |
| **CSS** | Presentation and layout | Paint, furniture, decoration |
| **JavaScript** | Behavior and interactivity | Electricity and plumbing |

Here's all three working together. **Edit the code**: change the text, the color, or the message, and watch the preview update.

```playground All three languages together
--- html
<h1>Hello, web!</h1>
<p>This paragraph is HTML.</p>
<button id="btn">Click me</button>
--- css
h1 {
  color: #4f46e5;
  font-family: sans-serif;
}
button {
  padding: 8px 16px;
  font-size: 16px;
}
--- js
document.querySelector('#btn').addEventListener('click', () => {
  alert('JavaScript made this happen!');
  console.log('Button clicked');
});
```

## Front end vs back end

- **Front end** (client side): everything that runs in the browser, which means HTML, CSS and JavaScript. It's what users see and touch.
- **Back end** (server side): code running on the server. It stores data in databases, checks passwords, and sends data to the front end. You'll use **Node.js** for this.
- A **full-stack developer** can build both halves and connect them. That's where this course takes you.

:::tip Static vs dynamic sites
A **static** site sends the same pre-written files to everyone (a portfolio, for example). A **dynamic** site builds responses on the fly from a database (your Instagram feed, for example). You'll build both.
:::

## Try it: peek behind the curtain

:::exercise Open your browser's DevTools
1. On any website, press `F12` (or `Cmd + Option + I` on Mac) to open **DevTools**.
2. Click the **Network** tab, then reload the page. Each row is a separate HTTP request. Look for the HTML document, the CSS files, the JS files and the images.
3. Click one request and look at its **Status Code** and **Headers**.
4. Right-click anywhere on a page and choose **View Page Source** to see the raw HTML the server sent.
:::

```quiz
? What does DNS do?
- Encrypts the connection between browser and server
+ Translates a domain name like example.com into an IP address
- Renders HTML into pixels
> DNS is like a phone book: it looks up the numeric IP address for a human-friendly name.

? Which language is responsible for the *layout and colors* of a page?
- HTML
+ CSS
- JavaScript
> HTML is structure, CSS is presentation, JavaScript is behavior.

? What does the status code 404 mean?
- Everything worked
- The server crashed
+ The requested resource was not found
> 2xx = success, 3xx = redirect, 4xx = client error (like 404 Not Found), 5xx = server error.

? Which part of a URL is never sent to the server?
- The path
- The query string
+ The fragment (the part after #)
> The fragment is only used by the browser to jump to a spot in the page.
```
