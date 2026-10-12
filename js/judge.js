/* =========================================================
   Judge: turns a problem's language-neutral test spec into starter code and a test
   harness for JavaScript, C, C++ and Java. Used by the app (in the browser) and by the
   content checks (in Node), so learners run exactly the tests the solutions were verified with.

   A spec (written as a ```judge block in a problem's Markdown) looks like:
     { "py": "running_sum", "params": [["nums", "int[]"]], "returns": "int[]",
       "cases": [{ "args": [[1, 2, 3]], "expected": "[1,3,6]", "label": "running_sum([1, 2, 3])" }] }
   or, for "design a class" problems:
     { "class": "MinStack", "ctor": [], "methods": { "push": [[["x", "int"]], "void"], ... },
       "cases": [{ "ops": [["push", [1]], ...], "expected": [null, ...], "label": "…" }] }

   Types: int, long, double, bool, string, int[], int[][], string[], string[][], char[][],
          ListNode, ListNode[], TreeNode, void.
   Expected values are canonical JSON strings (no spaces); "compare" can be
   "exact" (default), "unordered" (outer list order doesn't matter) or
   "nested" (neither outer nor inner order matters). Doubles compare within 1e-6.
   ========================================================= */
(function (root) {
  'use strict';

  const LANGS = ['python', 'javascript', 'c', 'cpp', 'java'];
  const camel = (s) => s.replace(/_([a-z0-9])/g, (_, c) => c.toUpperCase());
  const pascal = (s) => camel(s).replace(/^./, (c) => c.toUpperCase());
  const lowerFirst = (s) => s.replace(/^./, (c) => c.toLowerCase());
  const nameFor = (spec, lang) => (lang === 'c' ? spec.c || spec.py : spec.name || camel(spec.py));
  const paramName = (p) => p[0];
  const paramType = (p) => p[1];
  const javaParamType = (p) => (p[2] && p[2].java) || null;

  const cStr = (s) => '"' + String(s).replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/\n/g, '\\n') + '"';
  const dbl = (x) => (Number.isInteger(x) ? x.toFixed(1) : String(x));

  // ---------------------------------------------------------------- starter code
  const C_TYPES = { int: 'int', long: 'long long', double: 'double', bool: 'bool', string: 'char*', ListNode: 'struct ListNode*', TreeNode: 'struct TreeNode*', void: 'void' };
  function cParams(params) {
    const out = [];
    for (const p of params) {
      const n = paramName(p), t = paramType(p);
      if (t === 'int[]') out.push(`int* ${n}`, `int ${n}Size`);
      else if (t === 'int[][]') out.push(`int** ${n}`, `int ${n}Size`, `int* ${n}ColSize`);
      else if (t === 'string[]') out.push(`char** ${n}`, `int ${n}Size`);
      else if (t === 'char[][]') out.push(`char** ${n}`, `int ${n}Size`, `int* ${n}ColSize`);
      else if (t === 'ListNode[]') out.push(`struct ListNode** ${n}`, `int ${n}Size`);
      else out.push(`${C_TYPES[t]} ${n}`);
    }
    return out;
  }
  function cReturn(t) {
    if (t === 'int[]') return ['int*', ['int* returnSize']];
    if (t === 'int[][]') return ['int**', ['int* returnSize', 'int** returnColumnSizes']];
    if (t === 'string[]') return ['char**', ['int* returnSize']];
    if (t === 'string[][]') return ['char***', ['int* returnSize', 'int** returnColumnSizes']];
    return [C_TYPES[t], []];
  }
  const CPP_TYPES = { int: 'int', long: 'long long', double: 'double', bool: 'bool', string: 'string', 'int[]': 'vector<int>', 'int[][]': 'vector<vector<int>>', 'string[]': 'vector<string>', 'string[][]': 'vector<vector<string>>', 'char[][]': 'vector<vector<char>>', ListNode: 'ListNode*', 'ListNode[]': 'vector<ListNode*>', TreeNode: 'TreeNode*', void: 'void' };
  const cppParam = (p) => {
    const t = paramType(p), base = CPP_TYPES[t];
    return /vector|string/.test(base) ? `${base}& ${paramName(p)}` : `${base} ${paramName(p)}`;
  };
  const JAVA_TYPES = { int: 'int', long: 'long', double: 'double', bool: 'boolean', string: 'String', 'int[]': 'int[]', 'int[][]': 'int[][]', 'string[]': 'String[]', 'string[][]': 'List<List<String>>', 'char[][]': 'char[][]', ListNode: 'ListNode', 'ListNode[]': 'ListNode[]', TreeNode: 'TreeNode', void: 'void' };
  const JAVA_RETURNS = { 'int[]': 'int[]', 'int[][]': 'int[][]', 'string[]': 'List<String>', 'string[][]': 'List<List<String>>' };
  const javaParam = (p) => `${javaParamType(p) || JAVA_TYPES[paramType(p)]} ${paramName(p)}`;
  const JS_DEFAULT = { int: '0', long: '0', double: '0', bool: 'false', string: '""', void: '' };

  function usesType(spec, re) {
    const types = [];
    if (spec.params) spec.params.forEach((p) => types.push(paramType(p)));
    if (spec.returns) types.push(spec.returns);
    if (spec.methods) Object.values(spec.methods).forEach(([ps, r]) => { ps.forEach((p) => types.push(paramType(p))); types.push(r); });
    if (spec.ctor) spec.ctor.forEach((p) => types.push(paramType(p)));
    return types.some((t) => re.test(t));
  }

  function nodeComment(spec, lang) {
    const out = [];
    const list = usesType(spec, /^ListNode/), tree = usesType(spec, /^TreeNode/);
    if (lang === 'c') {
      if (list) out.push(' * struct ListNode { int val; struct ListNode *next; };   (also typedef\'d as ListNode)');
      if (tree) out.push(' * struct TreeNode { int val; struct TreeNode *left, *right; };   (also typedef\'d as TreeNode)');
    } else if (lang === 'cpp') {
      if (list) out.push(' * struct ListNode { int val; ListNode* next; ListNode(); ListNode(int x); ListNode(int x, ListNode* next); };');
      if (tree) out.push(' * struct TreeNode { int val; TreeNode *left, *right; TreeNode(); TreeNode(int x); TreeNode(int x, TreeNode* l, TreeNode* r); };');
    } else if (lang === 'java') {
      if (list) out.push(' * class ListNode { int val; ListNode next; ListNode(); ListNode(int val); ListNode(int val, ListNode next); }');
      if (tree) out.push(' * class TreeNode { int val; TreeNode left, right; TreeNode(); TreeNode(int val); TreeNode(int val, TreeNode left, TreeNode right); }');
    } else if (lang === 'javascript') {
      if (list) out.push(' * class ListNode { constructor(val = 0, next = null) }');
      if (tree) out.push(' * class TreeNode { constructor(val = 0, left = null, right = null) }');
    }
    return out.length ? `/* Already defined for you:\n${out.join('\n')}\n */\n` : '';
  }

  const C_HEADERS = '#include <stdbool.h>\n#include <stdlib.h>\n#include <string.h>\n\n';
  const CPP_INCLUDES = '#include <algorithm>\n#include <climits>\n#include <cmath>\n#include <cstdint>\n#include <cstdlib>\n#include <deque>\n#include <functional>\n#include <iomanip>\n#include <iostream>\n#include <list>\n#include <map>\n#include <memory>\n#include <numeric>\n#include <queue>\n#include <set>\n#include <sstream>\n#include <stack>\n#include <string>\n#include <tuple>\n#include <unordered_map>\n#include <unordered_set>\n#include <utility>\n#include <vector>\n';
  const CPP_HEADERS = CPP_INCLUDES + 'using namespace std;\n\n';
  const JAVA_IMPORTS = 'import java.util.*;\n\n';

  function codecStarter(spec, lang) {
    const note = nodeComment(spec, lang);
    if (lang === 'javascript') return `${note}function serialize(root) {\n  // Turn the tree into a string\n}\n\nfunction deserialize(data) {\n  // Rebuild the same tree from the string\n}\n`;
    if (lang === 'cpp') return `${CPP_HEADERS}${note}string serialize(TreeNode* root) {\n    // Turn the tree into a string\n    return "";\n}\n\nTreeNode* deserialize(string data) {\n    // Rebuild the same tree from the string\n    return nullptr;\n}\n`;
    if (lang === 'java') return `${JAVA_IMPORTS}${note}class Codec {\n    public String serialize(TreeNode root) {\n        return "";\n    }\n\n    public TreeNode deserialize(String data) {\n        return null;\n    }\n}\n`;
    if (lang === 'c') return `${C_HEADERS}${note}/* Return a string from malloc. */\nchar* serialize(struct TreeNode* root) {\n    char* s = malloc(1);\n    s[0] = '\\0';\n    return s;\n}\n\nstruct TreeNode* deserialize(char* data) {\n    return NULL;\n}\n`;
    return '';
  }

  function starter(spec, lang) {
    if (spec.class) return classStarter(spec, lang);
    if (spec.roundtrip) return codecStarter(spec, lang);
    const n = nameFor(spec, lang), ps = spec.params, r = spec.returns;
    const note = nodeComment(spec, lang);
    if (lang === 'javascript') {
      return `${note}function ${n}(${ps.map(paramName).join(', ')}) {\n  // Write your solution here\n}\n`;
    }
    if (lang === 'cpp') {
      return `${CPP_HEADERS}${note}${CPP_TYPES[r]} ${n}(${ps.map(cppParam).join(', ')}) {\n    // Write your solution here\n${r === 'void' ? '' : `    return {};\n`}}\n`;
    }
    if (lang === 'java') {
      const ret = JAVA_RETURNS[r] || JAVA_TYPES[r];
      const def = r === 'void' ? '' : `        return ${ret === 'boolean' ? 'false' : /^(int|long|double)$/.test(ret) ? '0' : 'null'};\n`;
      return `${JAVA_IMPORTS}${note}class Solution {\n    ${ret} ${n}(${ps.map(javaParam).join(', ')}) {\n        // Write your solution here\n${def}    }\n}\n`;
    }
    if (lang === 'c') {
      const [ret, extra] = cReturn(r);
      const sig = `${ret} ${n}(${[...cParams(ps), ...extra].join(', ')})`;
      const hint = extra.length ? `    /* Set *returnSize${extra.length > 1 ? ' and *returnColumnSizes' : ''}; return memory from malloc. */\n` : '';
      const def = r === 'void' ? '' : `    return ${ret === 'bool' ? 'false' : /\*/.test(ret) ? 'NULL' : '0'};\n`;
      return `${C_HEADERS}${note}${sig} {\n${hint}    // Write your solution here\n${def}}\n`;
    }
    return '';
  }

  function classStarter(spec, lang) {
    const cls = spec.class, note = nodeComment(spec, lang);
    const methods = Object.entries(spec.methods);
    if (lang === 'javascript') {
      return `${note}class ${cls} {\n  constructor(${spec.ctor.map(paramName).join(', ')}) {\n  }\n\n` +
        methods.map(([m, [ps]]) => `  ${camel(m)}(${ps.map(paramName).join(', ')}) {\n  }`).join('\n\n') + '\n}\n';
    }
    if (lang === 'cpp') {
      return `${CPP_HEADERS}${note}class ${cls} {\npublic:\n    ${cls}(${spec.ctor.map(cppParam).join(', ')}) {\n    }\n\n` +
        methods.map(([m, [ps, r]]) => `    ${CPP_TYPES[r]} ${camel(m)}(${ps.map(cppParam).join(', ')}) {\n${r === 'void' ? '' : '        return {};\n'}    }`).join('\n\n') + '\n};\n';
    }
    if (lang === 'java') {
      return `${JAVA_IMPORTS}${note}class ${cls} {\n    ${cls}(${spec.ctor.map(javaParam).join(', ')}) {\n    }\n\n` +
        methods.map(([m, [ps, r]]) => {
          const t = JAVA_RETURNS[r] || JAVA_TYPES[r];
          const def = r === 'void' ? '' : `        return ${t === 'boolean' ? 'false' : /^(int|long|double)$/.test(t) ? '0' : 'null'};\n`;
          return `    ${t} ${camel(m)}(${ps.map(javaParam).join(', ')}) {\n${def}    }`;
        }).join('\n\n') + '\n}\n';
    }
    if (lang === 'c') {
      const pre = lowerFirst(cls);
      let s = `${C_HEADERS}${note}typedef struct {\n    // Your fields here\n} ${cls};\n\n${cls}* ${pre}Create(${cParams(spec.ctor).join(', ')}) {\n    ${cls}* obj = malloc(sizeof(${cls}));\n    return obj;\n}\n\n`;
      for (const [m, [ps, r]] of methods) {
        const [ret] = cReturn(r);
        s += `${ret} ${pre}${pascal(m)}(${[`${cls}* obj`, ...cParams(ps)].join(', ')}) {\n${r === 'void' ? '' : `    return ${ret === 'bool' ? 'false' : '0'};\n`}}\n\n`;
      }
      return s + `void ${pre}Free(${cls}* obj) {\n    free(obj);\n}\n`;
    }
    return '';
  }

  // ---------------------------------------------------------------- literals
  function jsLit(v, t) {
    if (t === 'ListNode') return `jt_list(${JSON.stringify(v)})`;
    if (t === 'ListNode[]') return `[${v.map((x) => jsLit(x, 'ListNode')).join(', ')}]`;
    if (t === 'TreeNode') return `jt_tree(${JSON.stringify(v)})`;
    return JSON.stringify(v);
  }
  function cppLit(v, t) {
    switch (t) {
      case 'int': return String(v);
      case 'long': return `${v}LL`;
      case 'double': return dbl(v);
      case 'bool': return v ? 'true' : 'false';
      case 'string': return `string(${cStr(v)})`;
      case 'int[]': return `vector<int>{${v.join(', ')}}`;
      case 'int[][]': return `vector<vector<int>>{${v.map((r) => `{${r.join(', ')}}`).join(', ')}}`;
      case 'string[]': return `vector<string>{${v.map(cStr).join(', ')}}`;
      case 'char[][]': return `vector<vector<char>>{${v.map((r) => `{${r.map((c) => `'${c}'`).join(', ')}}`).join(', ')}}`;
      case 'ListNode': return `jt_list({${v.join(', ')}})`;
      case 'ListNode[]': return `vector<ListNode*>{${v.map((x) => cppLit(x, 'ListNode')).join(', ')}}`;
      case 'TreeNode': return `jt_tree({${v.map((x) => (x === null ? 'JT_NIL' : x)).join(', ')}})`;
    }
    throw new Error(`cpp literal: ${t}`);
  }
  function javaLit(v, t, override) {
    if (override && /^List<String>$/.test(override)) return `new ArrayList<>(Arrays.asList(${v.map(cStr).join(', ')}))`;
    switch (t) {
      case 'int': return String(v);
      case 'long': return `${v}L`;
      case 'double': return dbl(v);
      case 'bool': return v ? 'true' : 'false';
      case 'string': return cStr(v);
      case 'int[]': return `new int[]{${v.join(', ')}}`;
      case 'int[][]': return `new int[][]{${v.map((r) => `{${r.join(', ')}}`).join(', ')}}`;
      case 'string[]': return `new String[]{${v.map(cStr).join(', ')}}`;
      case 'char[][]': return `new char[][]{${v.map((r) => `{${r.map((c) => `'${c}'`).join(', ')}}`).join(', ')}}`;
      case 'ListNode': return `jt_list(new int[]{${v.join(', ')}})`;
      case 'ListNode[]': return `new ListNode[]{${v.map((x) => javaLit(x, 'ListNode')).join(', ')}}`;
      case 'TreeNode': return `jt_tree(new Integer[]{${v.map((x) => (x === null ? 'null' : x)).join(', ')}})`;
    }
    throw new Error(`java literal: ${t}`);
  }
  // C needs declarations, so each argument becomes setup lines plus the expressions to pass.
  function cArg(v, t, id) {
    const setup = [], pass = [];
    const ints = (a) => (a.length ? a.join(', ') : '0');
    switch (t) {
      case 'int': case 'long': pass.push(String(v)); break;
      case 'double': pass.push(dbl(v)); break;
      case 'bool': pass.push(v ? 'true' : 'false'); break;
      case 'string': setup.push(`char ${id}[] = ${cStr(v)};`); pass.push(id); break;
      case 'int[]':
        setup.push(`int ${id}[] = {${ints(v)}};`); pass.push(id, String(v.length)); break;
      case 'int[][]':
      case 'char[][]': {
        const isChar = t === 'char[][]';
        v.forEach((r, i) => setup.push(isChar
          ? `char ${id}_${i}[] = {${r.length ? r.map((c) => `'${c}'`).join(', ') : "'\\0'"}};`
          : `int ${id}_${i}[] = {${ints(r)}};`));
        setup.push(`${isChar ? 'char' : 'int'}* ${id}[] = {${v.length ? v.map((_, i) => `${id}_${i}`).join(', ') : 'NULL'}};`);
        setup.push(`int ${id}Cols[] = {${ints(v.map((r) => r.length))}};`);
        pass.push(id, String(v.length), `${id}Cols`);
        break;
      }
      case 'string[]':
        v.forEach((s, i) => setup.push(`char ${id}_${i}[] = ${cStr(s)};`));
        setup.push(`char* ${id}[] = {${v.length ? v.map((_, i) => `${id}_${i}`).join(', ') : 'NULL'}};`);
        pass.push(id, String(v.length));
        break;
      case 'ListNode': {
        setup.push(`int ${id}_v[] = {${ints(v)}};`);
        pass.push(`jt_list(${id}_v, ${v.length})`);
        break;
      }
      case 'ListNode[]':
        v.forEach((l, i) => setup.push(`int ${id}_${i}[] = {${ints(l)}};`));
        setup.push(`struct ListNode* ${id}[] = {${v.length ? v.map((l, i) => `jt_list(${id}_${i}, ${l.length})`).join(', ') : 'NULL'}};`);
        pass.push(id, String(v.length));
        break;
      case 'TreeNode':
        setup.push(`long long ${id}_v[] = {${v.length ? v.map((x) => (x === null ? 'JT_NIL' : x)).join(', ') : '0'}};`);
        pass.push(`jt_tree(${id}_v, ${v.length})`);
        break;
      default: throw new Error(`c arg: ${t}`);
    }
    return { setup, pass };
  }

  // ---------------------------------------------------------------- harness preludes
  const JS_PRELUDE = `
class ListNode { constructor(val = 0, next = null) { this.val = val; this.next = next; } }
class TreeNode { constructor(val = 0, left = null, right = null) { this.val = val; this.left = left; this.right = right; } }
`;
  const JS_HARNESS = `
function jt_list(a) { let h = null; for (let i = a.length - 1; i >= 0; i--) h = new ListNode(a[i], h); return h; }
function jt_tree(a) {
  if (!a.length || a[0] === null) return null;
  const root = new TreeNode(a[0]), q = [root]; let i = 1, h = 0;
  while (h < q.length && i < a.length) {
    const n = q[h++];
    if (i < a.length && a[i] !== null) { n.left = new TreeNode(a[i]); q.push(n.left); } i++;
    if (i < a.length && a[i] !== null) { n.right = new TreeNode(a[i]); q.push(n.right); } i++;
  }
  return root;
}
function __norm(v) {
  if (v === undefined) return null;
  if (v && typeof v === 'object' && !Array.isArray(v)) {
    if (ArrayBuffer.isView(v)) return Array.from(v);
    if ('next' in v) { const out = []; for (let n = v; n; n = n.next) out.push(n.val); return out; }
    if ('left' in v || 'right' in v) {
      const out = [], q = [v]; let h = 0;
      while (h < q.length) { const n = q[h++]; if (n) { out.push(n.val); q.push(n.left || null, n.right || null); } else out.push(null); }
      while (out.length && out[out.length - 1] === null) out.pop();
      return out;
    }
  }
  if (Array.isArray(v)) return v.map(__norm);
  return v;
}
function __json(v) { return JSON.stringify(v, (k, x) => (typeof x === 'bigint' ? '__BIG' + x : x)).replace(/"__BIG(-?\\d+)"/g, '$1'); }
function __ser(v) { return __json(__norm(v)); }
function __canon(v, mode) {
  v = __norm(v);
  if (mode === 'unordered' && Array.isArray(v)) return '[' + v.map(__json).sort().join(',') + ']';
  if (mode === 'nested' && Array.isArray(v)) return '[' + v.map((r) => (Array.isArray(r) ? '[' + r.map(__json).sort().join(',') + ']' : __json(r))).sort().join(',') + ']';
  return __json(v);
}
let __passed = 0, __total = 0;
function __check(label, fn, expected, mode) {
  __total++;
  let got;
  try { got = fn(); } catch (e) { console.log('❌ ' + label + '  →  error: ' + (e && e.message || e)); return; }
  let ok, shown;
  if (mode === 'float') { got = Number(got); ok = Math.abs(got - expected) <= 1e-6 * Math.max(1, Math.abs(expected)); shown = String(got); expected = String(expected); }
  else { shown = __canon(got, mode); ok = shown === expected; }
  if (ok) { __passed++; console.log('✅ ' + label); }
  else console.log('❌ ' + label + '  →  got ' + shown + ', expected ' + expected);
}
`;

  const C_PRELUDE = `#include <stdbool.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <math.h>
#include <limits.h>
struct ListNode { int val; struct ListNode *next; };
struct TreeNode { int val; struct TreeNode *left, *right; };
typedef struct ListNode ListNode;
typedef struct TreeNode TreeNode;
`;
  const C_HARNESS = `
#define JT_NIL (-9223372036854775807LL - 1)
typedef struct { char *s; size_t n, cap; } __SB;
static void __add(__SB *b, const char *t) {
  size_t k = strlen(t);
  if (b->n + k + 1 > b->cap) { b->cap = (b->n + k + 1) * 2; b->s = realloc(b->s, b->cap); }
  memcpy(b->s + b->n, t, k + 1); b->n += k;
}
static void __addi(__SB *b, long long x) { char t[32]; snprintf(t, sizeof t, "%lld", x); __add(b, t); }
static void __adds(__SB *b, const char *s) { __add(b, "\\""); __add(b, s ? s : ""); __add(b, "\\""); }
static void __addc(__SB *b, char c) { char t[2] = {c, 0}; __adds(b, t); }
static char *__done(__SB *b) { if (!b->s) { b->s = malloc(1); b->s[0] = 0; } return b->s; }
static struct ListNode *jt_list(int *a, int n) {
  struct ListNode *h = NULL;
  for (int i = n - 1; i >= 0; i--) { struct ListNode *x = malloc(sizeof *x); x->val = a[i]; x->next = h; h = x; }
  return h;
}
static struct TreeNode *jt_tnode(int v) { struct TreeNode *t = calloc(1, sizeof *t); t->val = v; return t; }
static struct TreeNode *jt_tree(long long *a, int n) {
  if (n == 0 || a[0] == JT_NIL) return NULL;
  struct TreeNode **q = malloc(n * sizeof *q); int h = 0, tl = 0, i = 1;
  struct TreeNode *root = jt_tnode((int)a[0]); q[tl++] = root;
  while (h < tl && i < n) {
    struct TreeNode *x = q[h++];
    if (i < n && a[i] != JT_NIL) { x->left = jt_tnode((int)a[i]); q[tl++] = x->left; } i++;
    if (i < n && a[i] != JT_NIL) { x->right = jt_tnode((int)a[i]); q[tl++] = x->right; } i++;
  }
  free(q); return root;
}
static char *__ser_int(long long x) { __SB b = {0}; __addi(&b, x); return __done(&b); }
static char *__ser_bool(bool x) { return strdup(x ? "true" : "false"); }
static char *__ser_str(const char *s) { __SB b = {0}; __adds(&b, s); return __done(&b); }
static int __cmps(const void *a, const void *b) { return strcmp(*(char *const *)a, *(char *const *)b); }
static char *__join(char **items, int n, bool sorted) {
  if (sorted) qsort(items, n, sizeof(char *), __cmps);
  __SB b = {0}; __add(&b, "[");
  for (int i = 0; i < n; i++) { if (i) __add(&b, ","); __add(&b, items[i]); }
  __add(&b, "]"); return __done(&b);
}
static char *__ser_ints(int *a, int n, bool sorted) {
  char **it = malloc((n ? n : 1) * sizeof(char *));
  for (int i = 0; i < n; i++) it[i] = __ser_int(a[i]);
  return __join(it, n, sorted);
}
static char *__ser_ints2(int **a, int rows, int *cols, int mode) {   /* mode 0 exact, 1 unordered, 2 nested */
  char **it = malloc((rows ? rows : 1) * sizeof(char *));
  for (int i = 0; i < rows; i++) it[i] = __ser_ints(a[i], cols ? cols[i] : 0, mode == 2);
  return __join(it, rows, mode > 0);
}
static char *__ser_strs(char **a, int n, bool sorted) {
  char **it = malloc((n ? n : 1) * sizeof(char *));
  for (int i = 0; i < n; i++) it[i] = __ser_str(a[i]);
  return __join(it, n, sorted);
}
static char *__ser_strs2(char ***a, int rows, int *cols, int mode) {
  char **it = malloc((rows ? rows : 1) * sizeof(char *));
  for (int i = 0; i < rows; i++) it[i] = __ser_strs(a[i], cols ? cols[i] : 0, mode == 2);
  return __join(it, rows, mode > 0);
}
static char *__ser_grid(char **g, int rows, int *cols) {
  char **it = malloc((rows ? rows : 1) * sizeof(char *));
  for (int i = 0; i < rows; i++) {
    char **cs = malloc((cols[i] ? cols[i] : 1) * sizeof(char *));
    for (int j = 0; j < cols[i]; j++) { __SB b = {0}; __addc(&b, g[i][j]); cs[j] = __done(&b); }
    it[i] = __join(cs, cols[i], false);
  }
  return __join(it, rows, false);
}
static char *__ser_list(struct ListNode *h) {
  __SB b = {0}; __add(&b, "[");
  for (int i = 0; h && i < 100000; h = h->next, i++) { if (i) __add(&b, ","); __addi(&b, h->val); }
  __add(&b, "]"); return __done(&b);
}
static char *__ser_tree(struct TreeNode *root) {
  __SB b = {0}; __add(&b, "[");
  if (root) {
    int cap = 1024, h = 0, tl = 0; struct TreeNode **q = malloc(cap * sizeof *q); q[tl++] = root;
    int last = 0; char **vals = malloc(cap * sizeof(char *)); int nv = 0, vcap = cap;
    while (h < tl) {
      struct TreeNode *x = q[h++];
      if (nv == vcap) { vcap *= 2; vals = realloc(vals, vcap * sizeof(char *)); }
      if (x) {
        vals[nv++] = __ser_int(x->val); last = nv;
        if (tl + 2 > cap) { cap *= 2; q = realloc(q, cap * sizeof *q); }
        q[tl++] = x->left; q[tl++] = x->right;
      } else vals[nv++] = strdup("null");
    }
    for (int i = 0; i < last; i++) { if (i) __add(&b, ","); __add(&b, vals[i]); }
  }
  __add(&b, "]"); return __done(&b);
}
static int __passed = 0, __total = 0;
static void __check(const char *label, const char *got, const char *expected) {
  __total++;
  if (strcmp(got, expected) == 0) { __passed++; printf("✅ %s\\n", label); }
  else printf("❌ %s  →  got %s, expected %s\\n", label, got, expected);
  fflush(stdout);
}
static void __checkf(const char *label, double got, double expected) {
  __total++;
  if (fabs(got - expected) <= 1e-6 * (fabs(expected) > 1 ? fabs(expected) : 1)) { __passed++; printf("✅ %s\\n", label); }
  else printf("❌ %s  →  got %.10g, expected %.10g\\n", label, got, expected);
  fflush(stdout);
}
`;

  const CPP_PRELUDE = `${CPP_INCLUDES}using namespace std;
struct ListNode { int val; ListNode *next; ListNode() : val(0), next(nullptr) {} ListNode(int x) : val(x), next(nullptr) {} ListNode(int x, ListNode *n) : val(x), next(n) {} };
struct TreeNode { int val; TreeNode *left, *right; TreeNode() : val(0), left(nullptr), right(nullptr) {} TreeNode(int x) : val(x), left(nullptr), right(nullptr) {} TreeNode(int x, TreeNode *l, TreeNode *r) : val(x), left(l), right(r) {} };
`;
  const CPP_HARNESS = `
const long long JT_NIL = LLONG_MIN;
ListNode* jt_list(vector<int> a) { ListNode* h = nullptr; for (int i = (int)a.size() - 1; i >= 0; i--) h = new ListNode(a[i], h); return h; }
TreeNode* jt_tree(vector<long long> a) {
  if (a.empty() || a[0] == JT_NIL) return nullptr;
  TreeNode* root = new TreeNode((int)a[0]); deque<TreeNode*> q{root}; size_t i = 1;
  while (!q.empty() && i < a.size()) {
    TreeNode* n = q.front(); q.pop_front();
    if (i < a.size() && a[i] != JT_NIL) { n->left = new TreeNode((int)a[i]); q.push_back(n->left); } i++;
    if (i < a.size() && a[i] != JT_NIL) { n->right = new TreeNode((int)a[i]); q.push_back(n->right); } i++;
  }
  return root;
}
string __q(const string& s) { string o = "\\""; for (char c : s) { if (c == '"' || c == '\\\\') o += '\\\\'; o += c; } return o + "\\""; }
string __ser(int x) { return to_string(x); }
string __ser(long x) { return to_string(x); }
string __ser(long long x) { return to_string(x); }
string __ser(unsigned x) { return to_string(x); }
string __ser(size_t x) { return to_string(x); }
string __ser(bool x) { return x ? "true" : "false"; }
string __ser(char c) { return __q(string(1, c)); }
string __ser(const string& s) { return __q(s); }
string __ser(const char* s) { return __q(s); }
string __ser(ListNode* h) { string o = "["; for (int i = 0; h && i < 100000; h = h->next, i++) { if (i) o += ","; o += to_string(h->val); } return o + "]"; }
string __ser(TreeNode* root) {
  vector<string> v; deque<TreeNode*> q; if (root) q.push_back(root);
  while (!q.empty()) { TreeNode* n = q.front(); q.pop_front(); if (n) { v.push_back(to_string(n->val)); q.push_back(n->left); q.push_back(n->right); } else v.push_back("null"); }
  while (!v.empty() && v.back() == "null") v.pop_back();
  string o = "["; for (size_t i = 0; i < v.size(); i++) { if (i) o += ","; o += v[i]; } return o + "]";
}
template <class T> string __ser(const vector<T>& a);
string __join(vector<string> it, bool sorted) { if (sorted) sort(it.begin(), it.end()); string o = "["; for (size_t i = 0; i < it.size(); i++) { if (i) o += ","; o += it[i]; } return o + "]"; }
template <class T> string __ser(const vector<T>& a) { vector<string> it; for (const auto& x : a) it.push_back(__ser(x)); return __join(it, false); }
template <class T> string __canon(const T& v, int mode) { return __ser(v); }
template <class T> string __canon(const vector<T>& v, int mode) {
  if (mode == 0) return __ser(v);
  vector<string> it; for (const auto& x : v) it.push_back(__ser(x)); return __join(it, true);
}
template <class T> string __canon(const vector<vector<T>>& v, int mode) {
  if (mode == 0) return __ser(v);
  vector<string> it;
  for (const auto& r : v) { vector<string> in; for (const auto& x : r) in.push_back(__ser(x)); it.push_back(__join(in, mode == 2)); }
  return __join(it, true);
}
int __passed = 0, __total = 0;
void __check(const string& label, const string& got, const string& expected) {
  __total++;
  if (got == expected) { __passed++; cout << "✅ " << label << endl; }
  else cout << "❌ " << label << "  →  got " << got << ", expected " << expected << endl;
}
void __checkf(const string& label, double got, double expected) {
  __total++;
  if (fabs(got - expected) <= 1e-6 * max(1.0, fabs(expected))) { __passed++; cout << "✅ " << label << endl; }
  else cout << "❌ " << label << "  →  got " << setprecision(10) << got << ", expected " << expected << endl;
}
`;

  const JAVA_PRELUDE = `import java.util.*;
`;
  const JAVA_NODES = `
class ListNode { int val; ListNode next; ListNode() {} ListNode(int val) { this.val = val; } ListNode(int val, ListNode next) { this.val = val; this.next = next; } }
class TreeNode { int val; TreeNode left, right; TreeNode() {} TreeNode(int val) { this.val = val; } TreeNode(int val, TreeNode left, TreeNode right) { this.val = val; this.left = left; this.right = right; } }
`;
  const JAVA_HELPERS = `
  static int __passed = 0, __total = 0;
  static Object __nodes(Object o) { return o == null ? new int[0] : o; }
  static ListNode jt_list(int[] a) { ListNode h = null; for (int i = a.length - 1; i >= 0; i--) h = new ListNode(a[i], h); return h; }
  static TreeNode jt_tree(Integer[] a) {
    if (a.length == 0 || a[0] == null) return null;
    TreeNode root = new TreeNode(a[0]); ArrayDeque<TreeNode> q = new ArrayDeque<>(); q.add(root); int i = 1;
    while (!q.isEmpty() && i < a.length) {
      TreeNode n = q.poll();
      if (i < a.length && a[i] != null) { n.left = new TreeNode(a[i]); q.add(n.left); } i++;
      if (i < a.length && a[i] != null) { n.right = new TreeNode(a[i]); q.add(n.right); } i++;
    }
    return root;
  }
  static String __q(String s) { return "\\"" + s.replace("\\\\", "\\\\\\\\").replace("\\"", "\\\\\\"") + "\\""; }
  static List<Object> __items(Object o) {
    List<Object> out = new ArrayList<>();
    if (o instanceof int[]) for (int x : (int[]) o) out.add(x);
    else if (o instanceof long[]) for (long x : (long[]) o) out.add(x);
    else if (o instanceof char[]) for (char x : (char[]) o) out.add(x);
    else if (o instanceof boolean[]) for (boolean x : (boolean[]) o) out.add(x);
    else if (o instanceof Object[]) out.addAll(Arrays.asList((Object[]) o));
    else if (o instanceof Collection) out.addAll((Collection<?>) o);
    return out;
  }
  static boolean __isList(Object o) { return o instanceof int[] || o instanceof long[] || o instanceof char[] || o instanceof boolean[] || o instanceof Object[] || o instanceof Collection; }
  static String __join(List<String> it, boolean sorted) { if (sorted) Collections.sort(it); return "[" + String.join(",", it) + "]"; }
  static String __ser(Object o) {
    if (o == null) return "null";
    if (o instanceof String) return __q((String) o);
    if (o instanceof Character) return __q(String.valueOf(o));
    if (o instanceof Boolean || o instanceof Integer || o instanceof Long || o instanceof Short) return String.valueOf(o);
    if (o instanceof ListNode) { List<String> it = new ArrayList<>(); int i = 0; for (ListNode h = (ListNode) o; h != null && i < 100000; h = h.next, i++) it.add(String.valueOf(h.val)); return __join(it, false); }
    if (o instanceof TreeNode) {
      List<String> v = new ArrayList<>(); ArrayDeque<Optional<TreeNode>> q = new ArrayDeque<>(); q.add(Optional.of((TreeNode) o));
      while (!q.isEmpty()) { Optional<TreeNode> n = q.poll(); if (n.isPresent()) { v.add(String.valueOf(n.get().val)); q.add(Optional.ofNullable(n.get().left)); q.add(Optional.ofNullable(n.get().right)); } else v.add("null"); }
      while (!v.isEmpty() && v.get(v.size() - 1).equals("null")) v.remove(v.size() - 1);
      return __join(v, false);
    }
    if (__isList(o)) { List<String> it = new ArrayList<>(); for (Object x : __items(o)) it.add(__ser(x)); return __join(it, false); }
    return String.valueOf(o);
  }
  static String __canon(Object o, int mode) {
    if (mode == 0 || !__isList(o)) return __ser(o);
    List<String> it = new ArrayList<>();
    for (Object r : __items(o)) {
      if (mode == 2 && __isList(r)) { List<String> in = new ArrayList<>(); for (Object x : __items(r)) in.add(__ser(x)); it.add(__join(in, true)); }
      else it.add(__ser(r));
    }
    return __join(it, true);
  }
  static void __check(String label, java.util.concurrent.Callable<Object> fn, String expected, int mode) {
    __total++;
    try {
      String got = __canon(fn.call(), mode);
      if (got.equals(expected)) { __passed++; System.out.println("✅ " + label); }
      else System.out.println("❌ " + label + "  →  got " + got + ", expected " + expected);
    } catch (Throwable e) { System.out.println("❌ " + label + "  →  error: " + e); }
  }
  static void __checkf(String label, java.util.concurrent.Callable<Object> fn, double expected) {
    __total++;
    try {
      double got = ((Number) fn.call()).doubleValue();
      if (Math.abs(got - expected) <= 1e-6 * Math.max(1, Math.abs(expected))) { __passed++; System.out.println("✅ " + label); }
      else System.out.println("❌ " + label + "  →  got " + got + ", expected " + expected);
    } catch (Throwable e) { System.out.println("❌ " + label + "  →  error: " + e); }
  }
`;

  const MODES = { exact: 0, unordered: 1, nested: 2 };

  // ---------------------------------------------------------------- harness builders
  function jsHarness(spec) {
    const lines = [JS_HARNESS];
    const mode = (t) => (t === 'double' ? 'float' : spec.compare || 'exact');
    if (spec.class) {
      spec.cases.forEach((c, ci) => {
        lines.push(`{ const __o = new ${spec.class}(${(c.init || []).map((a, i) => jsLit(a, paramType(spec.ctor[i]))).join(', ')});`);
        c.ops.forEach(([m, args], oi) => {
          const [ps, r] = spec.methods[m];
          const call = `__o.${camel(m)}(${args.map((a, i) => jsLit(a, paramType(ps[i]))).join(', ')})`;
          if (r === 'void') lines.push(`  ${call};`);
          else lines.push(`  __check(${JSON.stringify(`${c.label} → ${camel(m)}(${args.map((a) => JSON.stringify(a)).join(', ')})`)}, () => ${call}, ${r === 'double' ? c.expected[oi] : JSON.stringify(c.expected[oi])}, ${JSON.stringify(mode(r))});`);
        });
        lines.push('}');
      });
    } else {
      const fn = nameFor(spec, 'javascript');
      spec.cases.forEach((c) => {
        const args = c.args.map((a, i) => jsLit(a, paramType(spec.params[i])));
        if (spec.returns === 'void') {
          const k = spec.inplace;
          lines.push(`__check(${JSON.stringify(c.label)}, () => { const __a = [${args.join(', ')}]; ${fn}(...__a); return __a[${k}]; }, ${JSON.stringify(c.expected)}, ${JSON.stringify(spec.compare || 'exact')});`);
        } else if (spec.roundtrip) {
          lines.push(`__check(${JSON.stringify(c.label)}, () => ${spec.roundtrip[1]}(${spec.roundtrip[0]}(${args.join(', ')})) ?? [], ${JSON.stringify(c.expected)}, 'exact');`);
        } else {
          const nodes = /^(ListNode|TreeNode)$/.test(spec.returns) ? ' ?? []' : '';
          lines.push(`__check(${JSON.stringify(c.label)}, () => ${fn}(${args.join(', ')})${nodes}, ${spec.returns === 'double' ? c.expected : JSON.stringify(c.expected)}, ${JSON.stringify(mode(spec.returns))});`);
        }
      });
    }
    lines.push(`console.log(\`\\n\${__passed === __total ? '🎉 All' : 'Passed'} \${__passed}/\${__total} tests\${__passed === __total ? ' passed!' : '.'}\`);`);
    return lines.join('\n');
  }

  function cppHarness(spec) {
    const out = [CPP_HARNESS, 'int main() {'];
    const lab = (s) => cStr(s);
    if (spec.class) {
      spec.cases.forEach((c) => {
        out.push('  {');
        (c.init || []).forEach((a, i) => out.push(`    auto __c${i} = ${cppLit(a, paramType(spec.ctor[i]))};`));
        out.push(`    ${spec.class} __o{${(c.init || []).map((_, i) => `__c${i}`).join(', ')}};`);
        c.ops.forEach(([m, args], oi) => {
          const [ps, r] = spec.methods[m];
          args.forEach((a, i) => out.push(`    auto __a${oi}_${i} = ${cppLit(a, paramType(ps[i]))};`));
          const call = `__o.${camel(m)}(${args.map((_, i) => `__a${oi}_${i}`).join(', ')})`;
          const label = lab(`${c.label} → ${camel(m)}(${args.map((a) => JSON.stringify(a)).join(', ')})`);
          if (r === 'void') out.push(`    ${call};`);
          else if (r === 'double') out.push(`    __checkf(${label}, ${call}, ${dbl(c.expected[oi])});`);
          else out.push(`    __check(${label}, __canon(${call}, 0), ${cStr(c.expected[oi])});`);
        });
        out.push('  }');
      });
    } else {
      const fn = nameFor(spec, 'cpp'), mode = MODES[spec.compare || 'exact'];
      spec.cases.forEach((c) => {
        out.push('  {');
        c.args.forEach((a, i) => out.push(`    auto __a${i} = ${cppLit(a, paramType(spec.params[i]))};`));
        const call = spec.roundtrip
          ? `${spec.roundtrip[1]}(${spec.roundtrip[0]}(__a0))`
          : `${fn}(${c.args.map((_, i) => `__a${i}`).join(', ')})`;
        if (spec.returns === 'void') { out.push(`    ${call};`); out.push(`    __check(${lab(c.label)}, __canon(__a${spec.inplace}, ${mode}), ${cStr(c.expected)});`); }
        else if (spec.returns === 'double') out.push(`    __checkf(${lab(c.label)}, ${call}, ${dbl(c.expected)});`);
        else out.push(`    __check(${lab(c.label)}, __canon(${call}, ${mode}), ${cStr(c.expected)});`);
        out.push('  }');
      });
    }
    out.push('  cout << endl << (__passed == __total ? "🎉 All " : "Passed ") << __passed << "/" << __total << (__passed == __total ? " tests passed!" : " tests.") << endl;');
    out.push('  return 0;\n}');
    return out.join('\n');
  }

  // C: how to turn a returned value (and its out-parameters) into a canonical string
  function cResultSetup(t) {
    if (t === 'int[]') return { pre: 'int __rs = 0;', extra: ['&__rs'] };
    if (t === 'int[][]' || t === 'string[][]') return { pre: 'int __rs = 0; int* __rc = NULL;', extra: ['&__rs', '&__rc'] };
    if (t === 'string[]') return { pre: 'int __rs = 0;', extra: ['&__rs'] };
    return { pre: '', extra: [] };
  }
  function cSer(t, expr, mode) {
    switch (t) {
      case 'int': case 'long': return `__ser_int(${expr})`;
      case 'bool': return `__ser_bool(${expr})`;
      case 'string': return `__ser_str(${expr})`;
      case 'int[]': return `__ser_ints(${expr}, __rs, ${mode > 0})`;
      case 'int[][]': return `__ser_ints2(${expr}, __rs, __rc, ${mode})`;
      case 'string[]': return `__ser_strs(${expr}, __rs, ${mode > 0})`;
      case 'string[][]': return `__ser_strs2(${expr}, __rs, __rc, ${mode})`;
      case 'ListNode': return `__ser_list(${expr})`;
      case 'TreeNode': return `__ser_tree(${expr})`;
    }
    throw new Error(`c ser: ${t}`);
  }
  function cSerParam(t, id, mode) {   // an in-place parameter after the call
    if (t === 'int[]') return `__ser_ints(${id}, (int)(sizeof ${id} / sizeof ${id}[0]) - (sizeof ${id} == sizeof(int) && __n_${id} == 0), ${mode > 0})`;
    if (t === 'int[][]') return `__ser_ints2(${id}, __n_${id}, ${id}Cols, 0)`;
    if (t === 'char[][]') return `__ser_grid(${id}, __n_${id}, ${id}Cols)`;
    throw new Error(`c inplace: ${t}`);
  }
  const C_RET = { int: 'long long', long: 'long long', bool: 'bool', double: 'double', string: 'char*', 'int[]': 'int*', 'int[][]': 'int**', 'string[]': 'char**', 'string[][]': 'char***', ListNode: 'struct ListNode*', TreeNode: 'struct TreeNode*' };

  function cHarness(spec) {
    const out = [C_HARNESS, 'int main(void) {'];
    if (spec.class) {
      const pre = lowerFirst(spec.class);
      spec.cases.forEach((c, ci) => {
        out.push('  {');
        const ctorArgs = [];
        (c.init || []).forEach((a, i) => { const { setup, pass } = cArg(a, paramType(spec.ctor[i]), `__c${ci}_${i}`); setup.forEach((l) => out.push('    ' + l)); ctorArgs.push(...pass); });
        out.push(`    ${spec.class}* __o = ${pre}Create(${ctorArgs.join(', ')});`);
        c.ops.forEach(([m, args], oi) => {
          const [ps, r] = spec.methods[m];
          const pass = ['__o'];
          args.forEach((a, i) => { const x = cArg(a, paramType(ps[i]), `__a${oi}_${i}`); x.setup.forEach((l) => out.push('    ' + l)); pass.push(...x.pass); });
          const call = `${pre}${pascal(m)}(${pass.join(', ')})`;
          const label = cStr(`${c.label} → ${camel(m)}(${args.map((a) => JSON.stringify(a)).join(', ')})`);
          if (r === 'void') out.push(`    ${call};`);
          else if (r === 'double') out.push(`    __checkf(${label}, ${call}, ${dbl(c.expected[oi])});`);
          else out.push(`    { ${C_RET[r]} __r = ${call}; __check(${label}, ${cSer(r, '__r', 0)}, ${cStr(c.expected[oi])}); }`);
        });
        out.push(`    ${pre}Free(__o);`);
        out.push('  }');
      });
    } else {
      const fn = nameFor(spec, 'c'), mode = MODES[spec.compare || 'exact'];
      spec.cases.forEach((c, ci) => {
        out.push('  {');
        const pass = [];
        c.args.forEach((a, i) => {
          const t = paramType(spec.params[i]), id = `__a${i}`;
          const x = cArg(a, t, id);
          x.setup.forEach((l) => out.push('    ' + l));
          if (t === 'int[]' || t === 'int[][]' || t === 'char[][]') out.push(`    int __n_${id} = ${a.length}; (void)__n_${id};`);
          pass.push(...x.pass);
        });
        const label = cStr(c.label);
        if (spec.returns === 'void') {
          const k = spec.inplace, t = paramType(spec.params[k]), id = `__a${k}`;
          out.push(`    ${fn}(${pass.join(', ')});`);
          const ser = t === 'int[]' ? `__ser_ints(${id}, __n_${id}, ${mode > 0})` : cSerParam(t, id, mode);
          out.push(`    __check(${label}, ${ser}, ${cStr(c.expected)});`);
        } else if (spec.roundtrip) {
          out.push(`    { struct TreeNode* __r = ${spec.roundtrip[1]}(${spec.roundtrip[0]}(${pass.join(', ')})); __check(${label}, __ser_tree(__r), ${cStr(c.expected)}); }`);
        } else if (spec.returns === 'double') {
          out.push(`    __checkf(${label}, ${fn}(${pass.join(', ')}), ${dbl(c.expected)});`);
        } else {
          const { pre, extra } = cResultSetup(spec.returns);
          out.push(`    { ${pre} ${C_RET[spec.returns]} __r = ${fn}(${[...pass, ...extra].join(', ')}); __check(${label}, ${cSer(spec.returns, '__r', mode)}, ${cStr(c.expected)}); }`);
        }
        out.push('  }');
      });
    }
    out.push('  printf("\\n%s%d/%d tests%s\\n", __passed == __total ? "🎉 All " : "Passed ", __passed, __total, __passed == __total ? " passed!" : ".");');
    out.push('  return 0;\n}');
    return out.join('\n');
  }

  function javaHarness(spec) {
    const methods = [];
    const calls = [];
    const mode = MODES[spec.compare || 'exact'];
    if (spec.class) {
      spec.cases.forEach((c, ci) => {
        const body = [`    ${spec.class} __o = new ${spec.class}(${(c.init || []).map((a, i) => javaLit(a, paramType(spec.ctor[i]), javaParamType(spec.ctor[i]))).join(', ')});`];
        c.ops.forEach(([m, args], oi) => {
          const [ps, r] = spec.methods[m];
          const call = `__o.${camel(m)}(${args.map((a, i) => javaLit(a, paramType(ps[i]), javaParamType(ps[i]))).join(', ')})`;
          const label = cStr(`${c.label} → ${camel(m)}(${args.map((a) => JSON.stringify(a)).join(', ')})`);
          if (r === 'void') body.push(`    ${call};`);
          else if (r === 'double') body.push(`    __checkf(${label}, () -> ${call}, ${dbl(c.expected[oi])});`);
          else body.push(`    __check(${label}, () -> ${call}, ${cStr(c.expected[oi])}, 0);`);
        });
        methods.push(`  static void __case${ci}() {\n${body.join('\n')}\n  }`);
        calls.push(`    __case${ci}();`);
      });
    } else {
      const fn = nameFor(spec, 'java');
      spec.cases.forEach((c, ci) => {
        const args = c.args.map((a, i) => javaLit(a, paramType(spec.params[i]), javaParamType(spec.params[i])));
        let body;
        if (spec.returns === 'void') {
          body = `    __check(${cStr(c.label)}, () -> { ${args.map((a, i) => `var __a${i} = ${a};`).join(' ')} new Solution().${fn}(${args.map((_, i) => `__a${i}`).join(', ')}); return __a${spec.inplace}; }, ${cStr(c.expected)}, ${mode});`;
        } else if (spec.roundtrip) {
          body = `    __check(${cStr(c.label)}, () -> { Codec __c = new Codec(); return __nodes(__c.${spec.roundtrip[1]}(__c.${spec.roundtrip[0]}(${args[0]}))); }, ${cStr(c.expected)}, 0);`;
        } else if (spec.returns === 'double') {
          body = `    __checkf(${cStr(c.label)}, () -> new Solution().${fn}(${args.join(', ')}), ${dbl(c.expected)});`;
        } else {
          const call = `new Solution().${fn}(${args.join(', ')})`;
          body = `    __check(${cStr(c.label)}, () -> ${/^(ListNode|TreeNode)$/.test(spec.returns) ? `__nodes(${call})` : call}, ${cStr(c.expected)}, ${mode});`;
        }
        methods.push(`  static void __case${ci}() {\n${body}\n  }`);
        calls.push(`    __case${ci}();`);
      });
    }
    return `${JAVA_NODES}
public class Main {
${JAVA_HELPERS}
${methods.join('\n')}
  public static void main(String[] args) {
${calls.join('\n')}
    System.out.println();
    System.out.println((__passed == __total ? "🎉 All " : "Passed ") + __passed + "/" + __total + (__passed == __total ? " tests passed!" : " tests."));
  }
}
`;
  }

  // Full program for a language: prelude + the learner's code + harness.
  function program(spec, lang, code) {
    if (lang === 'javascript') return `${JS_PRELUDE}\n${code}\n;\n${jsHarness(spec)}`;
    if (lang === 'c') return `${C_PRELUDE}\n#line 1 "solution.c"\n${code}\n${cHarness(spec)}`;
    if (lang === 'cpp') return `${CPP_PRELUDE}\n#line 1 "solution.cpp"\n${code}\n${cppHarness(spec)}`;
    if (lang === 'java') {
      // Java needs imports first, so lift the learner's import lines above everything else.
      const imports = code.split('\n').filter((l) => /^\s*import\s/.test(l));
      const rest = code.split('\n').filter((l) => !/^\s*import\s/.test(l)).join('\n');
      return `${JAVA_PRELUDE}${imports.join('\n')}\n${rest}\n${javaHarness(spec)}`;
    }
    throw new Error(`no harness for ${lang}`);
  }

  const api = { LANGS, starter, program, camel };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Judge = api;
})(typeof window !== 'undefined' ? window : globalThis);
