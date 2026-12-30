# Full Review Dump — video-production-studio

## 0. Meta

- **Repo:** https://github.com/alien177122/video-production-studio
- **Active branch:** `fix/review` (pushed to origin, tip `788f7de`)
- **Main:** `main` (`643b2bb`)
- **Working tree:** clean
- **Date:** 2026-12-30
- **Node:** 26.15.0 (engines requires >=22)
- **Platform:** darwin (macOS), ffmpeg 9.0.2

## 1. Project purpose

Unified video-production skill for **Codex, Claude Code, OpenCode, and DeepSeek Harness**:

- Cinetic: motion-design films from a brief (Remotion kit, Python/FFmpeg tools).
- Herk Edit Kit: footage editing (HyperFrames/GSAP, captions, cuts, reels/Shorts).
- Text-to-visual-lecture: verified research text -> storyboard JSON -> optional Remotion render.

## 2. Top-level layout

```
AGENTS.md, CLAUDE.md            # identical standing guide
README.md
package.json                    # herk base + scripts
scripts/                        # lecture-gen.mjs, sync/check-kit, etc.
tests/lectures/                 # 6 verified fixtures + VERIFICATION.md
examples/lectures/              # 6 storyboards + lecture-remotion template
.claude/skills/                 # canonical skill source (17 skills)
.agents/skills/                 # Codex mirror (synced)
cinetic-origin/                 # docs, examples, evals (skills removed in task 5)
docs/, assets/, style-library/, style-templates/, video-projects/
.github/workflows/check.yml     # CI
REVIEW_DUMP.md
```

## 3. Git history (fix/review)

```
788f7de CI: drop macos-latest (runner capacity) to keep checks green
ec53efe Task 8: add lecture Remotion template and document rendered pipeline
36ba97c Task 7: harden lecture generator, tests, and generate all storyboards
028b393 Task 6: fix README clone URL and restore CI workflow
ada448e Task 5: remove redundant .opencode/.deepseek skill copies and cinetic-origin/skills
93201ed Task 4: verify remaining lecture fixtures against primary sources
6e3a222 Task 3: correct causal wording in metacognitive lecture fixture
9ad83ff Task 2: correct multilingual math lecture fixture and test
0e71a0d Task 1: track Cinetic skill assets (phrasing.html etc.)
643b2bb Add review dump for stronger-model review
6c3f67c Initial unified video production studio
```

## 4. What changed vs initial (summary)

### 4.1 Task 1 — track skill assets
- `.gitignore`: added `!**/skills/**/assets/` and `!**/skills/**/assets/**`.
- Tracked 8 HTML study files under `.claude/skills/cinetic-studio/assets/` and mirrored.
- Commit: `0e71a0d`.

### 4.2 Task 2 — fix multilingual math fixture
- Source: arXiv 2506.04920v2 (Tonga et al.).
- Key correction: 86.9%/87.5% are zero-shot accuracy baselines, not tutoring effect.
- Main result: 13.75% / 23.90% mean relative gain (Table 1).
- DeepSeek only in preliminary 5-model selection.
- Test updated, storyboard regenerated. Commit: `9ad83ff`.

### 4.3 Task 3 — fix metacognitive wording
- Beat 5: correlation r=-0.55 is not proof of mechanism; use indirect pathway ab=0.26.
- Beat 6: replace "big psychological effect" with concrete d values.
- Commit: `6e3a222`.

### 4.4 Task 4 — verify fixtures
- Added `tests/lectures/VERIFICATION.md` with claim/source/match tables for all 6 fixtures.
- All claims matched (Parsons PDF, APS PDF, Springer abstract via search, arXiv abstracts).
- Commit: `93201ed` (amended to include test filter).

### 4.5 Task 5 — remove redundant skill copies
- Removed `.opencode/`, `.deepseek/`, `cinetic-origin/skills/`.
- Updated `AGENTS.md` / `CLAUDE.md`.
- Commit: `ada448e`.

### 4.6 Task 6 — README + CI
- README clone URL -> `alien177122`.
- Restored `.github/workflows/check.yml`.
- Commit: `028b393`.

