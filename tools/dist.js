// Copies the static site into dist/ (what Vercel publishes), leaving out sources, tools and node_modules.
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '..');
const dist = path.join(root, 'dist');
fs.rmSync(dist, { recursive: true, force: true });
fs.mkdirSync(dist);
for (const item of ['index.html', 'css', 'js']) fs.cpSync(path.join(root, item), path.join(dist, item), { recursive: true });
console.log('✔ Copied the site to dist/');
