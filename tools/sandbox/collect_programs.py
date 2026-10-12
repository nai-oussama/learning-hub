"""Print every problem's C, C++ and Java solution as a complete test program (JSON), for verify-on-server.mjs."""
import json, pathlib, re, subprocess, sys
HERE = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent / "dsa"))
from gen_judge import problem_blocks  # noqa: E402
ROOT = HERE.parents[1] / "content" / "dsa"
out = []
for path in sorted(ROOT.glob("*/*problems.md")):
    text = path.read_text()
    for title, start, end in problem_blocks(text):
        body = text[start:end]
        spec = json.loads(re.search(r"^```judge\n(.*?)\n```", body, re.S | re.M).group(1))
        sol = re.search(r":::solution.*?:::code\n(.*?)^:::\s*$", body, re.S | re.M)
        codes = dict(re.findall(r"^```(\w+)[^\n]*\n(.*?)^```", sol.group(1), re.S | re.M))
        for lang in ("c", "cpp", "java"):
            src = subprocess.run(["node", str(HERE.parent / "dsa" / "judge_program.js")], capture_output=True, text=True,
                                 input=json.dumps({"spec": spec, "lang": lang, "code": codes[lang]})).stdout
            out.append({"key": f"{path.parent.name}/{title}", "lang": lang, "source": src})
print(json.dumps(out))
