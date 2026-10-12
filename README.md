# Pathways

One site, three complete self-paced programs. Learners choose which one to follow on the home page, and can switch at any time.

| Program | Track | Content |
|---|---|---|
| **WebDev Path** | Web development: HTML → CSS → JavaScript → Git → Node.js → Express → SQL → auth → React → deployment | 13 modules · 66 lessons · 13 projects |
| **Gradient** | AI engineering: Python → NumPy/pandas → math for ML → machine learning → neural networks → PyTorch → transformers → LLM apps → deployment | 12 modules · 55 lessons · 12 projects |
| **Big O** | Data structures & algorithms in Python, C, C++, Java and JavaScript: complexity → recursion → arrays & strings → hashing → linked lists → stacks & queues → sorting & binary search → trees → heaps & tries → graphs → dynamic programming → greedy, backtracking & bits → interviews | 14 modules · 64 lessons (incl. 14 problem sets with 88 easy/medium/hard problems) · 14 projects |

Each program keeps its own look (WebDev Path: cobalt and amber; Gradient: teal and violet; Big O: berry and cyan), its own playgrounds (HTML/CSS/JS, real SQLite and React for web; real Python with NumPy, pandas, matplotlib and scikit-learn for AI and algorithms), and its own progress, notes and saved code.

## Run it

```bash
npm start            # rebuilds the content, then serves at http://localhost:8082
```

Progress is stored in the browser's localStorage. On first visit, progress saved by the standalone WebDev Path or Gradient sites *in the same browser and on the same address* is imported automatically; otherwise use **My Progress → Import backup** with a backup exported from the old site.

## Accounts and synced progress

Signing in is optional. Signed out, progress, notes and saved code stay in the browser as before. Signed in (email and password), they're saved to the learner's account in **Supabase** and follow them to any device:

- On first sign-in, what's already in the browser is merged into the account. After that, the newest copy wins.
- Changes sync a second or so after they're made, and again when the tab is reopened.
- Signing out clears the browser's copy, so the next person on a shared computer starts fresh.

How it's wired:

- `js/config.js` holds the Supabase URL and the **publishable** key. Both are public by design; never put a secret or `service_role` key there. Leave them empty to turn accounts off.
- `supabase/migrations/` creates the `progress` table (one JSON row per user) with row level security, so each user can only read and write their own row. Apply changes with `npx supabase db push --db-url "$POSTGRES_URL_NON_POOLING"`.
- The Supabase project was created through Vercel's Supabase integration; `npx vercel env pull .env.local` downloads its connection details (gitignored).
- Email confirmation is **off**: Supabase's built-in email only delivers to the project's own team. To turn on confirmation or password resets, add a mail service under *Authentication → SMTP* in Supabase, then set `passwordReset: true` in `js/config.js`.
- **Google sign-in:** create an OAuth client in Google Cloud Console with the redirect URI `https://<project-ref>.supabase.co/auth/v1/callback`, enable the Google provider in Supabase with its client ID and secret, then set `google: true` in `js/config.js`.

## Project structure

```text
index.html               the app shell
css/style.css            all styles: a neutral theme for the picker, one token set per program, light and dark
js/app.js                the SPA: program picker, router, rendering, both playground engines, quizzes, progress
js/config.js             public Supabase settings for optional accounts
js/content.js            GENERATED from /content by build.js (don't edit by hand)
build.js                 compiles every program's Markdown → js/content.js (no dependencies)
serve.js                 a tiny static server for local use
supabase/                Supabase config and database migrations (accounts)
content/
  programs.json          the programs: id, name, tagline, home-page copy, playground type, math on/off
  web/                   WebDev Path: curriculum.json + one folder per module
  ai/                    Gradient:    curriculum.json + one folder per module
  dsa/                   Big O:       curriculum.json + one folder per module
```

## Routes

`#/` is the program picker. Everything else lives under a program: `#/web/roadmap`, `#/ai/learn/calculus/gradient-descent`, `#/web/playground`, and so on.

## Writing lessons

Lessons are Markdown with frontmatter, callouts, quizzes, checklists and playgrounds. The full syntax is documented in each original project's README; it's unchanged here. Two differences by program:

- **Playgrounds:** a block with `--- html` / `--- css` / `--- js` / `--- sql` / `--- jsx` sections becomes a web playground; any other playground block is Python.
- **Math:** `$…$` and `$$…$$` are rendered with KaTeX only in programs with `"math": true` in `programs.json` (Gradient, Big O), so dollar signs in other programs stay literal.

Big O adds a few block types (they work in every program):

~~~text
:::code                        the same code in several languages, shown as tabs;
```python                      one fenced block per language. The learner's chosen
...                            language is remembered on that device and applied
```                            to every tab group on the site.
```cpp
...
```
:::

:::easy Two Sum                a problem card (also :::medium and :::hard).
...statement, playground...    ::: blocks can nest, so a problem can contain
:::hint                        a collapsible :::hint and :::solution, and the
...                            solution can contain a :::code tab group.
:::
:::solution
...
:::
:::
~~~

Problem playgrounds put their tests after a `# ---- tests ----` line and print ✅ or ❌ per case.

## Adding a program

1. Create `content/<id>/` with a `curriculum.json` and module folders.
2. Add an entry to `content/programs.json` (name, track, tagline, home copy, `sandbox`: `"web"` or `"python"`).
3. Add a token set for `[data-program="<id>"]` (light and dark) in `css/style.css`, and add the id to the pre-paint regex in `index.html`.
4. Run `npm run build`.