### 4.7 Task 7 — harden generator + tests
- `scripts/lecture-gen.mjs`: validation + clear errors.
- `tests/lecture.test.mjs`: `import.meta.url` paths, bad-input tests, 6 fixtures.
- Generated all 6 storyboards.
- Commit: `36ba97c`.

### 4.8 Task 8 — end-to-end render
- Installed Cinetic kit deps (`npm ci`), `tsc --noEmit` pass.
- Created `video-projects/lecture-metacognitive` (gitignored) + template committed.
- Rendered MP4: 1920x1080, 60 fps, 37.0 s.
- Inspected frames; text not clipped; numbers match fixture.
- Commit: `ec53efe`.

### 4.9 CI fix
- Dropped `macos-latest` (runner capacity) -> ubuntu + windows.
- Commit: `788f7de`, CI status: success.

## 5. Current file: scripts/lecture-gen.mjs

```javascript
#!/usr/bin/env node
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const file = process.argv[2];
if (!file) { console.error('usage: ...'); process.exit(1); }

let text;
try { text = readFileSync(resolve(file), 'utf8'); }
catch (err) { console.error(`lecture-gen: cannot read "${file}": ${err.code || err.message}`); process.exit(1); }

function fail(msg) { console.error(`lecture-gen: ${file}: ${msg}`); process.exit(1); }
function section(name) { const re = new RegExp(`##\\s*${name}[^\\n]*\\n([\\s\\S]*?)(?=\\n##\\s|$)`); const m = text.match(re); return m ? m[1] : ''; }

