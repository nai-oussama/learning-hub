#!/usr/bin/env node
/**
 * Build script — compiles the Markdown lessons in /content into js/content.js
 *
 *   node build.js        (or: npm run build)
 *
 * Content format (see README.md for the full guide):
 *   - content/programs.json                 the programs (e.g. web, ai) and their home-page copy
 *   - content/<program>/curriculum.json     phases + modules, in order
 *   - content/<program>/<NN-module>/NN-*.md lessons (sorted by file name)
 *   - content/<program>/<NN-module>/project.md  the module's project (optional)
 */
const fs = require('node:fs');
const path = require('node:path');

const CONTENT_DIR = path.join(__dirname, 'content');
const OUT_FILE = path.join(__dirname, 'js', 'content.js');

const LANG_LABELS = {
  html: 'HTML', css: 'CSS', js: 'JavaScript', javascript: 'JavaScript', jsx: 'JSX',
  python: 'Python', py: 'Python', json: 'JSON', yaml: 'YAML', toml: 'TOML',
  bash: 'Terminal', sh: 'Terminal', sql: 'SQL', text: 'Text', env: '.env', dockerfile: 'Dockerfile',
  c: 'C', cpp: 'C++', java: 'Java', go: 'Go', http: 'HTTP', php: 'PHP', xml: 'XML', graphql: 'GraphQL', rust: 'Rust', csharp: 'C#', kotlin: 'Kotlin',
};
const HLJS_LANG = {
  jsx: 'javascript', js: 'javascript', py: 'python', sh: 'bash', env: 'bash', text: 'plaintext', toml: 'ini', dockerfile: 'bash', http: 'plaintext',
};

// Math ($…$ and $$…$$) is only parsed for programs that opt in, so "$" in other lessons stays literal.
let MATH = false;

const warnings = [];

// ---------- helpers ----------
const stripNum = (s) => s.replace(/^\d+-/, '');

function escapeHtml(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function slugify(s) {
  return s
    .toLowerCase()
    .replace(/`/g, '')
    .replace(/&[a-z]+;/g, '')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-');
}

function parseFrontmatter(src) {
  const m = src.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  if (!m) return { meta: {}, body: src };
  const meta = {};
  for (const line of m[1].split(/\r?\n/)) {
    const i = line.indexOf(':');
    if (i > 0) meta[line.slice(0, i).trim()] = line.slice(i + 1).trim();
  }
  return { meta, body: src.slice(m[0].length) };
}

function trimBlankLines(lines) {
  let a = 0, b = lines.length;
  while (a < b && !lines[a].trim()) a++;
  while (b > a && !lines[b - 1].trim()) b--;
  return lines.slice(a, b);
}

// ---------- inline markdown ----------
// Inline math is $…$ (no space just inside the dollars, so "$5 and $10" stays plain text).
// It's emitted as raw TeX and rendered by KaTeX in the browser.
function inline(text) {
  const codes = [];
  text = text.replace(/``\s?(.+?)\s?``|`([^`]+)`/g, (_, a, b) => {
    codes.push(`<code>${escapeHtml(a ?? b)}</code>`);
    return `\u0000${codes.length - 1}\u0000`;
  });
  if (MATH) text = text.replace(/\$(?=\S)([^$\n]+?)(?<=\S)\$(?!\d)/g, (_, tex) => {
    codes.push(`<span class="math">${escapeHtml(tex)}</span>`);
    return `\u0000${codes.length - 1}\u0000`;
  });
  text = escapeHtml(text);
  text = text.replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g, '<img src="$2" alt="$1" loading="lazy">');
  text = text.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, t, u) => {
    const ext = /^https?:/.test(u);
    return `<a href="${u}"${ext ? ' target="_blank" rel="noopener"' : ''}>${t}</a>`;
  });
  text = text.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  text = text.replace(/~~([^~]+)~~/g, '<del>$1</del>');
  text = text.replace(/(^|[^*\w])\*([^*\s][^*]*?)\*(?!\w)/g, '$1<em>$2</em>');
  text = text.replace(/\u0000(\d+)\u0000/g, (_, i) => codes[+i]);
  return text;
}

