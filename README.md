# Pathways

One site, two complete self-paced programs. Learners choose which one to follow on the home page, and can switch at any time.

| Program | Track | Content |
|---|---|---|
| **WebDev Path** | Web development: HTML → CSS → JavaScript → Git → Node.js → Express → SQL → auth → React → deployment | 13 modules · 66 lessons · 13 projects |
| **Gradient** | AI engineering: Python → NumPy/pandas → math for ML → machine learning → neural networks → PyTorch → transformers → LLM apps → deployment | 12 modules · 55 lessons · 12 projects |

Each program keeps its own look (WebDev Path: cobalt and amber; Gradient: teal and violet), its own playgrounds (HTML/CSS/JS, real SQLite and React for web; real Python with NumPy, pandas, matplotlib and scikit-learn for AI), and its own progress, notes and saved code.

## Run it

```bash
npm start            # rebuilds the content, then serves at http://localhost:8082
```

Progress is stored in the browser's localStorage. On first visit, progress saved by the standalone WebDev Path or Gradient sites *in the same browser and on the same address* is imported automatically; otherwise use **My Progress → Import backup** with a backup exported from the old site.

## Project structure

```text
index.html               the app shell
css/style.css            all styles: a neutral theme for the picker, one token set per program, light and dark
js/app.js                the SPA: program picker, router, rendering, both playground engines, quizzes, progress
js/content.js            GENERATED from /content by build.js (don't edit by hand)
build.js                 compiles every program's Markdown → js/content.js (no dependencies)
serve.js                 a tiny static server for local use
content/
  programs.json          the programs: id, name, tagline, home-page copy, playground type, math on/off
  web/                   WebDev Path: curriculum.json + one folder per module
  ai/                    Gradient:    curriculum.json + one folder per module
```

## Routes

`#/` is the program picker. Everything else lives under a program: `#/web/roadmap`, `#/ai/learn/calculus/gradient-descent`, `#/web/playground`, and so on.

## Writing lessons

Lessons are Markdown with frontmatter, callouts, quizzes, checklists and playgrounds. The full syntax is documented in each original project's README; it's unchanged here. Two differences by program:

- **Playgrounds:** a block with `--- html` / `--- css` / `--- js` / `--- sql` / `--- jsx` sections becomes a web playground; any other playground block is Python.
- **Math:** `$…$` and `$$…$$` are rendered with KaTeX only in programs with `"math": true` in `programs.json` (Gradient), so dollar signs in other programs stay literal.

## Adding a program

1. Create `content/<id>/` with a `curriculum.json` and module folders.
2. Add an entry to `content/programs.json` (name, track, tagline, home copy, `sandbox`: `"web"` or `"python"`).
3. Add a token set for `[data-program="<id>"]` (light and dark) in `css/style.css`, and add the id to the pre-paint regex in `index.html`.
4. Run `npm run build`.
