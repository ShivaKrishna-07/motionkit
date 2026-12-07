# Toolkit reference

## A film's folder

`src/projects/<name>/` (made by `npm run new <name>`):

| File | What it is |
|---|---|
| `settings.js` | For the scripts. It exports `FILM` with these fields: `id` (the main composition), `audio` (its sound folder under `public/`), `music` (a music file under `public/`: the user's track or the bed from `bed.mjs`; `null` for none) and `output` (the finished file's name in `renders/`). |
| `script.js` | `VOICE` (who reads it: see Voice below) and `LINES` (`{ id, text }`, one per line) |
| `timeline.js` | `buildTimeline({ plan, voice, script, beat, offset })`, exporting `FPS`, `SCENES`, `SPOKEN`, `TOTAL_SECONDS`, `TOTAL_FRAMES`, `scene`, `beatFrame`. Optionally `MUSIC_EDIT` for `edit-music.mjs`. |
| `vo-data.js` | Written by `voice.mjs`: each recorded line's text, length and word timings. Starts as `{}`. |
| `theme.ts` | `THEME`, the film's `Theme` (see the kit). The template starts it as the house look, `DEFAULT_THEME`. |
| `Film.tsx` | The kit's `<Film>` with the timeline, `{ sceneId: Component }`, the theme and the sound |
| `index.tsx` | The compositions (`<Folder>` and one `<Composition>` per format), registered in `src/Root.tsx` |
| `scenes/*.tsx` | One component per scene id |
| `music-plan.js` | Optional: `MUSIC_PLAN`, an ElevenLabs composition plan for `music.mjs` |

Media goes in `public/<name>/`. Clips are prepared with `footage.mjs` into `public/<name>/footage/`. In scenes, use the kit's `<Footage>` and `<Photo>`, or Remotion's `<OffthreadVideo>` and `<Img>` with `staticFile("<name>/file.jpg")`. These wait for loading before a frame is drawn.

## Engine (`src/engine`)

### `timeline.js`

`buildTimeline({ plan, voice, script, beat = null, offset = 0 })`

Each plan entry is `{ id, lines, seconds?, beats?, tail?, min? }`:

- `lines` is a list of `[lineId, startSecondsInScene]` or `[lineId, "after", gap]` (the line starts `gap` seconds after the previous one ends).
- **Length:** `seconds` if set, else `beats` (needs a grid), else the last word plus `tail` (default 0.6), and at least `min`.
- With `beat`, every scene's end rounds up to the next beat line (`offset` is the first beat's time).
- It throws if a scene is shorter than its voice.
- Lines missing from `voice` are timed by `estimate(text)` and marked `estimated`. They're silent, but captions and word cues work.

It returns:

- `SCENES`: `{ id, start, length, lines, from, frames }`;
- `SPOKEN`: every line in film seconds, with its words;
- `TOTAL_SECONDS` and `TOTAL_FRAMES`;
- `scene(id)` and `beatFrame(k)`.

`transcriptLines(transcript, { at, from, pause })` turns a clip's `<name>.words.json` (from `transcribe.mjs` or `footage.mjs --transcribe`) into voice lines in film seconds, for `<Captions spoken={…}>` over footage:

- `at`: the film second where the clip starts;
- `from`: the clip second it starts from.

### `film.tsx`

- `useScene(id)` gives a scene's voice in scene frames:
  - `word(i, lineId?)`: the frame a word starts, one frame early;
  - `wordEnd(i)`;
  - `start()`, `end()`;
  - `words()`;
  - `frames`;
  - `hasLine()`.
- `<Sfx at name volume rate />` plays `public/sfx/<name>.wav` at a scene frame, through the bus, 9 dB down under words.
- `<Voice spoken folder />` plays the recorded lines. The kit's `Film` places it.
- `duck(t, spoken, under = 0.2, ramp = 0.3)` gives the music's multiplier at film second t.
- `FilmContext` and `SceneStart` are set by the kit's `Film`. Hand-built films provide them themselves (see `projects/prodo/Film.tsx`).

### `motion.tsx`

