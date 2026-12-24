import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const catalog = JSON.parse(fs.readFileSync(path.join(root, 'assets/data/beats.json')));
const manifest = JSON.parse(fs.readFileSync(path.join(root, 'design/artwork-manifest.json')));
assert.equal(manifest.schema, 'jyw-tactile-ink-v1');
const hashes = new Set();
const ids = new Set(catalog.beats.filter(b => b.published).map(b => b.catalog_beat_id || b.id));
for (const id of ids) {
  const art = manifest.beats[id];
  assert.ok(art, `Missing artwork: ${id}`);
  assert.equal(art.review, 'approved', `Artwork not approved for release: ${id}`);
  assert.match(art.file, /^design\/[a-z0-9-]+-v[1-9][0-9]*\.jpg$/);
  const bytes = fs.readFileSync(path.join(root,art.file));
  assert.ok(bytes.length > 1000 && bytes.length < 250000, `Unoptimized art: ${id}`);
  assert.equal(bytes.readUInt16BE(0), 0xffd8, `Not JPEG: ${id}`);
  const hash = crypto.createHash('sha256').update(bytes).digest('hex');
  assert.equal(hash, art.sha256, `Artwork digest mismatch: ${id}`);
  assert.ok(!hashes.has(hash), `Duplicate cover: ${id}`);
  hashes.add(hash);
}
console.log(`Artwork gate passed: ${ids.size} unique covers for ${catalog.beats.filter(b=>b.published).length} previews.`);
