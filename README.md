# motionkit

Motion graphics videos written in code. Every frame is React ([Remotion](https://www.remotion.dev)), so a video is easy to change: re-time it, re-word it, switch its colours, or render it again in another format.

It's built to be driven by an AI coding agent (Claude Code, Codex or anything else that reads `AGENTS.md`). You describe the video, the agent writes the scenes, and the repo gives it:

- **A clock:** each scene's length comes from the voice-over's word timings. Animations are placed on spoken words, and cuts land on the music's beat. Re-record a line and everything moves with it.
- **A kit:** themed components that work in 16:9, 9:16 and 1:1, with a clean light house look (Prodo's palette) for subjects that have no look of their own:
  - kinetic type;
  - phone and browser frames;
  - a cursor that clicks on cue;
  - toasts and charts;
  - captions and logo reveals;
  - footage and photos with colour looks and punch-in zooms.
- **Voice three ways:**
  - Kokoro, free on your own computer;
  - ElevenLabs, paid and the most natural;
  - your own recordings, cleaned up automatically.

  All three get exact word timings.
- **An editing toolbox** built on ffmpeg:
  - prepare footage: trim, reframe, stabilise, denoise, grade, speed, cut silences;
  - transcribe;
  - export to web MP4, WebM, GIF, WebP, ProRes and posters.
- **Music:** a bed made from code (calm, bright or drive, at any tempo, on the film's beat), free; or your own track with beat detection; or ElevenLabs music.
- **Scripts** for the rest: review stills, rendering, loudness, a final check for dead air, empty frames and scenes that sit still, and studying a reference video.
- **Instructions:** `AGENTS.md` (the process and the quality bar) and [docs/craft.md](docs/craft.md) (motion design know-how). Together they mean a one-line request still gets a designed video, not a template.

## Setup

1. **Node 20.11 or newer.**
2. **ffmpeg, the full build**, once per computer:
   - Windows: `winget install Gyan.FFmpeg`
   - macOS: `brew install ffmpeg`
   - Linux: `sudo apt install ffmpeg`
3. In this folder:

```bash
npm install
npm run setup     # downloads whisper.cpp, Kokoro and the word aligner into .cache/ (about 1.2 GB, free, once)
npm run doctor    # checks everything; says how to fix anything missing
npm run studio    # opens Remotion Studio: pick a film and scrub through it
```

For ElevenLabs voice or music, copy `.env.example` to `.env` and add your key. Everything else works without it.

`showcase` is a 32-second film about motionkit itself, voiced by Kokoro over a bed from `bed.mjs`, in all three formats. It's the best one to open first.

`prep`, `instant` and `automail` are investor pitch films (about a minute each, 16:9) for three apps, made with only free tools: a Kokoro voice, a Mixkit track cut to the film with `MUSIC_EDIT`, and the shared sound effects. The Mixkit tracks aren't in git; each film's `public/<film>/README.md` says which track to download.

## Make a video

With an agent, ask for what you want and give it the real material: the website or repo, logo, screenshots, footage, colours, a reference video you like. For example:

> Make a 30-second vertical launch video for my app. The site is example.com and the screenshots are in ~/shots. Kokoro voice, upbeat.

The agent follows `AGENTS.md`:

1. Brief.
2. Script and storyboard (you approve).
3. Build the scenes.
4. Review stills (you approve). Frames are fixed here, where it's quick.
5. Voice.
6. Music.
7. Render, once. The agent hands it over with the finish report and renders again only if you ask.

By hand, the same steps:

```bash
npm run new my-video                         # copies src/projects/template and registers it
# edit src/projects/my-video/script.js (voice lines and voice), timeline.js (scenes), theme.ts, scenes/*.tsx
node scripts/stills.mjs my-video --every 1.5 # contact sheets in out/ to review
node scripts/voice.mjs my-video              # records the voice (Kokoro: free; ElevenLabs: shows the cost first)
node scripts/bed.mjs my-video --mood bright  # music made from code, on the beat (free)
node scripts/render.mjs my-video             # → renders/my-video.mp4, levelled to -14 LUFS
node scripts/render.mjs my-video --id MyVideo-Vertical
node scripts/export.mjs my-video --web --gif # a small MP4 for websites, a GIF
```

Until the voice is recorded, timings are estimated from the text, so the film previews right away.

## Voice

The film's `script.js` picks the voice. Change it any time and run `voice.mjs` again: only the lines that changed are re-recorded.

| `VOICE` | What | Cost |
|---|---|---|
| `{ engine: "kokoro", voice: "af_heart", speed: 1 }` | [Kokoro](https://huggingface.co/hexgrad/Kokoro-82M), an open model running on your computer. Good quality, English voices. `node scripts/voices.mjs kokoro` plays the best ones. | Free |
| `{ engine: "elevenlabs", id, model, settings }` | ElevenLabs: the most natural voices, many languages. `node scripts/voices.mjs elevenlabs` lists yours. | Paid: about 1 cent per 100 characters. Nothing is spent without `--yes`. |
| `{ engine: "own", clean: true }` | You: record each line as `public/<film>/audio/takes/<lineId>.wav` (or `.m4a`, `.mp3`). Each one is cleaned up (rumble, noise, esses), levelled and trimmed. | Free |

Kokoro and your own recordings are timed by forced alignment. A small speech model finds each word of the line in the audio, accurate to about 20 ms, so animations land on the word just as they do with ElevenLabs.

## Editing footage

```bash
# A phone clip for a vertical film: steady, cleaner, graded, 1.25× faster
node scripts/footage.mjs ~/clip.mov --film my-video --vertical --stabilize --denoise --look punchy --speed 1.25

# A talking clip: pauses cut, voice cleaned, words transcribed for captions
node scripts/footage.mjs ~/talk.mp4 --film my-video --cut-silence 0.5 --clean-audio --transcribe

# A screen recording: just the part you need, at 30 fps
node scripts/footage.mjs ~/screen.mp4 --film my-video --from 12 --to 31
```

In a scene, `<Footage src="my-video/footage/clip.mp4" look="warm" punch={[{ at: S.word(4) }]} />` plays it with a live colour look and a zoom on the fourth spoken word. `<Photo>` gives stills the same treatment.

Looks: `clean`, `punchy`, `warm`, `cool`, `film`, `moody`, `mono`. `footage.mjs` bakes a look into the file; `<Footage look>` grades live, so you can try looks in Studio.

## Commands

| Command | What | Cost |
|---|---|---|
| `npm run setup` / `npm run doctor` | Install the free tools and models / check everything | Free |
| `npm run studio` | Remotion Studio, every film live | Free |
| `npm run check` | Typecheck | Free |
| `npm run new <name>` | A new film from the template | Free |
| `node scripts/stills.mjs <film> [frames] [--every s] [--id]` | Stills and contact sheets | Free |
| `node scripts/render.mjs <film> [--id]` | Render, then finish into `renders/` | Free |
| `node scripts/export.mjs <film or video> [--web --webm --av1 --gif --webp --poster --prores]` | Files for websites, docs and other editors | Free |
| `node scripts/voice.mjs <film> [--yes]` | Record the voice: Kokoro, ElevenLabs or your takes | Free, except ElevenLabs (with `--yes`) |
| `node scripts/voices.mjs kokoro` / `elevenlabs` | Hear the Kokoro voices / list your ElevenLabs voices | Free |
| `node scripts/footage.mjs <clip> [options]` | Prepare footage (all options are in the file's header) | Free |
| `node scripts/transcribe.mjs <file> [--srt]` | Words with times, and subtitles | Free |
| `node scripts/frames.mjs <video>` | Study a reference video: its cuts, shot lengths and frames | Free |
| `node scripts/bed.mjs <film> [--mood calm\|bright\|drive] [--bpm] [--key]` | A music bed made from code, as long as the film and on its beat | Free |
| `node scripts/analyze-music.mjs <film or file>` | Tempo, first beat and loudness of a track | Free |
| `node scripts/edit-music.mjs <film>` | Cut the music to fit the film | Free |
| `node scripts/music.mjs <film> [--yes]` | ElevenLabs music from a composition plan | Paid with `--yes` |

## Using it with an agent

- **Claude Code:** reads `CLAUDE.md`, which imports `AGENTS.md`.
- **Codex** and other agents that follow the AGENTS.md convention: read `AGENTS.md` directly.
- **Anything else** (Antigravity, Cursor, a chat window): tell it to read `AGENTS.md` and `docs/craft.md` first.

Results are best when the agent can see images (it reviews its own stills) and when you give it real material about the subject.

## What's where

```
AGENTS.md            instructions for coding agents: rules, process, quality bar
docs/craft.md        motion design guide: story shapes, pacing, type, motion, sound, footage, recipes, checklist
docs/toolkit.md      reference: every helper, component and script
src/engine/          timing (buildTimeline, transcriptLines), motion helpers, sound (Sfx, Voice, ducking), layout
src/kit/             themed components, the Film shell, Footage and Photo with looks
src/projects/        one folder per film: template/, showcase/, prodo/ (media not in git), prep/, instant/, automail/
public/sfx/          shared sound effects; public/<film>/ each film's media, footage and audio
scripts/             the commands above; scripts/lib/ ffmpeg, whisper, Kokoro, the aligner and the picture checks
.cache/              tools and models from npm run setup (not in git)
out/, renders/       review images and raw renders; finished videos (neither in git)
```

## Licences

- **Remotion** is free for individuals and companies of up to three people. Larger companies need a company licence; see [remotion.dev/license](https://www.remotion.dev/license).
- **Downloaded by `npm run setup`, not part of this repo:**
  - Kokoro-82M (Apache-2.0);
  - whisper.cpp (MIT) and OpenAI's Whisper models (MIT);
  - wav2vec2-base-960h for word alignment (Apache-2.0).
- **ffmpeg** is installed separately; the full builds are GPL.
- **Platform logos** in `src/kit/brand-paths.ts`: [Simple Icons](https://simpleicons.org), CC0. The brands' trademarks remain theirs.
- **Sound effects:**
  - `k-*` are [Kenney](https://kenney.nl)'s interface sounds (CC0).
  - `whoosh`, `whip`, `mouse-click`, `switch`, `page-turn` and `shutter-modern` come from Remotion's sound effects (CC0).
  - The rest were synthesized by `scripts/sfx.mjs`.
- **Music beds** from `scripts/bed.mjs` are synthesized from plain maths in this repo: free to use anywhere.
- **Mixkit tracks** (the pitch films' music) are under the [Mixkit licence](https://mixkit.co/license/#musicFree): free in videos, commercial ones included, with no credit needed, but not to be shared as files on their own. So they're git-ignored (`public/*/audio/track.mp3` and the `music-edit.wav` cut from it); download them again from the links in each film's `public/<film>/README.md`.
- **Media in `public/<film>/`** belongs to whoever supplied it. `public/prodo/` is git-ignored for that reason; do the same for any client's material you don't have permission to publish.
