import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const FIXTURE_DIR = resolve(ROOT, 'tests/lectures');
const GENERATOR = resolve(ROOT, 'scripts/lecture-gen.mjs');
const fixtureFiles = () => readdirSync(FIXTURE_DIR).filter(f => f.endsWith('.md') && !/^(VERIFICATION|README)\.md$/.test(f));

function runGenerator(file) {
  return execFileSync('node', [GENERATOR, file], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
}

function expectFailure(text, label) {
  const dir = mkdtempSync(join(tmpdir(), 'lecture-gen-'));
  const file = join(dir, 'fixture.md');
  writeFileSync(file, text);
  try {
    assert.throws(() => runGenerator(file), err => {
      const stderr = String(err.stderr || '');
      assert.ok(err.status !== 0, `${label}: expected non-zero exit`);
      assert.match(stderr, /lecture-gen:/, `${label}: expected clear error`);
      return true;
    });
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

test('lecture fixtures exist', () => {
  const files = fixtureFiles();
  assert.ok(files.length >= 6, `expected >=6 fixtures, got ${files.length}`);
});

test('each fixture has required sections', () => {
  for (const f of fixtureFiles()) {
    const t = readFileSync(resolve(FIXTURE_DIR, f), 'utf8');
    assert.match(t, /^#\s+.+/m, `${f}: missing title`);
    assert.match(t, /##\s*Verified facts/i, `${f}: missing Verified facts`);
    assert.match(t, /##\s*Key numbers/i, `${f}: missing Key numbers`);
    assert.match(t, /##\s*Lecture beats/i, `${f}: missing Lecture beats`);
    assert.match(t, /^Source:/m, `${f}: missing Source`);
  }
});

test('lecture generator produces valid storyboard for each fixture', () => {
  for (const f of fixtureFiles()) {
    const sb = JSON.parse(runGenerator(resolve(FIXTURE_DIR, f)));
    assert.equal(sb.format, '1920x1080');
    assert.equal(sb.fps, 60);
    assert.ok(sb.title && sb.title.length > 5, `${f}: bad title`);
    assert.ok(sb.source && sb.source.length > 10, `${f}: bad source`);
    assert.ok(sb.beatCount >= 4, `${f}: need >=4 beats, got ${sb.beatCount}`);
    assert.ok(Array.isArray(sb.facts) && sb.facts.length >= 5, `${f}: need >=5 facts`);
    assert.ok(Array.isArray(sb.numbers) && sb.numbers.length >= 3, `${f}: need >=3 numbers`);
    for (const b of sb.beats) assert.ok(b.label && b.text, `${f}: empty beat`);
  }
});

test('lecture generator fails clearly on bad input', () => {
  expectFailure('# Title\n\nSource: somewhere\n\n## Key numbers\n- 1\n\n## Lecture beats\n1. Hook: x\n', 'missing facts');
  expectFailure('# Title\n\n## Verified facts\n- a\n\n## Key numbers\n- 1\n\n## Lecture beats\n1. Hook: x\n', 'missing source');
  expectFailure('# Title\n\nSource: somewhere\n\n## Verified facts\n- a\n\n## Key numbers\n- 1\n', 'missing beats');
  expectFailure('# Title\n\nSource: somewhere\n\n## Verified facts\n- a\n\n## Lecture beats\n1. Hook: x\n', 'missing numbers');
  assert.throws(() => runGenerator(join(FIXTURE_DIR, 'does-not-exist.md')), err => {
    assert.notEqual(err.status, 0);
    assert.match(String(err.stderr || ''), /lecture-gen: cannot read/);
    return true;
  });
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
  assert.match(t, /no hints|without hints/i);
});

test('key numbers appear in generated storyboard content', () => {
  for (const f of fixtureFiles()) {
    const sb = JSON.parse(runGenerator(resolve(FIXTURE_DIR, f)));
    const content = [...sb.facts, ...sb.beats.map(b => b.text)].join(' ');
    for (const n of sb.numbers) {
      const digits = n.match(/\d[\d.,]*/g) || [];
      for (const d of digits) {
        assert.ok(content.includes(d), `${f}: key number "${d}" (from "${n}") missing from storyboard content`);
      }
    }
  }
});
