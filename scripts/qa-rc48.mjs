import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { getLegacyRedirectEntries } from '../src/lib/legacyOwnership.js';
import { isIndexableRoute } from '../src/lib/indexPolicy.js';

const read = file => readFileSync(new URL('../' + file, import.meta.url), 'utf8');
const routes = new Set(JSON.parse(read('src/data/routes-manifest.json')).routes.map(r => r.path));
for (const { slug } of JSON.parse(read('content-input/camera-model-pages.json'))) routes.add('/models/' + slug + '/');
const rules = JSON.parse(read('vercel.json')).redirects;
const from = new Set(rules.map(r => r.source));
assert.equal(from.size, rules.length, 'duplicate source');
const redirects = read('public/_redirects').split(/\r?\n/).map(line => line.trim().split(/\s+/));
let count = 0;
for (const {source, destination} of getLegacyRedirectEntries()) {
  if (!/^\/models\/[^/]+\/$/.test(destination) && !source.startsWith('/รับซื้อกล้อง/')) continue;
  assert.ok(!source.includes('/feed/') && !source.startsWith('/wp-'), source);
  assert.ok(routes.has(destination) && isIndexableRoute({path:destination}), destination);
  assert.ok(!from.has(destination), 'redirect chain: ' + destination);
  assert.ok(rules.some(r => r.source === source && r.destination === destination && r.permanent), source);
  assert.ok(redirects.some(([a,b,c]) => a === source && b === destination && c === '301'), source);
  if (destination.startsWith('/models/')) assert.ok(source.startsWith('/กล้อง/รับซื้อกล้อง-' + destination.split('/')[2] + '-'), source);
  count++;
}
assert.ok(count >= 65);
console.log('Validated model and location redirects:', count);