// ---------- special blocks ----------
function renderCode(lang, info, code) {
  const label = info || LANG_LABELS[lang] || lang || 'Code';
  const cls = lang ? `language-${HLJS_LANG[lang] || lang}` : 'nohighlight';
  return `<div class="code-block"><div class="code-head"><span>${escapeHtml(label)}</span>` +
    `<button type="button" class="copy-btn">Copy</button></div>` +
    `<pre><code class="${cls}">${escapeHtml(code)}</code></pre></div>`;
}

function renderQuiz(src, ctx) {
  const qs = [];
  let cur = null;
  for (const raw of src.split('\n')) {
    const l = raw.trim();
    if (!l) continue;
    if (l.startsWith('?')) {
      cur = { q: l.slice(1).trim(), opts: [], answer: -1, explain: '' };
      qs.push(cur);
    } else if (cur && /^[-+] /.test(l)) {
      if (l[0] === '+') cur.answer = cur.opts.length;
      cur.opts.push(l.slice(2).trim());
    } else if (cur && l.startsWith('>')) {
      cur.explain += (cur.explain ? ' ' : '') + l.slice(1).trim();
    }
  }
  qs.forEach((q) => { if (q.answer < 0) warnings.push(`${ctx.file}: quiz question has no correct answer: "${q.q}"`); });
  return `<div class="quiz"><div class="quiz-head">🧠 Quick check</div>` + qs.map((q, qi) =>
    `<div class="quiz-q" data-answer="${q.answer}">` +
    `<p class="quiz-question"><span class="quiz-num">${qi + 1}</span><span>${inline(q.q)}</span></p>` +
    `<div class="quiz-options">${q.opts.map((o, oi) =>
      `<button type="button" class="quiz-opt" data-i="${oi}">${inline(o)}</button>`).join('')}</div>` +
    (q.explain ? `<div class="quiz-explain" hidden>${inline(q.explain)}</div>` : '') +
    `</div>`).join('') + `</div>`;
}

// Web playgrounds split their files with "--- html", "--- css", "--- js", "--- sql" or "--- jsx" lines.
// Anything else is Python, run in the browser by Pyodide (a leading "--- python" line is optional).
function renderPlayground(info, src) {
  const title = escapeHtml(info || 'Try it yourself');
  const lines = src.split('\n');
  if (lines.some((l) => /^---\s*(jsx|html|css|js|sql)\s*$/.test(l))) {
    const buf = { jsx: [], html: [], css: [], js: [], sql: [] };
    let cur = null;
    for (const line of lines) {
      const m = line.match(/^---\s*(jsx|html|css|js|sql)\s*$/);
      if (m) { cur = m[1]; continue; }
      if (cur) buf[cur].push(line);
    }
    const files = ['jsx', 'html', 'css', 'js', 'sql'].filter((l) => buf[l].length);
    return `<div class="playground" data-title="${title}">` +
      files.map((l) => `<textarea data-lang="${l}" hidden>${escapeHtml(trimBlankLines(buf[l]).join('\n'))}</textarea>`).join('') +
      `</div>`;
  }
  const code = trimBlankLines(lines.filter((l, i) => !(i === 0 && /^---\s*python\s*$/.test(l)))).join('\n');
  return `<div class="playground" data-title="${title}">` +
    `<textarea data-lang="python" hidden>${escapeHtml(code)}</textarea></div>`;
}

const CALLOUTS = {
  tip: '💡', note: '📝', warning: '⚠️', exercise: '🏋️', challenge: '🚀', info: 'ℹ️', recap: '✅',
};

// :::code holds the same code in several languages (one fenced block each) and becomes a tab group.
// The app shows the learner's preferred language and remembers their choice.
function renderCodeTabs(body, ctx) {
  const blocks = [];
  const re = /^```(\w+)[^\n]*\n([\s\S]*?)^```\s*$/gm;
  let m;
  while ((m = re.exec(body))) blocks.push({ lang: m[1], code: m[2].replace(/\n$/, '') });
  if (!blocks.length) { warnings.push(`${ctx.file}: :::code block without any fenced code`); return ''; }
  return `<div class="code-tabs"><div class="code-tabs-bar" role="tablist">` +
    blocks.map((b, i) => `<button type="button" role="tab" data-lang="${b.lang}" aria-selected="${i === 0}">${escapeHtml(LANG_LABELS[b.lang] || b.lang)}</button>`).join('') +
    `</div>` + blocks.map((b, i) => `<div class="code-tab" data-lang="${b.lang}"${i ? ' hidden' : ''}>${renderCode(b.lang, '', b.code)}</div>`).join('') + `</div>`;
}

