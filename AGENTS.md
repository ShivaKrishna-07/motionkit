# motionkit: instructions for coding agents

motionkit makes motion graphics videos in code with [Remotion](https://www.remotion.dev) (React, rendered frame by frame). It gives you:

- **A clock:** scenes timed from the voice-over's word timings, with every cut on the music's beat.
- **A kit** of themed components.
- **Scripts:**
  - voice: free Kokoro, paid ElevenLabs, or the user's own recordings, all with exact word timings;
  - music, review stills, rendering and finishing;
  - footage preparation, transcription and export, all on the full ffmpeg.

Each video is a **film** in `src/projects/<name>/`. Your job is usually to make a new film for a subject the user gives you, or to improve one.

Read this file before any work. Read [docs/craft.md](docs/craft.md) before designing or animating scenes. It covers what makes a video look made by a motion designer instead of a template, and it is the standard to meet. [docs/toolkit.md](docs/toolkit.md) is the reference for every helper, component and script.

## Ground rules

1. **Real facts only.** Every claim, number, price, name, quote, logo and screenshot comes from the subject's own material (its website, repo, docs or files) or from the user.
   - Never invent statistics, testimonials, customers or results.
   - If a scene needs a number you don't have, ask, or design the scene without one.
2. **Ask before anything that costs money.** Only ElevenLabs costs money: `voice.mjs` with an `elevenlabs` voice, and `music.mjs`. Without `--yes` they only print what they would do and how much text or music that is.
   - Show the user that output.
   - Run with `--yes` only after they agree in this conversation.
   - Everything else is free and runs on this computer: Kokoro voices, the user's own recordings, footage, transcription, export, previews, stills, renders, analysis.
3. **Everything moves from the frame.** Use `useCurrentFrame()` with the helpers in `src/engine/motion.tsx`.
   - CSS animations and transitions don't render, and neither do `setTimeout` or `Date`.
   - Never use `Math.random()`; use `random(seed)` from `remotion` or `noise2D`.
4. **Timing comes from data.**
   - Key moments sit on a spoken word (`useScene(id).word(i)`) or a beat (`beatFrame(k)`).
   - Never hard-code a second count when a word or beat says when.
   - Never let a scene's length be a guess: the timeline computes it.
5. **Size in `u`, check every format.** `const { u, wide, vertical } = useLayout()`: `64 * u` is the same size in 16:9, 9:16 and 1:1. Every format a film registers must be checked in stills.
6. **Use the theme.** Colours, fonts, radius and shadow come from the film's `theme.ts` through `useTheme()`. There is one accent colour, and the theme is taken from the subject, not invented.
7. **Look at your work.** Render stills and view the images before you say anything is done. Code that type-checks can still look wrong.
8. **Never commit or push** unless the user asks.

## The process

Work in this order. The gates (marked **OK**) are where you show the user and wait.

1. **Brief.** Collect the following, from the user or from their material:
   - the subject;
   - the audience;
   - the one thing the video must make people think or do;
   - the length (15, 30, 45 or 60 s);
   - the formats (wide, vertical, square);
   - the voice: Kokoro (free, good), ElevenLabs (paid, most natural), their own recording, or none;
   - music;
   - the tone;
   - a reference video they like;
   - the real material: site, screenshots, logo, colours, fonts, footage, numbers.

   If the user hasn't chosen a voice, suggest Kokoro for drafts (free) and say ElevenLabs sounds more natural for the final cut.

   If the request is one line, read whatever material is reachable (their repo, site or files), fill the gaps, and list your assumptions in a few lines. Ask only about what blocks you.
2. **Story and script.** Pick a story shape from craft.md (launch, explainer, feature demo, social ad, personal intro).
   - Write the voice lines in `script.js`: one idea per line and per scene, plain spoken words.
   - Write a storyboard table: scene, voice line, what's on screen, the hero move, sound.
   - **OK** before building.
3. **Set up.**
   - `npm run new <name>` (copies `src/projects/template`, registers it in `src/Root.tsx`, makes `public/<name>/`).
   - Put the real material in `public/<name>/`.
   - Prepare every video clip with `node scripts/footage.mjs <clip> --film <name>`. This gives a steady frame rate and fast seeking. Add what the clip needs:
     - `--vertical` / `--square` with `--focus` to reframe;
     - `--stabilize` for handheld shots;
     - `--denoise` for dark or grainy ones;
     - `--cut-silence` and `--clean-audio` for talking clips;
     - `--transcribe` for captions.
   - Set `theme.ts` from the subject.
4. **Timeline.** List the scenes in `timeline.js`, each with its voice line and `tail` / `min`. Until the voice is recorded, timings are estimated from the text (about 150 words a minute), so the film previews right away.
5. **Build the scenes.** Write one file per scene in `scenes/`. Wrap each in `<SceneShell>` and put content in `<Area>`.
   - Use kit components, and build subject-specific ones beside the scenes when the kit doesn't have them (the subject's real UI, its product, its charts).
   - Put the hero move of each scene on its key word.
   - Add sound effects on every hit (craft.md → Sound).
