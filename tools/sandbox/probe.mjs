// Boot the default sandbox image and report which compilers it has.
import { Sandbox } from "@vercel/sandbox";
const t0 = Date.now();
const sb = await Sandbox.create({ resources: { vcpus: 1 }, timeout: 120_000, persistent: false });
console.log("boot ms", Date.now() - t0);
try {
  const r = await sb.runCommand("bash", ["-c", "cat /etc/os-release | head -2; for c in gcc g++ cc javac java node python3; do printf '%-8s' $c; ($c --version 2>&1 || echo missing) | head -1; done; nproc; free -m | head -2"]);
  console.log(await r.stdout(), await r.stderr());
} finally { await sb.stop(); }
