# Video Production Studio

Unified video production skill for **Codex, Claude Code, OpenCode, and DeepSeek Harness**.

Merges:
- **Cinetic** (motion-design films from a brief, Remotion kit) — launch films, feature demos, explainers, logo stings, loops.
- **Herk Edit Kit** (footage editing, HyperFrames/GSAP) — cuts, captions, B-roll, motion graphics, reels/Shorts.
- **Text-to-visual-lecture** — turn verified research/text into accurate visual lectures.

## Install

```sh
git clone https://github.com/alien177122/video-production-studio.git
cd video-production-studio
npm ci
npm run setup
npm test
```

Node 22+, FFmpeg, Chromium. Python 3.10+ for Cinetic rendering tools.

## Use

Open the repo folder in Codex / Claude Code / OpenCode / DeepSeek Harness and say:

- "Make a 20-second launch film for X" → `cinetic-studio`
- "Edit my recording at path" → `edit-video`
- "Turn this research text into a visual lecture" → `video-studio` (lecture mode)

## Tests

```sh
npm test                       # kit editing tests
node tests/lecture.test.mjs    # lecture pipeline tests
```

Lecture fixtures: `tests/lectures/` (AI & prompting research, Sept 2026, verified;
see `tests/lectures/VERIFICATION.md`).
## Skill discovery

Canonical source: `.claude/skills/`. Codex mirror: `.agents/skills/` (regenerate
with `npm run sync:skills`). OpenCode reads `.claude/skills` and `.agents/skills`;
DeepSeek Harness reads `.dsh/skills` and `.agents/skills` plus `AGENTS.md`.
No global install is required; open the repository folder in the agent.

Lecture pipeline: `scripts/lecture-gen.mjs` produces a storyboard JSON
(`examples/lectures/*.storyboard.json`). A simple 1920x1080 Remotion template
lives in `examples/lectures/lecture-remotion/` and has been rendered locally to
MP4 (the video itself is not committed).

## License

MIT (see LICENSE, THIRD_PARTY_NOTICES.md).
