#!/usr/bin/env node
// Convert a verified research markdown fixture into a visual-lecture storyboard (JSON).
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const file = process.argv[2];
if (!file) {
  console.error('usage: node scripts/lecture-gen.mjs <fixture.md>');
  process.exit(1);
}

let text;
try {
  text = readFileSync(resolve(file), 'utf8');
} catch (err) {
  console.error(`lecture-gen: cannot read "${file}": ${err.code || err.message}`);
  process.exit(1);
}

function fail(msg) {
  console.error(`lecture-gen: ${file}: ${msg}`);
  process.exit(1);
}

function section(name) {
  const re = new RegExp(`##\\s*${name}[^\\n]*\\n([\\s\\S]*?)(?=\\n##\\s|$)`);
  const m = text.match(re);
  return m ? m[1] : '';
}

// Title from first H1
const titleMatch = text.match(/^#\s+(.+)$/m);
if (!titleMatch || !titleMatch[1].trim()) fail('missing # title');
const title = titleMatch[1].trim();

// Source line
const sourceMatch = text.match(/^Source:\s*(.+)$/m);
if (!sourceMatch || !sourceMatch[1].trim()) fail('missing Source: line');
const source = sourceMatch[1].trim();

// Facts: bullet lines under "## Verified facts"
const facts = section('Verified facts').split(/\n/)
  .map(l => l.trim()).filter(l => /^-\s/.test(l)).map(l => l.replace(/^-\s*/, ''));
if (facts.length === 0) fail('no bullets under ## Verified facts');

// Numbers: bullet lines under "## Key numbers"
const numbers = section('Key numbers').split(/\n/)
  .map(l => l.trim()).filter(l => /^-\s/.test(l)).map(l => l.replace(/^-\s*/, ''));
if (numbers.length === 0) fail('no bullets under ## Key numbers');

// Beats: lines under "## Lecture beats" like "1. Hook: ..."
const beatLines = section('Lecture beats').split(/\n/)
  .filter(l => /^\s*\d+\./.test(l));
if (beatLines.length === 0) fail('no numbered beats under ## Lecture beats');
const beats = beatLines.map(l => {
  const raw = l.replace(/^\s*\d+\.\s*/, '').trim();
  const idx = raw.indexOf(':');
  if (idx === -1) return { label: raw, text: raw };
  return { label: raw.slice(0, idx).trim(), text: raw.slice(idx + 1).trim() };
});
if (beats.some(b => !b.label || !b.text)) fail('beat with empty label or text');

const storyboard = {
  title,
  source,
  beatCount: beats.length,
  beats,
  facts,
  numbers,
  format: '1920x1080',
  fps: 60,
};

console.log(JSON.stringify(storyboard, null, 2));
