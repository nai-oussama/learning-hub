// GET /api/keepalive — run by a daily Vercel cron (see vercel.json) so the Supabase project sees
// database activity and isn't paused for inactivity, which would take sign-in down for everyone.
// When CRON_SECRET is set, Vercel sends it as a bearer token and other callers are refused.
const SUPABASE_URL = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

module.exports = async (req, res) => {
  const secret = process.env.CRON_SECRET;
  if (secret && req.headers.authorization !== `Bearer ${secret}`) return res.status(401).json({ error: 'Unauthorized.' });

  const r = await fetch(`${SUPABASE_URL}/rest/v1/run_log?select=id&limit=1`, {
    method: 'HEAD',
    headers: { apikey: SERVICE_KEY, Authorization: `Bearer ${SERVICE_KEY}` },
  }).catch((e) => ({ ok: false, status: 0, statusText: e.message }));
  if (!r.ok) return res.status(502).json({ error: `Supabase answered ${r.status} ${r.statusText}`.trim() });
  res.status(200).json({ ok: true });
};
