#!/usr/bin/env python3
"""Verify Big O content: Python problems pass their tests with the real solution,
every Python playground runs, and every C / C++ / Java / JavaScript snippet compiles (and runs if it has a main)."""
import re, sys, subprocess, tempfile, os, pathlib, glob, json, hashlib

ROOT = pathlib.Path(__file__).resolve().parents[2] / 'content' / 'dsa'
CACHE = pathlib.Path(os.environ.get('TMPDIR', '/tmp')) / 'bigo_verify_cache.json'
cache = json.loads(CACHE.read_text()) if CACHE.exists() else {}
fails = []
counts = {}

def bump(k): counts[k] = counts.get(k, 0) + 1

def run(cmd, cwd=None, inp='', timeout=30):
    try:
        r = subprocess.run(cmd, cwd=cwd, capture_output=True, text=True, timeout=timeout, input=inp)
    except subprocess.TimeoutExpired:
        return 1, f'TIMEOUT after {timeout}s'
    return r.returncode, r.stdout + r.stderr

def cached(kind, code, fn):
    key = hashlib.sha1((kind + code).encode()).hexdigest()
    if cache.get(key): return None
    err = fn()
    if err is None: cache[key] = True
    return err

def check_python(code, where, expect_tests=False):
    def go():
        rc, out = run([sys.executable, '-c', code], timeout=60)
        if rc: return out[-600:]
        if expect_tests:
            if '❌' in out or '✅' not in out: return 'tests not all passing:\n' + out[-800:]
        else:
            before = len(fails)
            check_outputs('python', code, out, where)
            if len(fails) > before: return fails.pop()
        return None
    err = cached('py', code, go)
    bump('python')
    if err: fails.append(f'{where}: {err}')

def check_c(code, where, lang):
    def go():
        with tempfile.TemporaryDirectory() as d:
            ext = 'c' if lang == 'c' else 'cpp'
            src = os.path.join(d, f'main.{ext}')
            open(src, 'w').write(code)
            cc = ['clang', '-std=c11'] if lang == 'c' else ['clang++', '-std=c++17']
            has_main = re.search(r'\bint\s+main\s*\(', code)
            if has_main:
                rc, out = run(cc + ['-Wall', '-o', os.path.join(d, 'a.out'), src, '-lm'])
                if rc: return out[-800:]
                rc, out = run([os.path.join(d, 'a.out')], inp='')
                if rc: return f'runtime exit {rc}: {out[-400:]}'
                before = len(fails)
                check_outputs(lang, code, out, where)
                if len(fails) > before: return fails.pop()
                return None
            rc, out = run(cc + ['-fsyntax-only', '-Wall', src])
            return out[-800:] if rc else None
    err = cached(lang, code, go)
    bump(lang)
    if err: fails.append(f'{where} [{lang}]: {err}')

def check_java(code, where):
    def go():
        with tempfile.TemporaryDirectory() as d:
            m = re.search(r'public\s+class\s+(\w+)', code)
            name = m.group(1) if m else 'Snippet'
            src = os.path.join(d, f'{name}.java')
            open(src, 'w').write(code)
            rc, out = run(['javac', '-d', d, src], timeout=60)
            if rc: return out[-800:]
            mm = re.search(r'(?:public\s+)?class\s+(\w+)[^{]*\{[^}]*?public\s+static\s+void\s+main', code, re.S)
            if re.search(r'public\s+static\s+void\s+main', code):
                main_cls = m.group(1) if m else (mm.group(1) if mm else None)
                if main_cls:
                    rc, out = run(['java', '-cp', d, main_cls], inp='')
                    if rc: return f'runtime: {out[-400:]}'
                    before = len(fails)
                    check_outputs('java', code, out, where)
                    if len(fails) > before: return fails.pop()
            return None
    err = cached('java', code, go)
    bump('java')
    if err: fails.append(f'{where} [java]: {err}')

def check_js(code, where):
    def go():
        with tempfile.TemporaryDirectory() as d:
            src = os.path.join(d, 's.js')
            open(src, 'w').write(code)
            rc, out = run(['node', '--check', src])
            if rc: return out[-600:]
            if 'console.log' in code:
                rc, out = run(['node', src], inp='')
                if rc: return f'runtime: {out[-400:]}'
                before = len(fails)
                check_outputs('js', code, out, where)
                if len(fails) > before: return fails.pop()
            return None
    err = cached('js', code, go)
    bump('js')
    if err: fails.append(f'{where} [js]: {err}')


PRINT_RE = {
    'python': re.compile(r'^(\s*)print\((.*)\)\s*#\s*(.+?)\s*$'),
    'c': re.compile(r'(?:printf|puts)\(.*;\s*/\*\s*(.+?)\s*\*/\s*$'),
    'cpp': re.compile(r'cout\s*<<.*;\s*//\s*(.+?)\s*$'),
    'java': re.compile(r'System\.out\.print(?:ln)?\(.*;\s*//\s*(.+?)\s*$'),
    'js': re.compile(r'console\.log\(.*;\s*//\s*(.+?)\s*$'),
}

