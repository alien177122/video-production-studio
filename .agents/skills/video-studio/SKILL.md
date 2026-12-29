---
name: video-studio
description: Unified video production skill. Routes a request to the right engine: Cinetic (new motion-design films from a brief, Remotion) or Herk Edit Kit (editing real footage, HyperFrames/GSAP, captions, cuts). Also supports text-to-visual-lecture generation with verified research facts. Use for any video, film, reel, short, explainer, lecture, or motion-graphics request.
license: MIT
compatibility: Node 22+, Python 3.10+, ffmpeg, Chromium. Optional: ElevenLabs, Whisper, Kie.ai.
---

# video-studio

One entry point for all video work. Pick the engine by the input, then load the
matching skill.

## Route

| Input / goal | Engine | Skill |
| --- | --- | --- |
| A brief, product, feature, explainer, launch, logo sting, loop, brand film | Motion design | `cinetic-studio` (new) or `cinetic` (existing Remotion project) |
| Raw footage, talking head, podcast, reel/Short from a recording | Footage editing | `edit-video` (full) or `short-form-edit` (9:16) |
| Motion graphics cards, B-roll, overlays on footage | Footage editing | `hyperframes-video-beats`, `style-library` |
| Website -> video | Either | `website-to-hyperframes` |
| Showreel cut to music | Footage editing | `motion-showreel` |
| Text / article / research -> visual lecture | Motion design | `cinetic-studio` with lecture template (see below) |

## Text-to-visual-lecture

When the input is text (research, article, lesson), build a visual lecture:

1. Extract verified facts, numbers, and citations from the source text. Never invent data.
2. Write a 10-line brief: audience, promise, 3-5 key points, format "explainer/lecture".
3. Story: hook -> problem -> evidence -> takeaway. 4-7 beats.
4. World: calm academic palette, one accent, readable type (>=24 px at 1080p).
5. Build with `cinetic-studio` (Remotion) or HyperFrames, render MP4 + source.
6. Verify: frame-by-frame check of every text slide; numbers match source.

Test fixtures for this mode live in `tests/lectures/`.

## Hard rules

- Never fabricate research facts or numbers. Cite source.
- Always verify render (lint + frame check) before claiming done.
- Preserve raw media; never overwrite.