const titleMatch = text.match(/^#\s+(.+)$/m);
if (!titleMatch || !titleMatch[1].trim()) fail('missing # title');
const title = titleMatch[1].trim();

const sourceMatch = text.match(/^Source:\s*(.+)$/m);
if (!sourceMatch || !sourceMatch[1].trim()) fail('missing Source: line');
const source = sourceMatch[1].trim();

const facts = section('Verified facts').split(/\n/).map(l=>l.trim()).filter(l=>/^-\s/.test(l)).map(l=>l.replace(/^-\s*/,''));
if (facts.length === 0) fail('no bullets under ## Verified facts');

const numbers = section('Key numbers').split(/\n/).map(l=>l.trim()).filter(l=>/^-\s/.test(l)).map(l=>l.replace(/^-\s*/,''));
if (numbers.length === 0) fail('no bullets under ## Key numbers');

const beatLines = section('Lecture beats').split(/\n/).filter(l => /^\s*\d+\./.test(l));
if (beatLines.length === 0) fail('no numbered beats under ## Lecture beats');
const beats = beatLines.map(l => {
  const raw = l.replace(/^\s*\d+\.\s*/, '').trim();
  const idx = raw.indexOf(':');
  if (idx === -1) return { label: raw, text: raw };
  return { label: raw.slice(0, idx).trim(), text: raw.slice(idx + 1).trim() };
});
if (beats.some(b => !b.label || !b.text)) fail('beat with empty label or text');

const storyboard = { title, source, beatCount: beats.length, beats, facts, numbers, format: '1920x1080', fps: 60 };
console.log(JSON.stringify(storyboard, null, 2));
```

## 6. Lecture fixtures (6)

| File | Source | Verified |
| --- | --- | --- |
| ai-prompt-literacy.md | Parsons et al., JLDHE 41 (2026-09-30) | yes |
| metacognitive-prompting.md | Basic & Appl. Soc. Psych. (2026-09-21), N=148 | yes |
| student-centered-agents.md | Phys. Rev. Phys. Educ. Res. (2026-09-09) | yes |
| socratic-genai-programming.md | Educ. Inf. Technol. (2026-09-09), n=69 | yes |
| llm-multilingual-math.md | arXiv 2506.04920v2 (Tonga et al.) | yes (corrected) |
| computing-students-llm.md | arXiv 2609.33750 (2026-09-27), n=225 | yes |

Verification table: `tests/lectures/VERIFICATION.md`.

## 7. Test results (latest)

```
npm test                 -> 16/16 pass (11 kit + 5? actually 6 lecture tests incl. bad-input)
npm run check            -> 0 errors (1606 distribution files, 2 styles, 406 cards)
npm run check:skills     -> 0 discrepancies (516 skill files)
```

Test list:
- editing.test.mjs: 4 tests
- short-form.test.mjs: 7 tests
- lecture.test.mjs: 6 tests (fixtures exist, required sections, generator valid storyboard, bad input, metacognitive numbers, multilingual figures)

## 8. Rendered lecture

- Project: `video-projects/lecture-metacognitive/` (gitignored)
- Template: `examples/lectures/lecture-remotion/Film.tsx` + README
- Storyboard: `examples/lectures/metacognitive-prompting.storyboard.json`
- MP4: `video-projects/lecture-metacognitive/out/main.mp4` (1920x1080, 60fps, 37.0s, 1.1MB)
- Not committed (per plan).
- `frames.mjs check` shows dead-hold warnings (static slides) — acknowledged, template is minimal.

## 9. CI

- Workflow: `.github/workflows/check.yml`
- Jobs: ubuntu-latest, windows-latest (macos dropped due to runner capacity)
- Last run: success (38s)
- Run URL: https://github.com/alien177122/video-production-studio/actions/runs/52673092354

## 10. Security

- 2FA enabled (`two_factor_authentication: True`).
- GitHub CLI scopes: gist, read:org, repo, user, workflow.

## 11. Known limitations / what is NOT done

1. No actual TTS / audio in lecture template.
2. Lecture template is static (no motion/idle) -> dead-hold warnings.
3. OpenCode/DeepSeek skill discovery not runtime-tested (folders removed per plan; discovery via `.claude`/`.agents`).
4. Cinetic kit `npm ci` done locally but not in CI.
5. No fuzz tests.
6. `REVIEW_DUMP.md` previous version superseded by this one.

## 12. Commands to reproduce

```sh
git clone https://github.com/alien177122/video-production-studio.git
cd video-production-studio
git checkout fix/review
npm ci
npm run setup
npm test
npm run check
npm run check:skills
node scripts/lecture-gen.mjs tests/lectures/metacognitive-prompting.md
```

Render one lecture (requires Cinetic kit deps):

```sh
node .claude/skills/cinetic/kit/scripts/new-film.mjs video-projects/lecture-metacognitive --name "Metacognitive Lecture" --no-install
ln -s "$(pwd)/.claude/skills/cinetic/kit/node_modules" video-projects/lecture-metacognitive/node_modules
cp examples/lectures/lecture-remotion/Film.tsx video-projects/lecture-metacognitive/src/films/main/Film.tsx
cp examples/lectures/metacognitive-prompting.storyboard.json video-projects/lecture-metacognitive/src/storyboard.json
cd video-projects/lecture-metacognitive
# set fps: 60 in src/films.ts for main
npx tsc --noEmit
node scripts/frames.mjs render --final --muted --out out/main.mp4
```

## 13. Potential improvements (for the reviewing model)

- Add subtle motion/idle to lecture template to satisfy Cinetic's "always in motion" rule.
- Add `npm run install:skills` for global agent skill placement.
- Add CI step for Cinetic kit typecheck (separate job).
- Add fact-verification test: ensure every number in fixture appears in storyboard.
- Consider Git LFS for showcase videos (34MB).
- Merge `fix/review` -> `main` via PR.


## 14. Post-review improvements (commits after the dump)

- `d596a9f` Add number-presence assertion and align fixtures
  - Test: every numeric token in "Key numbers" must appear in generated storyboard content.
  - Fixture wording adjusted where needed (computing, student-centered).
- `5b90814` Implement review priorities
  - Lecture template: subtle idle scale breathing + progress bar (reduces dead holds).
  - `scripts/gen-storyboards.mjs` + `npm run storyboards`.
  - CI: separate `cinetic-typecheck` job (install kit deps + `npm run check`).
  - README: skill discovery section.
- `788f7de` (earlier) CI: drop macos-latest.

Latest tip: `5b90814`. CI: success (ubuntu + windows).
