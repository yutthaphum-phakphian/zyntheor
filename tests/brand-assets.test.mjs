import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const css = fs.readFileSync(path.join(root, 'src/index.css'), 'utf8');
const index = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const logo = fs.readFileSync(path.join(root, 'public/assets/zyntheor-icon.svg'), 'utf8');

for (const token of [
  '--brand-midnight-navy', '--brand-deep-space', '--brand-cosmic-violet',
  '--brand-electric-cyan', '--brand-aurora-coral', '--brand-soft-white',
  '--brand-muted-silver', '--brand-border', '--brand-coral-bright',
  '--app-bg', '--app-surface', '--app-text-primary', '--app-accent'
]) assert.match(css, new RegExp(`${token}\\s*:`), `missing ${token}`);

assert.match(index, /\/assets\/zyntheor-icon\.svg/);
assert.match(index, /og:image/);
assert.match(index, /theme-color/);
assert.match(logo, /aria-labelledby="zyntheor-icon-title zyntheor-icon-desc"/);
assert.match(logo, /<title id="zyntheor-icon-title">ZYNTHEOR<\/title>/);

const legacy = /#(?:34d399|fbbf24|f472b6|10b981|f59e0b|047857|0ea5e9|38bdf8|fb7185|fda4af|ffb454|24483d|a7bdb2)\b|rgba?\(\s*16\s*,\s*185\s*,\s*129/ig;
for (const file of fs.readdirSync(path.join(root, 'src'), { recursive: true })) {
  if (!String(file).endsWith('.tsx') && !String(file).endsWith('.ts')) continue;
  const content = fs.readFileSync(path.join(root, 'src', file), 'utf8');
  assert.doesNotMatch(content, legacy, `legacy brand color in ${file}`);
}

console.log('Brand assets/tokens test: 4 groups passed');