// Practice problems: :::easy / :::medium / :::hard <title>, with :::hint and :::solution blocks inside.
const LEVELS = { easy: 'Easy', medium: 'Medium', hard: 'Hard' };

function renderCallout(type, title, body, ctx) {
  if (type === 'code') return renderCodeTabs(body, ctx);
  if (LEVELS[type]) {
    return `<section class="problem problem-${type}"><header class="problem-head"><span class="level level-${type}">${LEVELS[type]}</span>` +
      `<h3 id="${slugify(title)}">${inline(title)}</h3></header><div class="problem-body">${renderBlocks(body, ctx)}</div></section>`;
  }
  if (type === 'hint' || type === 'solution') {
    const label = title || (type === 'hint' ? 'Hint' : 'Solution');
    return `<details class="reveal reveal-${type}"><summary>${type === 'hint' ? '💡' : '🔓'} ${inline(label)}</summary>` +
      `<div class="reveal-body">${renderBlocks(body, ctx)}</div></details>`;
  }
  const icon = CALLOUTS[type] || '📌';
  const defaultTitle = { tip: 'Tip', note: 'Note', warning: 'Watch out', exercise: 'Exercise', challenge: 'Challenge', info: 'Info', recap: 'Recap' }[type] || type;
  return `<div class="callout callout-${type}"><div class="callout-title">${icon} ${inline(title || defaultTitle)}</div>` +
    `<div class="callout-body">${renderBlocks(body, ctx)}</div></div>`;
}

// ---------- lists ----------
const LIST_RE = /^(\s*)([-*]|\d+\.)\s+(.*)$/;

function renderList(lines, ctx) {
  const base = lines[0].match(/^\s*/)[0].length;
  const ordered = /^\s*\d+\./.test(lines[0]);
  const items = [];
  for (const l of lines) {
    const ind = l.match(/^\s*/)[0].length;
    const m = l.match(LIST_RE);
    if (m && ind <= base) items.push({ text: m[3], sub: [] });
    else if (items.length) {
      const it = items[items.length - 1];
      if (!m && !it.sub.length) it.text += ' ' + l.trim();
      else it.sub.push(l);
    }
  }
  const lis = items.map((it) => {
    const sub = it.sub.length ? renderBlocks(it.sub.join('\n'), ctx) : '';
    const tm = it.text.match(/^\[( |x)\]\s+(.*)$/);
    if (tm) {
      const n = ctx.taskCount++;
      return `<li class="task"><label><input type="checkbox" data-task="${n}"${tm[1] === 'x' ? ' checked' : ''}>` +
        `<span>${inline(tm[2])}</span></label>${sub}</li>`;
    }
    return `<li>${inline(it.text)}${sub}</li>`;
  }).join('');
  const hasTasks = items.some((it) => /^\[( |x)\]/.test(it.text));
  const tag = ordered ? 'ol' : 'ul';
  return `<${tag}${hasTasks ? ' class="task-list"' : ''}>${lis}</${tag}>`;
}