6. **Review loop.**
   - Run `node scripts/stills.mjs <name> --every 1.5`, and add frames around each key moment (a word's frame, +6, +12).
   - View the sheets in `out/` and fix.
   - Repeat for each format (`--id <Name>-Vertical`).
   - Use the checklist in craft.md.
   - **OK** on the stills.
7. **Voice.** Set `VOICE` in `script.js` to the user's choice, then run `node scripts/voice.mjs <name>`.
   - Kokoro and own takes record straight away. Use `node scripts/voices.mjs kokoro` to pick a Kokoro voice.
   - ElevenLabs first prints the cost: show it, and run with `--yes` only after the user agrees.
   - Own recordings: ask the user to record each line as `public/<name>/audio/takes/<lineId>.wav`.
   - Timings update by themselves; review the stills again, since words move.
8. **Music** (optional). Either use the user's licensed track saved as `public/<name>/audio/music.mp3`, or compose one with `music-plan.js` and `music.mjs` (paid, ask first).
   - Then run `node scripts/analyze-music.mjs <name>` and set `beat` and `offset` in `timeline.js`.
   - Set `music` in `settings.js`.
   - Optionally cut the track to the film with `MUSIC_EDIT` and `edit-music.mjs`.
9. **Render.** Run `node scripts/render.mjs <name>` (and `--id <Name>-Vertical`, etc.).
   - Read the finish output: loudness, and any line where a sound covers the voice.
   - View `out/<id>-review-1.jpg`.
   - The final files are in `renders/`. For websites, docs and other editors: `node scripts/export.mjs <name> --web --gif --poster` (or `--webm`, `--prores`).

## The quality bar

A film is done when all of these hold:

- **The hook** grabs in the first 1.5 seconds, and the first frame works as a thumbnail.
- **Pacing:** there's a new visual idea every 1.5 to 3 seconds, and no scene lingers with nothing moving.
- **Text:**
  - every piece of on-screen text is readable in the time it's shown;
  - on-screen text is the short version of what the voice says, not the same sentence;
  - captions (vertical) carry the full words.
- **Layout:**
  - each moment has one focal point;
  - nothing touches the frame's edge or is cut off;
  - nothing important sits in a vertical video's top 8% or bottom third.
- **Timing:** hero moves land on their word or beat, and entrances lead the word by a frame (`word()` already does that).
- **Subject:** it looks like this subject (its colours, its UI, its product, its words), not a template. There's at least one detail only this subject has.
- **Sound:**
  - every hit has a sound;
  - no sound effect covers a word (finish.mjs warns);
  - the music sits under the voice.
- **Ending:** the last 1.5 seconds hold the call to action still enough to read.
- **Formats:** every registered format has been looked at.

## Where things are

```
src/engine/      timing, motion and sound: timeline.js (buildTimeline), film.tsx (useScene, Sfx, Voice, duck),
                 motion.tsx (eases, prog, spr, enter/exit, Stage, BlurX…), layout.ts (useLayout)
src/kit/         components that read the theme: Film (the film shell), Backdrop, SceneShell, Area, Headline,
                 Slam, Typewriter, Highlight, Counter, PhoneFrame, BrowserWindow, Cursor + cursorAt, Card, Toast,
                 Pill, Bars, LineChart, Captions, LogoReveal, BrandTile, Footage, Photo (+ LOOKS)
src/projects/    one folder per film: settings.js, script.js, timeline.js, vo-data.js, theme.ts, Film.tsx,
                 index.tsx, scenes/, music-plan.js (optional)
  template/      what `npm run new` copies
  showcase/      a film about motionkit that uses most of the kit (good to read first)
  prodo/         three hand-built launch films (the highest polish here; read prodo/v2/scenes/*.tsx for
                 technique). Their media isn't in git, so they render only where public/prodo/ exists.
public/sfx/      sound effects shared by every film; public/<name>/ each film's media and audio
scripts/         setup, doctor, new, stills, render, finish, export, voice, voices, footage, transcribe, frames,
                 music, analyze-music, edit-music, sfx; lib/ holds ffmpeg, whisper, Kokoro and the aligner
.cache/          tools and models from npm run setup (not in git)
out/             stills, sheets and raw renders (not in git); renders/ finished videos (not in git)
```

## Commands

```bash
npm run doctor                                    # Is everything installed? Run first if a tool fails
npm run studio                                    # Remotion Studio: scrub every film live (free)
npm run check                                     # Typecheck; run after every change
npm run new <name>                                # A new film from the template
node scripts/stills.mjs <film> [frames|2.5s…] [--every 2] [--id Comp]   # Stills + contact sheets (free)
node scripts/render.mjs <film> [--id Comp]        # Render, then finish into renders/ (free)
node scripts/export.mjs <film|video> [--web --gif --webm --poster --prores]   # Files for web, docs, editors (free)
node scripts/footage.mjs <clip> --film <name> [options]   # Prepare footage; options in the file header (free)
node scripts/transcribe.mjs <file> [--srt]        # Words with times, subtitles (free)
node scripts/frames.mjs <video> [--every 1]       # Study a reference video: cuts, shot lengths, frames (free)
node scripts/analyze-music.mjs <film|file>        # Tempo, beats, loudness (free)
node scripts/edit-music.mjs <film>                # Cut the music to MUSIC_EDIT (free)
node scripts/voice.mjs <film> [lineId…] [--yes]   # The voice script.js picks: Kokoro/own free; ElevenLabs PAID with --yes
node scripts/voices.mjs kokoro | elevenlabs       # Hear Kokoro voices / list ElevenLabs voices (free)
node scripts/music.mjs <film> [--yes]             # ElevenLabs music: PAID with --yes, ask first
```

`<film>` is the folder under `src/projects` (`showcase`, `prodo/v2`). Scripts read paid keys from `.env` (see `.env.example`).

## Code style

- Match the surrounding code. Comments say why, in plain words, and each file's header says what it shows.
- One scene per file.
- Shared pieces go in the kit only when two films need them.
- Plain JS for anything the Node scripts also read (`timeline.js`, `script.js`, `settings.js`); TSX for scenes.
- Scripts run ffmpeg through `scripts/lib/ffmpeg.mjs`: `ffmpeg()`, `probe()`, and `needFull(what)` before using a filter only the full build has. Remotion's own slim ffmpeg is only a fallback.
- Inside a film, nothing can call ffmpeg: work that needs it (grading, stabilising, cutting) is done to the file beforehand with `footage.mjs`. Live grading in a scene uses `<Footage look>`.