def expected_core(comment):
    """The value part of a comment like '10 23', '(2, 3): 4 + 6' or '3: "ece"'."""
    c = comment.strip()
    for sep in (': ', '; ', ' (', ', instantly', ' ← ', ' <-'):
        k = c.find(sep)
        if k > 0: c = c[:k]
    return c.strip()

def looks_like_value(core):
    if ' ' in core and not re.search(r'[0-9\[\]{}()"\']', core):
        return False                      # prose like "insertion order", not a value
    return bool(core) and not re.match(r'^(try|change|note|the |this |a |an |run|ok|returns|prints|O\()', core, re.I)

def check_outputs(lang, code, out, where):
    """Each commented print's expected value must appear in the program's output."""
    for line in code.split('\n'):
        m = PRINT_RE[lang].search(line)
        if not m: continue
        core = expected_core(m.group(m.lastindex))
        if looks_like_value(core) and not any(part.strip() and part.strip() in out for part in [core] + core.split(' = ')):
            fails.append(f'{where} [{lang}] output check: expected "{core}" (from: {line.strip()[:90]})\n   actual output:\n{out[:500]}')

FENCE = re.compile(r'^```(\w*)([^\n]*)\n(.*?)^```\s*$', re.M | re.S)

def blocks_in(text):
    """All fenced blocks with their language and info string."""
    return [(m.group(1), m.group(2).strip(), m.group(3)) for m in FENCE.finditer(text)]

def problem_sections(text):
    """(level, title, body) for each :::easy/medium/hard block (handles nesting)."""
    out, lines, i = [], text.split('\n'), 0
    while i < len(lines):
        m = re.match(r'^:::(easy|medium|hard)\s*(.*)$', lines[i])
        if not m: i += 1; continue
        depth, fence, buf = 1, False, []
        i += 1
        while i < len(lines):
            l = lines[i]
            if re.match(r'^\s*```', l): fence = not fence
            elif not fence and re.match(r'^:::\w+', l): depth += 1
            elif not fence and re.match(r'^:::\s*$', l):
                depth -= 1
                if depth == 0: break
            buf.append(l); i += 1
        out.append((m.group(1), m.group(2), '\n'.join(buf)))
        i += 1
    return out

def main(paths):
    files = sorted(paths) if paths else sorted(glob.glob(str(ROOT / '*/*.md')))
    for f in files:
        text = open(f).read()
        rel = os.path.relpath(f, ROOT)
        if text.count('```') % 2: fails.append(f'{rel}: unbalanced code fences')
        opens = len(re.findall(r'^:::\w+', text, re.M)); closes = len(re.findall(r'^:::\s*$', text, re.M))
        if opens != closes: fails.append(f'{rel}: ::: blocks unbalanced ({opens} open, {closes} close)')
        prose = re.sub(r'^```.*?^```\s*$', '', text, flags=re.S | re.M)
        for line in prose.split('\n'):
            if re.sub(r'`[^`]*`', '', line).count('$') % 2:
                fails.append(f'{rel}: unbalanced $ in: {line[:100]}')
        probs = problem_sections(text)
        prob_bodies = [b for _, _, b in probs]
        # problems: playground + python solution must pass the tests
        for level, title, body in probs:
            where = f'{rel} :: {title}'
            pgs = [c for lang, info, c in blocks_in(body) if lang == 'playground']
            sol = re.search(r':::solution.*?^```python[^\n]*\n(.*?)^```', body, re.S | re.M)
            if not pgs: fails.append(f'{where}: no playground'); continue
            if not sol: fails.append(f'{where}: no python solution'); continue
            pg = pgs[0]
            if '# ---- tests ----' not in pg: fails.append(f'{where}: playground has no tests marker'); continue
            head, tests = pg.split('# ---- tests ----', 1)
            check_python(head + '\n' + sol.group(1) + '\n# ---- tests ----' + tests, where, expect_tests=True)
            bump('problems')
        # every fenced block anywhere
        for lang, info, code in blocks_in(text):
            if 'fragment' in info or 'output' in info: continue
            where = f'{rel}'
            if lang in ('c', 'cpp', 'java', 'javascript', 'js') and any(code in b for b in prob_bodies):
                continue    # problem solutions are run against their tests by verify_judge.py
            if lang == 'playground':
                if any(code in b for b in prob_bodies): continue   # checked above with its solution
                check_python(code, where + ' (playground)')
            elif lang == 'c': check_c(code, where, 'c')
            elif lang == 'cpp': check_c(code, where, 'cpp')
            elif lang == 'java': check_java(code, where)
            elif lang in ('javascript', 'js'): check_js(code, where)
            elif lang == 'python':
                uses = set(re.findall(r'\b(ListNode|TreeNode|Node|TrieNode)\b', code))
                defines = set(re.findall(r'^class (\w+)', code, re.M))
                if re.search(r'^\s*(def|class) ', code, re.M) and uses <= defines:
                    check_python(code, where + ' (python)')
    CACHE.write_text(json.dumps(cache))
    print('checked:', counts)
    if fails:
        print(f'\n{len(fails)} FAILURE(S):')
        for f in fails: print('—', f, '\n')
        sys.exit(1)
    print('all good ✅')

main(sys.argv[1:])