| Helper | What |
|---|---|
| `OUT`, `IN`, `GLIDE`, `DECEL` | The eases |
| `prog(f, start, dur, ease = OUT)` | 0 to 1 over `dur` frames, clamped |
| `spr(f, start, { damping, stiffness, mass })` | A spring from `start` |
| `mix(a, b, t)`, `sec(s)`, `CLAMP` | Lerp, seconds to frames, interpolate's clamp |
| `enter(f, start, o)`, `exit(f, end, o)`, `both(a, b)`, `css(look)` | The house entrance (rise, scale, blur) and exit, combined, as style |
| `typed(text, f, start, perChar)`, `count(f, start, dur, to)` | Typing and counting values |
| `<Stage rx ry rz x y scale perspective>` | A 3D camera around children |
| `<BlurX amount>` | Horizontal motion blur |
| `<SpokenWords words accent>` | Words rising as spoken (the kit's `Headline` is the themed version) |

### `layout.ts`

`useLayout()` returns:

- `width`, `height`;
- `wide`, `vertical`, `square`;
- `u` (one unit = 1 px on a 1080p short side);
- `cx`, `cy`.

## Kit (`src/kit`, import from `../../kit`)

| Component | Props (main) | What |
|---|---|---|
| `Film` | `timeline, scenes, theme, audio, music?, musicLevel?, sfxGain?, captions?, glow?, backdrop?` | The whole film: theme, backdrop, scenes on Sequences, voice, ducked music, captions |
| `Theme`, `ThemeProvider`, `useTheme`, `DEFAULT_THEME` | | The look: `dark, bg, ink, soft, faint, line, accent, onAccent, accentSoft, glow[2], card{bg,ink,soft,line,sunken}, font, display, mono, radius, shadow`. `DEFAULT_THEME` is the house look for subjects without one: Prodo's light palette (`#f5f6f8` page, white cards, `#15171c` ink, `#2f45c5` accent, lilac and coral lights), Plus Jakarta Sans. |
| `Backdrop` | `glow, grid, grain` | Drifting lights, dot grid, grain, vignette |
| `Grain`, `Flash` | `opacity`; `at, dur, color, strength` | Film grain; a burst of light on a cut |
| `SceneShell` | `enter, leave, inFrames, outFrames, drift` | A scene's way in and out (`fade, rise, zoom, push, drop, whipL, whipR, none`) and its camera push. The film's opening scene skips its way in, so frame 0 (the thumbnail) never starts from nothing. |
| `Area` | `gap, style` | Where content sits: the frame, or above the captions |
| `Headline` | `words (string or voice words), at, stagger, size, accent[], color, weight, align, maxWidth` | Words rising in, staggered or on the voice |
| `Slam` | `at, size, color` | Words slamming in on a hit |
| `Typewriter` | `text, at, perChar, caret` | Typing with a caret |
| `Highlight` | `at, dur, color` | A marker sweeping behind inline text |
| `Counter` | `to, at, dur, decimals, prefix, suffix` | A number counting up, popping on landing |
| `PhoneFrame` | `width` | A phone with a screen for children |
| `BrowserWindow` | `width, height, url, typeAt` | A browser window, its address typing |
| `Cursor`, `ClickRing`, `cursorAt(f, waypoints)` | | The pointer, its click ring, and its position, press and ring along waypoints (`{ at, x, y, click? }`) |
| `Card`, `Toast`, `Pill` | | Floating UI in the theme's card colours |
| `Bars`, `LineChart` | `values / points, labels, at, highlight` | Bars growing; a line drawing with its area filling |
| `Captions` | `spoken, max, y, size` | Word-by-word captions (the `Film` places them when `captions` is on) |
| `LogoReveal` | `mark, name, at, size` | Mark pops with a glow, name wipes out from behind it |
| `BrandTile`, `BRANDS` | `brand, size` | Instagram, Facebook, TikTok, YouTube, LinkedIn and X as app icons |
| `Footage` | `src, from, volume, muted, rate, look, focus, zoom, punch, fit, radius` | A video clip filling its box from `focus` (x, y 0–1), graded with `look`, pushing from `zoom[0]` to `zoom[1]` over the scene. `punch: [{ at: S.word(3), scale: 1.14, hold: 45 }]` zooms in on words. |
| `Photo` | `src, look, focus, zoom, pan, punch` | The same for a still, with an optional pan (Ken Burns) |
| `LOOKS`, `LookName` | | The live looks: `none, clean, punchy, warm, cool, film, moody, mono` (the same names as `footage.mjs --look`) |

## Scripts

| Command | What | Cost |
|---|---|---|
| `npm run new <name>` | A new film from the template, registered | Free |
| `node scripts/stills.mjs <film> [frames…] [--every s] [--id]` | PNGs in `out/stills/<id>/`, sheets in `out/<id>-sheet-N.jpg`, then the timeline's pacing (gaps in the voice, how much of the film it covers) | Free |
| `node scripts/render.mjs <film> [--id] [--concurrency]` | `out/<id>.mp4`, then finish | Free |
| `node scripts/finish.mjs <film> [--id] [--name]` | −14 LUFS into `renders/`, a review sheet (a frame a second), the voice over the sound, and what to fix: a nearly empty first frame, near-empty stretches, 3 s or more with nothing new on screen, gaps in the voice, silence between lines | Free |
| `node scripts/frames.mjs <video> [--every] [--from] [--to]` | A reference video's cuts, shot lengths and contact sheets | Free |
| `node scripts/bed.mjs <film> [--mood calm\|bright\|drive] [--bpm] [--key] [--intro bars] [--seconds] [--out] [--force]` | A music bed made from code (chords, bass, a plucked arpeggio, light drums, a build and a held final chord) as long as the film, into `music.mp3` and `beats.json`, first beat at 0. Prints the beat for `timeline.js`. Keeps a track that isn't a bed unless `--force`. | Free |
| `node scripts/analyze-music.mjs <film or file>` | Tempo, first beat, beats.json, loudness by second | Free |
| `node scripts/edit-music.mjs <film>` | Cuts the music to `MUSIC_EDIT` (`[{ from, to, at }]`) into `music-edit.wav` | Free |
| `node scripts/sfx.mjs` | Remakes the synthesized sound effects | Free |
| `npm run setup` | Downloads whisper.cpp, Kokoro and the aligner into `.cache/`, and Remotion's browser | Free |
| `npm run doctor` | Checks Node, ffmpeg (and its features), the models and the key | Free |
| `node scripts/voice.mjs <film> [ids…] [--yes]` | The voice `script.js` picks, with word timings: new or changed lines, or the named ones | Free for Kokoro and own takes; ElevenLabs is **paid** with `--yes` (about 1 cent per 100 characters) |
| `node scripts/voices.mjs kokoro ["line"] [--voices a,b] [--all]` | Each Kokoro voice says a line, into `out/voices/` (and all in one file) | Free |
| `node scripts/voices.mjs elevenlabs` | Lists the ElevenLabs account's voices with ids and preview links | Free |
| `node scripts/footage.mjs <clip> [--film] [options]` | Prepares a clip (see below) | Free |
| `node scripts/transcribe.mjs <file> [--srt] [--language]` | Words with times into `<file>.words.json`, subtitles into `.srt` | Free |
| `node scripts/export.mjs <film or video> [formats] [--width] [--from --to]` | `--web` (small H.264), `--webm` (VP9), `--av1`, `--gif`, `--webp`, `--poster [s]`, `--prores`; with no flags, web and poster | Free |
| `node scripts/music.mjs <film> [--yes]` | ElevenLabs music from `music-plan.js` | **Paid** with `--yes` (about $0.50 a minute) |

Prices depend on the ElevenLabs plan; the scripts print the characters or length first.

## Remotion packages already installed

`@remotion/transitions` (TransitionSeries with slide, wipe, fade, flip, clock-wipe), `@remotion/motion-blur` (CameraMotionBlur, Trail), `@remotion/shapes`, `@remotion/paths` (evolvePath, getLength, getPointAtLength), `@remotion/noise`, `@remotion/media` (Video, Audio), `@remotion/media-utils`, `@remotion/google-fonts`. Add `@remotion/three` for real 3D or `@remotion/lottie` for Lottie files, at the same version (4.0.539).

## Voice

`VOICE` in a film's `script.js`:

| Engine | Settings | Timings |
|---|---|---|
| `kokoro` | `voice` (`af_heart`, `af_bella`, `af_nicole`, `bf_emma`, `am_michael`, `am_fenrir`, `am_puck`, `bm_george`, `bm_fable`, and more with `voices.mjs kokoro --all`), `speed`, `dtype` (`fp32` default, `q8` smaller) | Forced alignment |
| `elevenlabs` | `id`, `model`, `settings` (stability, similarity_boost, style, use_speaker_boost, speed) | From ElevenLabs |
| `own` | `clean` (default true: rumble cut, noise reduction, de-essing, compression, −16 LUFS, silence trimmed). Takes go in `public/<audio>/takes/<lineId>.<ext>`. | Forced alignment |

All engines write `vo-<id>.mp3` and `vo-data.js` in the same form, so the rest of the film doesn't care which one spoke.

- **Re-recording:** a line is recorded again when its text changes, its voice changes (engine, voice, speed) or its take file changes.
- **Forced alignment** (`scripts/lib/align.mjs`) finds the line's own words in the audio with wav2vec2, accurate to about 20 ms. It's English only.
- **Other languages:** set `language` in `VOICE` (for example `"hi"`). Whisper then estimates the timings, with the multilingual model (`npm run setup -- --model small`).

## footage.mjs

`node scripts/footage.mjs <clip> --film <name> [options]` → `public/<name>/footage/<clip>.mp4`. Every clip comes out as H.264 at a steady 30 fps with a key frame every second. Any of these can be added:

| Option | What |
|---|---|
| `--from s --to s` | Keep a part |
| `--vertical`, `--square`, `--wide`, `--size WxH`, `--focus x,y` | Reframe by cropping, keeping the focus point |
| `--fps n` | Frame rate (default 30) |
| `--speed n`, `--smooth` | Faster or slower, with the voice's pitch kept; `--smooth` adds in-between frames for slow motion |
| `--look name` | `clean`, `punchy`, `warm`, `cool`, `film`, `moody`, `mono` |
| `--bright`, `--contrast`, `--saturation`, `--gamma`, `--temp` | Fine colour (temp in kelvin; lower is warmer) |
| `--lut file.cube` | A 3D LUT |
| `--stabilize` | Two-pass stabilising (vid.stab) |
| `--denoise [strong]` | hqdn3d, or nlmeans when strong |
| `--sharpen` | Contrast-adaptive sharpening |
| `--cut-silence [s]`, `--silence-db n` | Remove pauses longer than s (default 0.5, at −35 dB) |
| `--clean-audio` | Voice clean-up and −16 LUFS |
| `--mute` | No sound |
| `--transcribe` | Words with times into `<clip>.words.json` |

A file with no picture (a voice memo) gets the sound options and comes out as MP3.

## ffmpeg

The scripts find ffmpeg through `scripts/lib/ffmpeg.mjs`, in this order:

1. `FFMPEG_PATH` in `.env`.
2. `ffmpeg` on the PATH.
3. winget's full build (on Windows, even before a new terminal picks up the PATH).
4. Remotion's slim build, as a last resort.

`npm run doctor` shows which one is used and checks the filters the scripts rely on: vid.stab, LUTs, curves, colour temperature, hqdn3d, nlmeans, afftdn, de-essing, minterpolate, rubberband, loudnorm, silencedetect, palettegen and subtitles.

- **In scripts:** use `ffmpeg(argv, { cwd })` and `probe(file)`. Call `needFull("what it's for")` before using a filter the slim build lacks.
- **Windows paths in filter arguments** (vid.stab results, LUTs) break on the drive's colon. Run ffmpeg with `cwd` set to a temporary folder and use bare file names, as `footage.mjs` does.

Remotion renders with its own ffmpeg. The full one does the work before and after a render: preparing clips, cleaning voice, finishing and exporting.

## Models (`.cache/`, from `npm run setup`)

| Model | For | Size |
|---|---|---|
| Kokoro-82M (ONNX) | Free voice | about 330 MB |
| wav2vec2-base-960h (ONNX) | Word alignment for Kokoro and own takes | about 360 MB |
| whisper.cpp 1.5.5 with `small.en` | Speech to text for footage and captions, and timings in other languages. Pick another model with `WHISPER_MODEL` in `.env` and `npm run setup -- --model <name>`. | about 470 MB |
