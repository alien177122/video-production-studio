#!/usr/bin/env node
import { execFileSync } from 'node:child_process';
import { readdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(fileURLToPath(import.meta.url), '..');
const dir = resolve(root, '..', 'tests', 'lectures');
const outDir = resolve(root, '..', 'examples', 'lectures');

for (const f of readdirSync(dir).filter(x => x.endsWith('.md') && !/^(VERIFICATION|README)\.md$/.test(x))) {
  const src = resolve(dir, f);
  const out = resolve(outDir, f.replace(/\.md$/, '.storyboard.json'));
  const res = execFileSync('node', [resolve(root, 'lecture-gen.mjs'), src], { encoding: 'utf8' });
  JSON.parse(res);
  writeFileSync(out, res);
  console.log(`wrote ${out}`);
}
