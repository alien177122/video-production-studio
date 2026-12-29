import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const ROOT = resolve(process.cwd());
const FIXTURE_DIR = resolve(ROOT, 'tests/lectures');
const fixtureFiles = () => readdirSync(FIXTURE_DIR).filter(f => f.endsWith('.md') && !/^(VERIFICATION|README)\.md$/.test(f));

test('lecture fixtures exist', () => {
  const files = fixtureFiles();
  assert.ok(files.length >= 5, `expected >=5 fixtures, got ${files.length}`);
});

test('each fixture has required sections', () => {
  const files = fixtureFiles();
  for (const f of files) {
    const t = readFileSync(resolve(FIXTURE_DIR, f), 'utf8');
    assert.match(t, /^#\s+.+/m, `${f}: missing title`);
    assert.match(t, /##\s*Verified facts/i, `${f}: missing Verified facts`);
    assert.match(t, /##\s*Key numbers/i, `${f}: missing Key numbers`);
    assert.match(t, /##\s*Lecture beats/i, `${f}: missing Lecture beats`);
    assert.match(t, /Source:/, `${f}: missing Source`);
  }
});

test('lecture generator produces valid storyboard for each fixture', () => {
  const files = fixtureFiles();
  for (const f of files) {
    const out = execFileSync('node', [resolve(ROOT, 'scripts/lecture-gen.mjs'), resolve(FIXTURE_DIR, f)], { encoding: 'utf8' });
    const sb = JSON.parse(out);
    assert.equal(sb.format, '1920x1080');
    assert.equal(sb.fps, 60);
    assert.ok(sb.title && sb.title.length > 5, `${f}: bad title`);
    assert.ok(sb.source && sb.source.length > 10, `${f}: bad source`);
    assert.ok(sb.beatCount >= 4, `${f}: need >=4 beats, got ${sb.beatCount}`);
    assert.ok(Array.isArray(sb.facts) && sb.facts.length >= 5, `${f}: need >=5 facts`);
    assert.ok(Array.isArray(sb.numbers) && sb.numbers.length >= 3, `${f}: need >=3 numbers`);
    // beats labels non-empty
    for (const b of sb.beats) {
      assert.ok(b.label && b.text, `${f}: empty beat`);
    }
  }
});

test('metacognitive fixture contains verified effect sizes', () => {
  const t = readFileSync(resolve(FIXTURE_DIR, 'metacognitive-prompting.md'), 'utf8');
  for (const v of ['d = 1.23', 'b = -0.68', 'd = -0.63', 'd = 0.44', 'r = -0.55', 'ab = 0.26', 'N = 148']) {
    assert.ok(t.includes(v), `missing ${v}`);
  }
});

test('multilingual fixture contains verified figures', () => {
  const t = readFileSync(resolve(FIXTURE_DIR, 'llm-multilingual-math.md'), 'utf8');
  for (const v of ['352', '11', '13.75%', '23.90%', '86.9%', '87.5%']) {
    assert.ok(t.includes(v), `missing ${v}`);
  }
  // zero-shot baselines must be labelled as no-hints baseline, not a tutoring effect
  assert.match(t, /no hints|without hints/i);
});
