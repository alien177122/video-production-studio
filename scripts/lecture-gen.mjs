#!/usr/bin/env node
// Convert a verified research markdown fixture into a visual-lecture storyboard (JSON).
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const file = process.argv[2];
if (!file) { console.error('usage: node scripts/lecture-gen.mjs <fixture.md>'); process.exit(1); }
const text = readFileSync(resolve(file), 'utf8');

// Title from first H1
const titleMatch = text.match(/^#\s+(.+)$/m);
const title = titleMatch ? titleMatch[1].trim() : 'Untitled Lecture';

// Source line
const sourceMatch = text.match(/^Source:\s*(.+)$/m);
const source = sourceMatch ? sourceMatch[1].trim() : '';

// Beats: lines under "## Lecture beats" like "1. Hook: ..."
const beatsSection = text.split(/##\s*Lecture beats/i)[1] || '';
const beatLines = beatsSection.split(/\n/).filter(l => /^\s*\d+\./.test(l));
const beats = beatLines.map(l => {
  const m = l.match(/^\s*\d+\.\s*(.+)$/);
  const raw = m ? m[1].trim() : l.trim();
  const [label, ...rest] = raw.split(':');
  return { label: label.trim(), text: rest.join(':').trim() || raw };
});

// Facts: bullet lines under "## Verified facts"
const factsSection = text.split(/##\s*Verified facts/i)[1]?.split(/##/)[0] || '';
const facts = factsSection.split(/\n/).map(l => l.trim()).filter(l => /^-\s/.test(l)).map(l => l.replace(/^-\s*/, ''));

// Numbers: bullet lines under "## Key numbers"
const numsSection = text.split(/##\s*Key numbers/i)[1]?.split(/##/)[0] || '';
const numbers = numsSection.split(/\n/).map(l => l.trim()).filter(l => /^-\s/.test(l)).map(l => l.replace(/^-\s*/, ''));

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
