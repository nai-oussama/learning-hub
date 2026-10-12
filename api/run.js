// POST /api/run — compile and run a learner's C, C++ or Java program in an isolated Vercel Sandbox.
// Body: { lang: "c" | "cpp" | "java", code: "<full program>" }. Requires a signed-in user
// (Supabase access token in the Authorization header) and allows RUNS_PER_HOUR runs per user.
// The SDK is an ES module, so it's loaded with import() from this CommonJS function.
const loadSandbox = () => import('@vercel/sandbox').then((m) => m.Sandbox);

const RUNS_PER_HOUR = 30;
const MAX_CODE = 200_000;          // characters
const MAX_OUTPUT = 64_000;         // characters returned per stream
const SUPABASE_URL = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
const PUBLIC_KEY = process.env.SUPABASE_PUBLISHABLE_KEY || process.env.SUPABASE_ANON_KEY || process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

const LANGS = {
  c: { file: 'main.c', compile: 'gcc -std=gnu11 -O2 -o a.out main.c -lm', run: './a.out' },
  cpp: { file: 'main.cpp', compile: 'g++ -std=gnu++17 -O2 -o a.out main.cpp', run: './a.out' },
  java: { file: 'Main.java', compile: 'javac -nowarn -encoding UTF-8 -d . Main.java', run: 'java -Xss64m -Xmx512m -cp . Main' },
};

const clip = (s) => (s.length > MAX_OUTPUT ? s.slice(0, MAX_OUTPUT) + '\n… (output truncated)' : s);

async function currentUser(req) {
  const token = (req.headers.authorization || '').replace(/^Bearer\s+/i, '');
  if (!token) return null;
  const r = await fetch(`${SUPABASE_URL}/auth/v1/user`, { headers: { apikey: PUBLIC_KEY, Authorization: `Bearer ${token}` } });
  return r.ok ? r.json() : null;
}

// Counts this user's runs in the last hour, and records the new one if they're under the limit.
async function allowRun(userId, lang) {
  const headers = { apikey: SERVICE_KEY, Authorization: `Bearer ${SERVICE_KEY}`, 'Content-Type': 'application/json' };
  const since = new Date(Date.now() - 3600_000).toISOString();
  const r = await fetch(`${SUPABASE_URL}/rest/v1/run_log?select=id&user_id=eq.${userId}&created_at=gte.${encodeURIComponent(since)}`,
    { method: 'HEAD', headers: { ...headers, Prefer: 'count=exact' } });
  const used = Number((r.headers.get('content-range') || '*/0').split('/')[1]) || 0;
  if (used >= RUNS_PER_HOUR) return { ok: false, used };
  await fetch(`${SUPABASE_URL}/rest/v1/run_log`, { method: 'POST', headers: { ...headers, Prefer: 'return=minimal' }, body: JSON.stringify({ user_id: userId, lang }) });
  return { ok: true, used: used + 1 };
}

module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Use POST.' });
  const { lang, code } = req.body || {};
  if (!LANGS[lang]) return res.status(400).json({ error: 'Unsupported language.' });
  if (typeof code !== 'string' || !code.length || code.length > MAX_CODE) return res.status(400).json({ error: 'Code is missing or too long.' });

  const user = await currentUser(req);
  if (!user) return res.status(401).json({ error: 'Sign in to run C, C++ and Java.' });
  const quota = await allowRun(user.id, lang);
  if (!quota.ok) return res.status(429).json({ error: `You've used all ${RUNS_PER_HOUR} runs for this hour. Python and JavaScript still run without limits.` });

  const spec = LANGS[lang];
  const started = Date.now();
  let sandbox;
  try {
    const Sandbox = await loadSandbox();
    sandbox = await Sandbox.create({
      source: { type: 'snapshot', snapshotId: process.env.SANDBOX_SNAPSHOT_ID },
      resources: { vcpus: 1 },
      timeout: 50_000,
      networkPolicy: 'deny-all',
      persistent: false,
    });
    await sandbox.writeFiles([{ path: `/vercel/sandbox/run/${spec.file}`, content: Buffer.from(code) }]);
    const sh = (cmd) => sandbox.runCommand({ cmd: 'bash', args: ['-c', cmd], cwd: '/vercel/sandbox/run' });

    const compiled = await sh(`timeout 25 ${spec.compile} 2>&1`);
    const compileOut = clip(await compiled.stdout());
    if (compiled.exitCode !== 0) {
      return res.json({ ok: false, phase: 'compile', output: compileOut || 'Compilation failed.', timedOut: compiled.exitCode === 124, ms: Date.now() - started, runsLeft: RUNS_PER_HOUR - quota.used });
    }
    const ran = await sh(`timeout 10 ${spec.run} < /dev/null`);
    return res.json({
      ok: ran.exitCode === 0,
      phase: 'run',
      warnings: compileOut,
      stdout: clip(await ran.stdout()),
      stderr: clip(await ran.stderr()),
      exitCode: ran.exitCode,
      timedOut: ran.exitCode === 124,
      ms: Date.now() - started,
      runsLeft: RUNS_PER_HOUR - quota.used,
    });
  } catch (e) {
    console.error('run failed', e);
    return res.status(500).json({ error: 'The code runner is unavailable right now. Please try again in a minute.' });
  } finally {
    if (sandbox) await sandbox.stop().catch(() => {});
  }
};
