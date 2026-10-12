#!/usr/bin/env python3
"""Run every problem's C, C++, Java and JavaScript solution (and starter code) through the
generated test harness, exactly as learners' code is run.

    python3 tools/dsa/verify_judge.py                 # everything
    python3 tools/dsa/verify_judge.py hashing java    # filter by text in the problem key / language
"""
import json, os, pathlib, re, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor

HERE = pathlib.Path(__file__).resolve().parent
ROOT = HERE.parents[1] / "content" / "dsa"
LANGS = {"javascript": "javascript", "c": "c", "cpp": "cpp", "java": "java"}
sys.path.insert(0, str(HERE))
from gen_judge import problem_blocks  # noqa: E402


def program(spec, lang, code):
    r = subprocess.run(["node", str(HERE / "judge_program.js")], input=json.dumps({"spec": spec, "lang": lang, "code": code}),
                       capture_output=True, text=True)
    if r.returncode:
        raise RuntimeError(r.stderr)
    return r.stdout


def run(cmd, cwd, timeout=60):
    try:
        r = subprocess.run(cmd, cwd=cwd, capture_output=True, text=True, timeout=timeout, input="")
        return r.returncode, r.stdout + r.stderr
    except subprocess.TimeoutExpired:
        return 1, f"TIMEOUT after {timeout}s"


def execute(lang, source):
    with tempfile.TemporaryDirectory() as d:
        if lang == "javascript":
            p = os.path.join(d, "main.js"); open(p, "w").write(source)
            return run(["node", p], d)
        if lang in ("c", "cpp"):
            p = os.path.join(d, "main." + ("c" if lang == "c" else "cpp")); open(p, "w").write(source)
            cc = ["clang", "-std=c11", "-O1", "-lm"] if lang == "c" else ["clang++", "-std=c++17", "-O1"]
            rc, out = run(cc + [p, "-o", os.path.join(d, "a.out")], d)
            if rc:
                return rc, "COMPILE ERROR\n" + out
            return run([os.path.join(d, "a.out")], d)
        if lang == "java":
            p = os.path.join(d, "Main.java"); open(p, "w").write(source)
            rc, out = run(["javac", "-nowarn", "-d", d, p], d, 120)
            if rc:
                return rc, "COMPILE ERROR\n" + out
            return run(["java", "-Xss64m", "-cp", d, "Main"], d)


def jobs(filters):
    for path in sorted(ROOT.glob("*/*.md")):
        text = path.read_text()
        for title, start, end in problem_blocks(text):
            body = text[start:end]
            jm = re.search(r"^```judge\n(.*?)\n```", body, re.S | re.M)
            if not jm:
                continue
            spec = json.loads(jm.group(1))
            sol = re.search(r":::solution.*?:::code\n(.*?)^:::\s*$", body, re.S | re.M)
            codes = dict(re.findall(r"^```(\w+)[^\n]*\n(.*?)^```", sol.group(1), re.S | re.M)) if sol else {}
            key = f"{path.parent.name}/{title}"
            for lang in LANGS:
                if filters and not all(f.lower() in f"{key} {lang}".lower() for f in filters):
                    continue
                yield key, lang, spec, codes.get(lang), True
                yield key, lang, spec, None, False


def check(job):
    key, lang, spec, code, is_solution = job
    if is_solution:
        if code is None:
            return key, lang, "solution", False, "no solution in this language"
        rc, out = execute(lang, program(spec, lang, code))
        ok = rc == 0 and "❌" not in out and "🎉 All" in out
        return key, lang, "solution", ok, out
    # starter code must compile and run (its tests are expected to fail)
    starter = subprocess.run(["node", str(HERE / "judge_program.js")], input=json.dumps({"spec": spec, "lang": "starter", "code": lang}),
                             capture_output=True, text=True).stdout
    rc, out = execute(lang, program(spec, lang, starter))
    ok = "COMPILE ERROR" not in out and ("Passed" in out or "🎉" in out)
    return key, lang, "starter", ok, out


def main():
    filters = sys.argv[1:]
    todo = list(jobs(filters))
    fails = []
    with ThreadPoolExecutor(max_workers=8) as pool:
        for key, lang, kind, ok, out in pool.map(check, todo):
            if not ok:
                fails.append((key, lang, kind, out))
    print(f"checked {len(todo)} runs ({len(todo) // 2} solutions + starters), {len(fails)} failed")
    for key, lang, kind, out in fails:
        bad = [l for l in out.splitlines() if l.startswith("❌") or "error" in l.lower() or "TIMEOUT" in l][:6]
        print(f"\n— {key} [{lang} {kind}]\n   " + "\n   ".join(bad or out.splitlines()[-8:]))
    sys.exit(1 if fails else 0)


if __name__ == "__main__":
    main()
