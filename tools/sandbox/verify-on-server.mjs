// Compile and run every problem's C, C++ and Java solution with the server's toolchain
// (the same snapshot /api/run uses), in one sandbox session.
import { Sandbox } from "@vercel/sandbox";
import { execFileSync } from "node:child_process";
import fs from "node:fs";

const programs = JSON.parse(execFileSync("python3", ["tools/sandbox/collect_programs.py"], { maxBuffer: 256 * 1024 * 1024 }).toString());
console.log(`${programs.length} programs`);
const sb = await Sandbox.create({
  source: { type: "snapshot", snapshotId: process.env.SANDBOX_SNAPSHOT_ID },
  resources: { vcpus: 4 }, timeout: 20 * 60_000, networkPolicy: "deny-all", persistent: false,
});
try {
  const files = [];
  programs.forEach((p, i) => files.push({ path: `/vercel/sandbox/t/${i}/${p.lang === "java" ? "Main.java" : p.lang === "c" ? "main.c" : "main.cpp"}`, content: Buffer.from(p.source) }));
  for (let k = 0; k < files.length; k += 50) await sb.writeFiles(files.slice(k, k + 50));
  const script = `
cd /vercel/sandbox/t
run() {
  d=$1; cd $d
  if [ -f main.c ]; then gcc -std=gnu11 -O2 -o a.out main.c -lm > out.txt 2>&1 && timeout 20 ./a.out >> out.txt 2>&1;
  elif [ -f main.cpp ]; then g++ -std=gnu++17 -O2 -o a.out main.cpp > out.txt 2>&1 && timeout 20 ./a.out >> out.txt 2>&1;
  else javac -nowarn -encoding UTF-8 -d . Main.java > out.txt 2>&1 && timeout 20 java -Xss64m -Xmx512m -cp . Main >> out.txt 2>&1; fi
  echo "EXIT $?" >> out.txt
}
export -f run
ls | xargs -P 4 -I{} bash -c 'run {}'
`;
  const r = await sb.runCommand({ cmd: "bash", args: ["-c", script] });
  if (r.exitCode !== 0) console.log(await r.stderr());
  let fails = 0;
  for (let i = 0; i < programs.length; i++) {
    const buf = await sb.readFileToBuffer({ path: `/vercel/sandbox/t/${i}/out.txt` });
    const out = buf ? buf.toString() : "(no output)";
    const ok = /🎉 All/.test(out) && !/❌/.test(out) && /EXIT 0/.test(out);
    if (!ok) { fails++; console.log(`\n— ${programs[i].key} [${programs[i].lang}]\n${out.split("\n").filter((l) => /❌|error|EXIT/.test(l)).slice(0, 6).join("\n")}`); }
  }
  console.log(`\n${programs.length - fails}/${programs.length} passed on the server toolchain`);
} finally {
  await sb.stop();
}