// ---------- tables ----------
function splitRow(r) {
  return r.trim().replace(/^\|/, '').replace(/\|$/, '')
    .split(/(?<!\\)\|/).map((c) => c.trim().replace(/\\\|/g, '|'));
}
function renderTable(rows) {
  const head = splitRow(rows[0]);
  const body = rows.slice(2).map(splitRow);
  return `<div class="table-wrap"><table><thead><tr>${head.map((h) => `<th>${inline(h)}</th>`).join('')}</tr></thead>` +
    `<tbody>${body.map((r) => `<tr>${r.map((c) => `<td>${inline(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
}

// ---------- block markdown ----------
function isBlockStart(l) {
  return /^(```|:::|#{1,4}\s|>)/.test(l) || (MATH && /^\$\$/.test(l)) || LIST_RE.test(l) || /^---+\s*$/.test(l) || /^\|/.test(l);
}

function renderBlocks(src, ctx) {
  const lines = src.replace(/\r\n/g, '\n').split('\n');
  const out = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    let m;
    if (!line.trim()) { i++; continue; }

    if ((m = line.match(/^\s*```(\w*)\s*(.*)$/))) {
      const indent = line.match(/^\s*/)[0].length;
      const buf = [];
      i++;
      while (i < lines.length && !/^\s*```\s*$/.test(lines[i])) buf.push(lines[i++].slice(indent));
      i++;
      const [lang, info, code] = [m[1], m[2], buf.join('\n')];
      if (lang === 'quiz') out.push(renderQuiz(code, ctx));
      else if (lang === 'judge') {
        // A problem's test spec: hidden data the playground above it uses for other languages.
        try { JSON.parse(code); } catch (e) { warnings.push(`${ctx.file}: invalid judge spec: ${e.message}`); }
        out.push(`<script type="application/json" class="judge">${code.replace(/<\//g, '<\\/')}</script>`);
      }
      else if (lang === 'playground') out.push(renderPlayground(info, code));
      else out.push(renderCode(lang, info, code));
      continue;
    }

    if (MATH && /^\$\$/.test(line.trim())) {
      // display math: $$ on its own line … $$, or $$ … $$ on one line
      const one = line.trim().match(/^\$\$(.+)\$\$$/);
      let tex;
      if (one) { tex = one[1]; i++; }
      else {
        const buf = [];
        i++;
        while (i < lines.length && lines[i].trim() !== '$$') buf.push(lines[i++]);
        i++;
        tex = buf.join('\n');
      }
      out.push(`<div class="math math-block">${escapeHtml(tex.trim())}</div>`);
      continue;
    }

    if ((m = line.match(/^:::(\w+)\s*(.*)$/))) {
      // ::: blocks can nest (a :::solution inside a :::hard problem); fenced code inside is skipped over.
      const buf = [];
      let depth = 1, fence = false;
      i++;
      while (i < lines.length) {
        const l = lines[i];
        if (/^\s*```/.test(l)) fence = !fence;
        else if (!fence && /^:::\w+/.test(l)) depth++;
        else if (!fence && /^:::\s*$/.test(l) && --depth === 0) break;
        buf.push(l);
        i++;
      }
      i++;
      out.push(renderCallout(m[1], m[2], buf.join('\n'), ctx));
      continue;
    }

    if ((m = line.match(/^(#{1,4})\s+(.*)$/))) {
      const level = m[1].length;
      const id = slugify(m[2]);
      if (level === 2) ctx.outline.push({ id, title: m[2].replace(/`/g, '') });
      out.push(`<h${level} id="${id}">${inline(m[2])}</h${level}>`);
      i++;
      continue;
    }

    if (/^---+\s*$/.test(line)) { out.push('<hr>'); i++; continue; }

    if (line.startsWith('>')) {
      const buf = [];
      while (i < lines.length && lines[i].startsWith('>')) buf.push(lines[i++].replace(/^>\s?/, ''));
      out.push(`<blockquote>${renderBlocks(buf.join('\n'), ctx)}</blockquote>`);
      continue;
    }

    if (line.startsWith('|') && i + 1 < lines.length && /^\|?\s*:?-{2,}/.test(lines[i + 1])) {
      const rows = [];
      while (i < lines.length && lines[i].trim().startsWith('|')) rows.push(lines[i++]);
      out.push(renderTable(rows));
      continue;
    }

    if (LIST_RE.test(line)) {
      const buf = [];
      while (i < lines.length && lines[i].trim() && (LIST_RE.test(lines[i]) || /^\s+\S/.test(lines[i]))) buf.push(lines[i++]);
      out.push(renderList(buf, ctx));
      continue;
    }

    const buf = [line];
    i++;
    while (i < lines.length && lines[i].trim() && !isBlockStart(lines[i])) buf.push(lines[i++]);
    out.push(`<p>${inline(buf.join(' '))}</p>`);
  }
  return out.join('\n');
}

function toPlainText(html) {
  return html
    .replace(/<textarea[\s\S]*?<\/textarea>/g, ' ')
    .replace(/<script[\s\S]*?<\/script>/g, ' ')
    .replace(/<(span|div) class="math[^"]*">[\s\S]*?<\/\1>/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')
    .trim();
}

// ---------- build ----------
function compileFile(file, extra) {
  const src = fs.readFileSync(file, 'utf8');
  const { meta, body } = parseFrontmatter(src);
  const ctx = { file: path.relative(__dirname, file), outline: [], taskCount: 0 };
  const html = renderBlocks(body, ctx);
  if (!meta.title) warnings.push(`${ctx.file}: missing "title" in frontmatter`);
  return {
    ...extra,
    title: meta.title || path.basename(file, '.md'),
    minutes: meta.minutes ? Number(meta.minutes) : null,
    difficulty: meta.difficulty || null,
    time: meta.time || null,
    summary: meta.summary || '',
    html,
    outline: ctx.outline,
    tasks: ctx.taskCount,
    text: toPlainText(html).toLowerCase(),
  };
}

function buildProgram(meta) {
  const dir = path.join(CONTENT_DIR, meta.folder);
  const curriculum = JSON.parse(fs.readFileSync(path.join(dir, 'curriculum.json'), 'utf8'));
  const data = { ...meta, phases: [], modules: {}, items: {}, order: [] };
  MATH = !!meta.math;

  curriculum.phases.forEach((phase, pi) => {
    const p = { title: phase.title, description: phase.description, modules: [] };
    for (const mod of phase.modules) {
      const modDir = path.join(dir, mod.folder);
      const slug = stripNum(mod.folder);
      if (!fs.existsSync(modDir)) { warnings.push(`${meta.id}: missing module folder: ${mod.folder}`); continue; }
      const m = { slug, title: mod.title, icon: mod.icon, description: mod.description, phase: pi, lessons: [], project: null };

      const files = fs.readdirSync(modDir).filter((f) => f.endsWith('.md')).sort();
      for (const f of files) {
        if (f === 'project.md') continue;
        const id = `${slug}/${stripNum(f.replace(/\.md$/, ''))}`;
        data.items[id] = compileFile(path.join(modDir, f), { id, type: 'lesson', module: slug });
        m.lessons.push(id);
        data.order.push(id);
      }
      if (files.includes('project.md')) {
        const id = `${slug}/project`;
        data.items[id] = compileFile(path.join(modDir, 'project.md'), { id, type: 'project', module: slug });
        m.project = id;
        data.order.push(id);
      }
      data.modules[slug] = m;
      p.modules.push(slug);
    }
    data.phases.push(p);
  });
  return data;
}

function build() {
  const { programs } = JSON.parse(fs.readFileSync(path.join(CONTENT_DIR, 'programs.json'), 'utf8'));
  const out = { programs: programs.map((p) => p.id) };
  for (const meta of programs) {
    const data = buildProgram(meta);
    out[meta.id] = data;
    const lessons = Object.values(data.items).filter((x) => x.type === 'lesson').length;
    const projects = Object.values(data.items).filter((x) => x.type === 'project').length;
    console.log(`✔ ${meta.name}: ${Object.keys(data.modules).length} modules, ${lessons} lessons, ${projects} projects`);
  }

  fs.mkdirSync(path.dirname(OUT_FILE), { recursive: true });
  fs.writeFileSync(OUT_FILE,
    `/* AUTO-GENERATED by build.js — edit the files in /content instead. */\n` +
    `window.CURRICULUM = ${JSON.stringify(out)};\n`);
  warnings.forEach((w) => console.warn('⚠ ' + w));
  console.log(`✔ Wrote ${path.relative(__dirname, OUT_FILE)}`);
}

build();

if (process.argv.includes('--watch')) {
  console.log('👀 Watching /content for changes…');
  let t;
  fs.watch(CONTENT_DIR, { recursive: true }, () => {
    clearTimeout(t);
    t = setTimeout(() => { warnings.length = 0; try { build(); } catch (e) { console.error(e.message); } }, 150);
  });
}
