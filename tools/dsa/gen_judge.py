#!/usr/bin/env python3
"""Compute expected outputs with each problem's verified Python solution and write them,
with the signature, into a ```judge block after the problem's playground.

    python3 tools/dsa/gen_judge.py          # regenerate every block
"""
import json
import pathlib
import re
import sys

sys.path.insert(0, str(pathlib.Path(__file__).parent))
from specs import SPECS  # noqa: E402

ROOT = pathlib.Path(__file__).resolve().parents[2] / "content" / "dsa"
sys.setrecursionlimit(100_000)


def dumps(v):
    return json.dumps(v, separators=(",", ":"), ensure_ascii=False)


def problem_blocks(text):
    """(title, start, end) of each :::easy/medium/hard block's body, handling nesting."""
    lines = text.split("\n")
    offsets, pos = [], 0
    for line in lines:
        offsets.append(pos)
        pos += len(line) + 1
    i = 0
    while i < len(lines):
        m = re.match(r"^:::(easy|medium|hard)\s+(.*)$", lines[i])
        if not m:
            i += 1
            continue
        depth, fence, j = 1, False, i + 1
        while j < len(lines):
            line = lines[j]
            if re.match(r"^\s*```", line):
                fence = not fence
            elif not fence and re.match(r"^:::\w+", line):
                depth += 1
            elif not fence and re.match(r"^:::\s*$", line):
                depth -= 1
                if depth == 0:
                    break
            j += 1
        yield m.group(2).strip(), offsets[i + 1], offsets[j]
        i = j + 1


def to_jsonable(v, ns):
    if v is None or isinstance(v, (bool, int, float, str)):
        return v
    if isinstance(v, (list, tuple)):
        return [to_jsonable(x, ns) for x in v]
    name = type(v).__name__
    if name in ("ListNode", "TreeNode"):
        return ns["to_list"](v)
    raise TypeError(f"can't serialize {type(v)}")


def canon(v, mode):
    if mode == "unordered":
        return "[" + ",".join(sorted(dumps(x) for x in v)) + "]"
    if mode == "nested":
        return "[" + ",".join(sorted("[" + ",".join(sorted(dumps(y) for y in r)) + "]" for r in v)) + "]"
    return dumps(v)


def convert_arg(v, t, ns):
    if t in ("ListNode", "TreeNode"):
        return ns["build"](v)
    if t == "ListNode[]":
        return [ns["build"](x) for x in v]
    if isinstance(v, list):
        return json.loads(json.dumps(v))       # a fresh deep copy for in-place problems
    return v


def short(v, limit=48):
    s = dumps(v)
    return s if len(s) <= limit else s[: limit - 1] + "…"


def build_spec(key, spec, playground, solution):
    head = playground.split("# ---- tests ----")[0]
    ns = {}
    exec(compile(head, f"{key} head", "exec"), ns)
    exec(compile(solution, f"{key} solution", "exec"), ns)
    out = {k: v for k, v in spec.items() if k not in ("cases", "note")}
    cases = []
    if "class" in spec:
        cls = ns[spec["class"]]
        for ci, case in enumerate(spec["cases"]):
            init = case.get("init", [])
            obj = cls(*[convert_arg(a, p[1], ns) for a, p in zip(init, spec["ctor"])])
            expected = []
            for m, args in case["ops"]:
                ps, r = spec["methods"][m]
                result = getattr(obj, m)(*[convert_arg(a, p[1], ns) for a, p in zip(args, ps)])
                if r == "void":
                    expected.append(None)
                elif r == "double":
                    expected.append(float(result))
                else:
                    expected.append(canon(to_jsonable(result, ns), "exact"))
            cases.append({"init": init, "ops": case["ops"], "expected": expected, "label": f"Test {ci + 1}"})
    else:
        mode = spec.get("compare", "exact")
        for args in spec["cases"]:
            conv = [convert_arg(a, p[1], ns) for a, p in zip(args, spec["params"])]
            if "roundtrip" in spec:
                ser, de = spec["roundtrip"]
                result = ns[de](ns[ser](conv[0]))
            else:
                result = ns[spec["py"]](*conv)
            if spec["returns"] == "void":
                result = conv[spec["inplace"]]
            label = ", ".join(f"{p[0]}={short(a)}" for a, p in zip(args, spec["params"]))
            if spec["returns"] in ("ListNode", "TreeNode") and result is None:
                result = []                              # an empty list or tree is shown as []
            if spec["returns"] == "double":
                expected = float(result)
            else:
                expected = canon(to_jsonable(result, ns), mode)
            cases.append({"args": args, "expected": expected, "label": label})
    out["cases"] = cases
    return out


def main():
    used = set()
    for path in sorted(ROOT.glob("*/*.md")):
        text = path.read_text()
        folder = path.parent.name
        edits = []
        for title, start, end in problem_blocks(text):
            key = (folder, title)
            if key not in SPECS:
                print(f"no spec for {key}")
                continue
            used.add(key)
            body = text[start:end]
            pg = re.search(r"^```playground[^\n]*\n(.*?)^```\s*$\n?", body, re.S | re.M)
            sol = re.search(r":::solution.*?^```python[^\n]*\n(.*?)^```", body, re.S | re.M)
            spec = build_spec(key, SPECS[key], pg.group(1), sol.group(1))
            block = "```judge\n" + dumps(spec) + "\n```\n"
            body = re.sub(r"\n```judge\n.*?\n```\n", "\n", body, flags=re.S)        # drop an old block
            pg = re.search(r"^```playground[^\n]*\n(.*?)^```\s*$\n?", body, re.S | re.M)
            body = body[: pg.end()] + "\n" + block + body[pg.end():]
            edits.append((start, end, body))
        for start, end, body in reversed(edits):
            text = text[:start] + body + text[end:]
        path.write_text(text)
    missing = set(SPECS) - used
    if missing:
        print("specs with no matching problem:", missing)
    print(f"wrote {len(used)} judge blocks")


if __name__ == "__main__":
    main()
