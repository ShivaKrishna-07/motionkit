# Craft: making it look designed

This is what separates a motion designer's video from a template. Read it before designing scenes, and use its checklist on every set of stills.

The short version:

- Start from the subject's real material.
- Give every moment one hero move, timed to a word or a beat.
- Keep everything slightly alive.
- Make every hit audible.
- Look at the frames.

## 1. Start from the subject

Generic videos come from generic inputs. Before designing, gather what only this subject has:

- **Its look:** colours from its CSS or logo, its fonts (any Google font loads through `@remotion/google-fonts`), how its cards, buttons and radii look, and whether it is light or dark. Put them in `theme.ts`. A subject with no look of its own keeps the house look the template starts with (`DEFAULT_THEME`: Prodo's light palette, a soft grey page, white cards, one deep blue accent). Never default to a dark canvas with neon glows; it reads as a template.
- **Its product:** real screenshots in a `PhoneFrame` or `BrowserWindow`, or better, its UI rebuilt as components with its own tokens. Rebuilt UI can animate (fields typing, lists filling, buttons pressing), and it stays sharp at any size.
- **Its footage and photos:** the real shop, team, product in hand, or a screen recording. Real footage beats any stock clip (see Footage and photos).
- **Its words:** the terms its users use, its real product names and prices, its tagline.
- **Its numbers:** real ones only, counted up with `Counter`. A chart is a claim.
- **One detail only this subject would have**, as content, not decoration. For example:
  - a bakery's oven timer;
  - a dev tool's terminal;
  - a fashion brand's real lookbook photos sliding past.

If the material is thin, ask for it. A video can't be specific about something it knows nothing about.

## 2. Story shapes

Pick one and adapt it. Times are for 30 to 45 seconds; scale them.

| Shape | Beats |
|---|---|
| **Launch** | Hook (a bold claim or the pain, 2–4 s) → tension (the old way, fast cuts) → the reveal (logo or name, on the drop) → 3–4 proof beats (what it does, each a scene) → payoff (the result) → close (name, line, call to action) |
| **Explainer** | Question → why it matters → how it works in 3 steps (one scene each) → what you get → close |
| **Feature demo** | The problem in one line → the feature used in the real UI (cursor, typing, result) → the outcome with a real number → close |
| **Social ad (15 s, vertical)** | Pattern break in the first second → the one benefit, shown → proof → offer and call to action. Captions on. |
| **Personal or brand intro** | Name and role → 3 things you do, each with a visual → proof (work, clients, numbers you can show) → how to reach you |

One idea per scene. If a scene needs "and", it's two scenes.

## 3. Pacing and text

- A new visual idea every **1.5–3 s**. Scenes run **3–7 s**; anything longer needs movement inside it, such as a camera push or elements arriving in turn. A scene that sits still for 3 s or more after its line reads as a mistake (finish.mjs lists every one).
- **The script fills the length:** about **2 words per second of film** (15 s ≈ 30 words, 30 s ≈ 60, 60 s ≈ 120–130). A short script stretched over a long film with `min` or `seconds` is the usual cause of dead air; make the film shorter instead.
- **The voice keeps going:** the next line starts within about a second of the last one ending. Gaps over 1.5 s (3 s with music under them) feel like the video stopped; stills.mjs and finish.mjs list them.
- **Every scene starts with something on screen.** Don't open a scene on the bare backdrop while its elements wait to enter; the first one arrives within a few frames.
- **The hook** lands in the first 1.5 s. The first frame should already be a strong still, because it's the thumbnail.
- **Reading time:** on-screen text needs about **0.3 s per word plus 0.5 s** fully visible.
- **On-screen text is the punchline, not the transcript.** The voice says "What if every frame of your video was written in code?"; the screen says "Every frame. Written in code." Captions carry the full words on vertical films.
- **Hold the end.** The call to action stays readable and still for at least 1.5 s.
- Leave air, briefly. One beat (about 0.5 s) of silence or stillness before a reveal makes the reveal land; seconds of it is dead air.

## 4. Layout and type

- **Headlines are huge:** 90–170 `u`, weight 800–900, tracking −0.04 to −0.055 em, line height about 1.04.
- **Secondary text** is 36–64 `u` in the theme's `soft` colour.
- **Readable on a phone:** anything the viewer must read (UI labels, chips, numbers) is 28 `u` or more. A product screen fills at least two thirds of the frame's width, or the camera pushes in on the part the voice names; a whole dashboard at a third of the frame is unreadable.
- **Vary the layout** from scene to scene (split, full-bleed, device, close-up, type-only). The same headline over a row of cards, scene after scene, looks like slides.
- **Fonts:** use one or two at most (a display face for headlines, a text face for UI), plus mono for code.
- **One accent colour,** used for the one thing that matters in each moment: a key word, the active item, the button. If everything is accent, nothing is.
- **One focal point per moment.** Everything else is quieter (smaller, softer, blurred, or not there yet).
- **Margins:** keep at least 6% from every edge.
  - Vertical: keep key content out of the top 8% and the bottom third, where platforms draw their buttons and captions.
  - `<Area>` reserves the caption room automatically when captions are on.
- **Depth:** use three layers.
  - The backdrop: drifting light, grid, grain.
  - The subject: UI, product, type.
  - Floating details: toasts, chips, cursor.

  Shadows lift cards, and 3D tilt (`Stage`) adds depth.

## 5. Motion

**Eases** are in `engine/motion.tsx`:

- `OUT` (expo-out) for entrances: fast arrival, long settle.
- `IN` for exits.
- `GLIDE` for camera moves and the cursor.
- `DECEL` for things that arrive and lock.
- Never linear, except progress fills.

**Springs** (`spr`) are for things with weight:

| Use | damping | stiffness |
|---|---|---|
| Slams | 12–14 | 200–300 |
| UI settling | 15–18 | 120–200 |
| Glide, no bounce | 200 | — |

**Durations:**

- Entrances: 10–16 frames.
- Exits: 7–10 frames (exits are faster than entrances).
- Camera moves: the length of the scene.

**Blur with speed:**

- Entrances start blurred: `enter()` goes from 8 to 0 px, and `Headline` does it per word.
- Fast horizontal moves get `BlurX` motion blur, and `SceneShell`'s whips include it. Without blur, fast moves strobe.

**Stagger** siblings 2–4 frames apart: list items, words, cards.

**Never fully still.**

- `SceneShell` pushes the camera 4% across each scene.
- The backdrop's lights drift.
- Idle elements can float a few pixels on a slow sine wave.

**One hero move per moment**, and the rest follow or wait.

- Don't animate everything at once.
- Anticipate (a small pull back before a big push) and let things overshoot and settle.

**Continuity between scenes:**

- Pair exits and entrances: whipL out → whipL in, or zoom out → zoom in.
- Carry a shape across a cut, such as the dot that becomes the logo, or the card that becomes the next screen.
- Collapse everything into a point, then expand from it on the drop.

**Sync:**

- Hits land on beats.
- Words appear as they're spoken (`useScene(id).word(i)`, which leads the ear by one frame on purpose).
- A cursor click lands on the word that describes it.

## 6. Footage and photos

Real video makes a motion graphics film feel grounded. Handled carelessly, it makes the film look like a slideshow.

- **Prepare every clip** with `footage.mjs`:
  - it fixes the frame rate and makes seeking fast;
  - it trims to the part you need;
  - it steadies handheld shots (`--stabilize`) and cleans dark ones (`--denoise`).
- **One look per film.** Pick a look that suits the subject and use it on every clip and photo, so they belong together:
  - `warm` for food, craft, people;
  - `cool` for tech, health;
  - `punchy` for products and sport;
  - `film` for stories and brands with history;
  - `moody` behind big type.

  Pick it live with `<Footage look>`, then bake it with `--look` if you want it fixed.
- **Footage moves; type sits still on it.** Text over video needs a calm area of the shot, or a dark gradient or scrim behind the text. The `moody` look and the vignette help. Don't put busy text over busy footage.
- **Frame for the format.**
  - `focus` keeps the subject in view when a wide shot fills a vertical frame.
  - Faces sit about a third from the top.
  - For vertical, reframe the file with `--vertical --focus x,y`, or let `<Footage focus>` crop it live.
- **Cut on the word.**
  - Start each clip's scene on the word that names it.
  - Punch in (`punch={[{ at: S.word(i) }]}`, about 1.12–1.18×) on the words that matter. This is how edited talking videos keep energy.
  - Don't punch more than once every 2–3 seconds.
- **Always moving.**
  - Photos get a slow push or pan (`<Photo zoom pan>`); a dead still reads as a mistake.
  - Clips get a gentle push (the default `zoom` of 1 to 1.06).
- **Talking clips:**
  - `--cut-silence` removes the dead air;
  - `--clean-audio` evens the voice;
  - `--transcribe` plus `transcriptLines()` give word-by-word captions;
  - graphics go beside or over the speaker, placed on the words they illustrate.
- **Sound from clips** stays low under a voice-over (`volume` around 0.2) or muted. When the clip's own speech is the voice, use it at full level, with music ducked under it.

## 7. Making it specific, not generic

| Generic (avoid) | Specific (do) |
|---|---|
| A stock icon as the hero | The subject's real product, screen or photo |
| Lorem ipsum, "Your text here" | Its real words, names and prices |
| A dashboard with invented numbers | Its real numbers, or a UI with no numbers |
| Random particles and lens flares | Motion that explains something (data filling, a flow running) |
| Every element fades in the same way | Each element moves the way its kind of thing moves (cards drop, text rises, numbers count, lines draw) |
| Centred text on a gradient, scene after scene | Varied layouts: split, full-bleed, device, grid, type-only |
| Emoji as graphics | Drawn marks, real logos (Simple Icons, CC0, in `kit/brand-paths.ts`) |

## 8. Sound

- **Every hit has a sound:** an element landing, a word slamming, a click, a toast, a cut. Silence where something moves feels broken.
- **Timing:**
  - Transients (pop, tick, click, impact) sit on the hit frame.
  - Whooshes and risers start early by their rise, about 6–10 frames for a whoosh and up to 2 s for a riser into a drop.
- **The mix:**
  - The voice comes first.
  - Music plays under the whole film and `duck()` brings it down while a line plays. A voiced film without music goes silent in every pause, which sounds like a dropout. Use the user's track, a free library track (see Free music below), or make a bed: `node scripts/bed.mjs <film> --mood bright` (`calm` for explainers and stories, `drive` for ads; free, ours, on the beat).
  - Music is never louder than the voice. In finish.mjs, "between lines" should be at least about 6 dB under "while the voice speaks"; closer than that and the music fights the voice in every pause.
  - Sound effects go through one bus (`sfxGain`) and drop a further 9 dB under words.
  - One silent beat before the drop makes the drop hit.
- **Free music:**
  - [Mixkit](https://mixkit.co/free-stock-music/) tracks are free for commercial and personal videos with no credit needed. Its licence doesn't allow sharing the files on their own, so a public repo git-ignores them and says where each came from.
  - Browse by mood with the tag pages (`mixkit.co/free-stock-music/tag/<tag>/`, such as `corporate`, `upbeat`, `tech`, `inspiring`). Each track has an id, and its file is `https://assets.mixkit.co/music/<id>/<id>.mp3`.
  - Pick by tone: steady and warm for a product story, a bright house or tech groove for a fast app, something calm and confident for trust. Avoid tracks with vocals; they fight the voice-over.
  - Fit it to the film with `analyze-music.mjs` and `MUSIC_EDIT`: keep the intro under the hook, cut whole bars so the drop lands on the reveal (the product's name), and end on a held chord with the last frame.
- **Choosing the voice:**
  - Kokoro (free) is good for drafts and for most social videos. Its best voices are `af_heart`, `af_bella` and `bf_emma`; the male voices are weaker.
  - ElevenLabs (paid) sounds the most human. Use it for launches and anything with emotion.
  - The user's own voice is the most authentic for a personal brand.
  - A brisk read (Kokoro `speed` 1.05–1.1, ElevenLabs `speed` 1.02–1.05) suits motion graphics.
  - Check names by ear: transcribe the lines with names or unusual words (`transcribe.mjs`) and compare with the script. If a name comes out wrong, write it the way it sounds ("Auto Mail" for AutoMail); the screen still shows the real spelling.
- **Loudness:** finish.mjs levels to −14 LUFS, the streaming standard. If it flags a line where something is "over" the voice (more than 4 dB), lower that effect. Get the levels right in the code before the render; one render is the plan.
- **The sound effects in `public/sfx/`:**

  | For | Sounds |
  |---|---|
  | Impacts and reveals | `impact`, `subdrop`, `swell`, `riser`, `shimmer` |
  | Movement | `whoosh`, `whip`, `swoosh` |
  | UI | `pop`, `tick`, `mouse-click`, `switch`, `k-click_*`, `k-select_003`, `k-toggle_002`, `k-confirmation_*` |
  | Arrivals | `k-drop_*`, `k-maximize_*`, `k-minimize_004`, `k-pluck_001`, `k-bong_001` |
  | Typing | `key-1`…`key-6` |
  | Other | `glitch`, `k-glitch_001`, `page-turn`, `shutter-modern`, `chime`, `k-scroll_003`, `k-tick_002` |

## 9. Recipes

| Moment | How (kit and engine) |
|---|---|
| Kinetic hook | `Slam` per phrase on its spoken word, a whoosh and a drop sound, the backdrop's glow peaking. Behind it, something about the subject moving slowly (the showcase uses its own code scrolling in 3D). |
| UI demo | `BrowserWindow` or `PhoneFrame` around the subject's rebuilt UI. `cursorAt()` waypoints with a `click` on the key word, then a `ClickRing`, the UI reacting a few frames later, and a `Toast` confirming. |
| Number reveal | `Counter` on the word, a soft land pop (built in), a tick sound per digit group or one confirmation on landing |
| Feed or wall filling | Real posts or photos in a grid, one landing per beat with a spring and a tick. Pull the camera back to reveal the whole wall. |
| Logo reveal | `LogoReveal` on the drop or the name word, with `Flash`, `impact` and `shimmer`. The mark can draw itself (`evolvePath` from `@remotion/paths`). |
| Data claim | `Bars` or `LineChart` with real data, the highlighted bar in the accent, the label rising after |
| Posted everywhere | `BrandTile`s fanning out with springs, one per beat, `k-drop` sounds |
| Formats or variants | The same thumbnail in several frames, each arriving as the voice names it |
| Before and after | Split frame with a wipe (`clipPath: inset(...)`) driven by `prog()`, a `whip` on the wipe |
| Talking clip with graphics | The prepared clip in `<Footage>` on one half (vertical: top or bottom), graphics for each point on the other half, each arriving on its word from `transcriptLines()`. Punch in on key words, captions on, music ducked under the speech. |
| Photo montage | One `<Photo>` per beat, the same look, alternating pan directions, a `k-drop` or `tick` on each cut. The last one holds for the line that sums it up. |
| Type over footage | `<Footage look="moody">` filling the frame, a dark gradient on the type side, `Slam` or `Headline` on the word. Keep the footage slow so the type reads. |
| Screen recording | A clip prepared with `--from --to` (and `--speed` to skip the waiting) inside a `BrowserWindow` or `PhoneFrame`, with the kit `Cursor` and a `Toast` added on top for the clicks that matter |

For the most polished examples, read `src/projects/prodo/v2/scenes/Intro.tsx` (a feed filling, a camera pull to six phones, everything collapsing into the logo's dot on the drop) and `src/projects/prodo/scenes/Facts.tsx`.

## 10. The stills checklist

For each sheet (`node scripts/stills.mjs <film> --every 1.5`, plus frames at key words):

- [ ] Can you read every piece of text in one glance? Is it big enough at phone size?
- [ ] Is there one clear focal point per frame?
- [ ] Is anything cut off, touching an edge, or overlapping something by accident?
- [ ] Is the accent used for one thing per moment?
- [ ] Does it look like *this* subject?
- [ ] Is the first frame a good thumbnail? Does the last hold the call to action?
- [ ] Does any scene sit still for 3 s or more, or open on an empty backdrop? Does the script fill the film, with no long gaps in the voice?
- [ ] Mid-transition frames should look intentional (blur, smear), not broken.
- [ ] Have you checked every registered format (`--id <Name>-Vertical`, `-Square`)? Vertical: is the bottom third clear for captions?
- [ ] At key words, is the move on the word? Check the word's frame and +6.

## 11. Common mistakes

- Hard-coding frame numbers for moments that belong to a word: they drift when the voice is re-recorded.
- Laying scenes out in fixed pixels: they break in other formats. Use `u`, flex and `Area`.
- Showing the voice line as on-screen text word for word.
- Too much on screen at once, all arriving together.
- Slow, linear fades: everything feels heavy. Use `OUT` and springs.
- No sound on visual hits, or effects so loud they cover words.
- No music, so every pause in the voice is silence.
- A script too short for the length, stretched with `min` or `seconds` until each scene holds for seconds with nothing new.
- A whole product screen shrunk into the middle of the frame, too small to read.
- Saying it's done without looking at the stills.
