---
title: Managing Secrets
minutes: 20
---

API keys, database passwords, signing keys and tokens are the keys to the kingdom, and they leak constantly: committed to Git, printed in logs, bundled into front-end JavaScript, pasted into chat. Automated bots scan every public GitHub push for credentials and use them within **minutes**.

## Where secrets leak

| Leak | Example |
| --- | --- |
| **Git history** | `.env` committed once and "deleted" in the next commit: it's still in the history forever |
| **Front-end bundles** | `NEXT_PUBLIC_STRIPE_SECRET`, an OpenAI key in a React app: everything in the browser is public |
| **Mobile apps** | Keys hard-coded in an APK, extracted in minutes with `apktool` or `jadx` |
| **Logs and errors** | A request logger printing `Authorization` headers; an error page dumping environment variables |
| **Docker images** | `COPY . .` including `.env`; `ARG`/`ENV` values visible in the image history |
| **CI output** | `echo $TOKEN` for debugging; a test that prints the config |
| **Tickets, chat, docs** | "Here's the prod DB password, quickly" |
| **Source maps** | Server-side code or comments shipped to the browser |

## Rules for secrets

1. **Never in code or Git.** Read them from the environment or a secrets manager at runtime. Add `.env*` to `.gitignore` *before* the first commit.
2. **Never in the front end.** If the browser needs to call a paid API, call it through your server. Only **publishable** keys designed to be public (Stripe's `pk_…`, a Supabase anon/publishable key protected by row-level security) belong in client code.
3. **Least privilege.** A key that only reads one bucket is far less dangerous than an account-wide admin key. Use separate keys for development, staging and production.
4. **Short-lived where possible.** OIDC tokens from your CI or hosting platform to your cloud, instead of permanent access keys.
5. **Rotatable.** Know how to replace each secret quickly, and practice it.
6. **Stored properly.** A secrets manager (AWS Secrets Manager, GCP Secret Manager, HashiCorp Vault, Doppler, 1Password) or your platform's encrypted environment variables. Not a shared spreadsheet.

## Catching leaks before they ship

```bash
# Scan the whole Git history of a repository
gitleaks detect --source . --verbose
trufflehog git file://. --only-verified

# Block commits that contain secrets: a pre-commit hook
gitleaks protect --staged
```

Turn on **GitHub secret scanning and push protection** on every repository; it blocks pushes that contain known key formats.

## When a secret leaks

Act in this order:

1. **Revoke or rotate it immediately.** This is the only step that actually fixes anything. Assume it was used.
2. **Check what it was used for**: the provider's audit logs, billing, data access logs.
3. **Remove it from the code** and from history if the repository is public (`git filter-repo`), then force-push and ask collaborators to re-clone. Remember that forks, clones and caches may already have it, which is why step 1 comes first.
4. **Find out how it happened** and add the control that would have stopped it (a hook, a scanner, a `.gitignore` entry, moving the call server-side).

```playground Why "I deleted the commit" doesn't help
--- js
// A toy Git history: each commit stores the full file contents.
const history = [
  { id: 'a1f3', msg: 'initial commit', files: { 'app.js': 'start()' } },
  { id: 'b7c2', msg: 'add stripe', files: { 'app.js': 'start()', '.env': 'STRIPE_SECRET=sk_live_51H…' } },
  { id: 'c9d0', msg: 'oops remove .env', files: { 'app.js': 'start()' } },
];
console.log('Latest commit files:', Object.keys(history.at(-1).files));
// What a scanner (or attacker) does: walk every commit, not just the latest
for (const c of history) for (const [name, text] of Object.entries(c.files))
  if (/sk_live_|AKIA[0-9A-Z]{16}|ghp_[0-9A-Za-z]{36}/.test(text)) console.log(`💥 secret found in ${c.id} (${c.msg}) → ${name}: ${text}`);
```

:::exercise Scan yourself
Run `gitleaks detect` on every repository you've created during this program (and your older ones). Fix anything it finds using the four steps above, then add `gitleaks protect --staged` as a pre-commit hook in at least one of them.
:::

```quiz
? An API key was committed and removed in the next commit. The repository is public. What's the first thing to do?
+ Revoke or rotate the key
- Rewrite the Git history
- Make the repository private
> Bots scan public pushes within minutes. Assume the key is already in someone's hands.

? Your React app needs to call a paid AI API. Where should the API key live?
- In a REACT_APP_ environment variable
- Obfuscated in the JavaScript bundle
+ On your server, which calls the API for the browser
> Anything shipped to the browser is public, however it's named or obfuscated.

? Which is the safest kind of credential for CI to deploy to a cloud account?
- A long-lived admin access key in a CI secret
+ Short-lived tokens issued through OIDC, scoped to the deployment role
- The developer's personal password
> Short-lived, narrowly scoped credentials limit the damage of any leak.
```
