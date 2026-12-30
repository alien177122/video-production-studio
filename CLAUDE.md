# Video Production Studio: unified guide

Merged toolkit: **Cinetic** (motion-design films, Remotion) + **Herk Edit Kit**
(footage editing, HyperFrames/GSAP) + text-to-visual-lecture generation.

Works with Codex, Claude Code, OpenCode, and DeepSeek Harness.

## Runtime routing

`AGENTS.md` and `CLAUDE.md` contain the same standing guide. Keep them synchronized.
Codex uses `.agents/skills/`. Claude Code uses `.claude/skills/`. OpenCode reads
`.claude/skills` and `.agents/skills`. DeepSeek Harness reads `.dsh/skills` and
`.agents/skills`, plus `AGENTS.md`. Edit canonical skills in `.claude/skills/`,
then run `npm run sync:skills` to regenerate `.agents/skills/`.

## Entry skill

Start with `video-studio`. It routes to the right engine.

| Need | Skill |
| --- | --- |
| New motion-design film from a brief | `cinetic-studio` |
| Existing Remotion project | `cinetic` |
| Full raw-video edit | `edit-video` |
| Reels / Shorts | `short-form-edit` |
| Silence removal | `cut-silences` |
| Retakes / mistakes | `cut-mistakes` |
| Narrative arc | `video-storytelling` |
| Overlays / cards | `hyperframes-video-beats` |
| Styles / templates | `style-library` |
| HTML compositions | `hyperframes` |
| Preview / render | `hyperframes-cli` |
| Animation | `gsap` |
| Text -> visual lecture | `video-studio` (lecture mode) |

## Workspace

Create a project: `npm run new-video -- my-video` (HyperFrames) or
`node .claude/skills/cinetic/kit/scripts/new-film.mjs <folder> --name "<Product>"` (Remotion).
Keep source media, EDLs, transcripts, compositions, renders together under
`video-projects/<slug>/` or the film folder.

## Editing and timing

Cut silences first; use its edited video AND retimed transcript for cut-mistakes.
Normalize verified word timestamps. Never mix original timestamps with edited footage.
Preserve raw files. Use a new output filename for each stage.

## Verification

Run `npm test` (kit tests), `node scripts/preflight.mjs <project>`, HyperFrames lint,
and frame checks. For lectures, verify every number against source text.

## Tests

- `npm test` — kit editing tests.
- `tests/lectures/` — lecture generation fixtures and expected outputs.
- `tests/lecture.test.mjs` — validates lecture pipeline.
