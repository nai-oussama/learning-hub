// One-time setup: a sandbox snapshot with gcc, g++ and a JDK installed, used by api/run.js.
// Run:  node tools/sandbox/make-snapshot.mjs   (prints the snapshot ID to store as SANDBOX_SNAPSHOT_ID)
import { Sandbox } from "@vercel/sandbox";

const sb = await Sandbox.create({ image: "vercel/sandbox/ubuntu", resources: { vcpus: 2 }, timeout: 15 * 60_000, persistent: false });
const sh = async (cmd, sudo = false) => {
  const r = await sb.runCommand({ cmd: "bash", args: ["-c", cmd], sudo });
  const out = (await r.stdout()) + (await r.stderr());
  if (r.exitCode !== 0) throw new Error(`${cmd}\n${out.slice(-2000)}`);
  return out;
};
try {
  await sh("apt-get update -qq && DEBIAN_FRONTEND=noninteractive apt-get install -y -qq --no-install-recommends gcc g++ libc6-dev default-jdk-headless > /tmp/apt.log 2>&1 || (tail -40 /tmp/apt.log; exit 1)", true);
  console.log(await sh("gcc --version | head -1; g++ --version | head -1; javac -version 2>&1; java -version 2>&1 | head -1"));
  // warm-up compile so the snapshot has any caches populated
  await sh("mkdir -p /vercel/sandbox/w && cd /vercel/sandbox/w && printf 'int main(void){return 0;}' > a.c && gcc a.c -o a && printf 'public class Main{public static void main(String[] a){}}' > Main.java && javac Main.java && java -cp . Main && rm -rf /vercel/sandbox/w");
  const snap = await sb.snapshot({ expiration: 0 });
  console.log("SANDBOX_SNAPSHOT_ID=" + snap.snapshotId);
} catch (e) {
  console.error(e.message);
  await sb.stop();
  process.exit(1);
}
