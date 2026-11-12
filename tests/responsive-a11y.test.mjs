import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const css = fs.readFileSync(path.join(root, 'src/index.css'), 'utf8');
const mobile = fs.readFileSync(path.join(root, 'src/components/MobileNav.tsx'), 'utf8');
const sidebar = fs.readFileSync(path.join(root, 'src/components/Sidebar.tsx'), 'utf8');
const header = fs.readFileSync(path.join(root, 'src/components/Header.tsx'), 'utf8');

assert.match(css, /button:focus-visible[^{]*,[^\{]*a:focus-visible/);
assert.match(css, /@media \(pointer: coarse\)/);
assert.match(css, /min-height: 44px/);
assert.match(css, /@media \(max-width: 640px\)/);
assert.match(css, /@media \(max-width: 380px\)/);
assert.match(mobile, /aria-label="Primary mobile navigation"/);
assert.match(mobile, /aria-current=\{isActive \? 'page' : undefined\}/);
assert.match(mobile, /min-h-\[44px\]/);
assert.match(sidebar, /aria-current=\{isActive \? 'page' : undefined\}/);
assert.match(sidebar, /type="button"/);
assert.match(header, /aria-label=\{t\('btn\.refresh'\)\}/);

console.log('Responsive/accessibility static test: 11 assertions passed');
