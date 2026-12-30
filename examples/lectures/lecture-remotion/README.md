# Lecture Remotion template

Minimal 1920x1080 / 60 fps Remotion composition that reads a lecture storyboard
JSON produced by `scripts/lecture-gen.mjs`.

Tested locally with the Cinetic kit (Remotion 4), rendering
`metacognitive-prompting.storyboard.json` to a 37 s MP4. The MP4 is not
committed (gitignored).

## Use

```sh
# 1. Generate a storyboard
node scripts/lecture-gen.mjs tests/lectures/metacognitive-prompting.md > storyboard.json

# 2. Create a Cinetic film project (from the repo root)
node .claude/skills/cinetic/kit/scripts/new-film.mjs video-projects/lecture-metacognitive \
  --name "Metacognitive Lecture" --no-install
ln -s "$(pwd)/.claude/skills/cinetic/kit/node_modules" video-projects/lecture-metacognitive/node_modules

# 3. Copy the template and storyboard into the project
cp examples/lectures/lecture-remotion/Film.tsx \
  video-projects/lecture-metacognitive/src/films/main/Film.tsx
cp storyboard.json video-projects/lecture-metacognitive/src/storyboard.json

# 4. Set fps to 60 for the main film in src/films.ts, then:
cd video-projects/lecture-metacognitive
npx tsc --noEmit
node scripts/frames.mjs still --frame 90 --full
node scripts/frames.mjs render --final --muted --out out/main.mp4
```
