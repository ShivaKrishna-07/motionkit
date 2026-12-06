# Prodo films

Three launch films and a social card for Prodo, all made in code. These are the most polished films in this repo: read their scenes for technique.

**Their media isn't in git.** `public/prodo/` holds client photos, ads and videos (Royal Gypsy, Comet, Stone wood Elements, Asymmetri and Repeatless), plus the voice and the music. Those businesses haven't agreed to public use, so the folder is ignored. Without it the films still type-check, but they render with missing images.

| Composition | Film | Source |
|---|---|---|
| `ProdoLaunch` | Version 1: 68 s, dark, follows one business from its website to published posts | `settings.js`, `script.js`, `timeline.js`, `Film.tsx`, `scenes/` |
| `ProdoLaunchV2` | **The approved film (v3):** light, 74 s, full autopilot first, opening on a phone feed filling with real posts | `v2/` |
| `ProdoDemo` | A demo: a grey world of problems, colour floods in on the drop, Comet as the proof. Rejected by the owner; kept for its technique | `demo/` |
| `ProdoOgCard` | The 1200×630 link preview image (a still) | `og/` |

Shared by all three: `ui/` (the app's components rebuilt, the backdrops, the platform logos) and `theme.ts` (the app's tokens and Plus Jakarta Sans). `asset.ts` points into `public/prodo/`.

## Version 1

The film follows one real business, Royal Gypsy, from its website to published posts. Then it shows real ads Prodo made for five brands. Every number and claim on screen comes from Prodo's own data:

- Royal Gypsy's tone, personas, pillars, products, prices and hooks;
- the ten agents;
- the facts-only rule.

The only exception is the Performance screen, which shows sample results.

| Scene | Voice line |
|---|---|
| Hook, Chaos, What | "Every business needs fresh content. Every. Single. Week." The pain in kinetic type, collapsing into the logo's coral dot |
| Meet | The drop: the logo builds, "Meet Prodo." |
| Website → Research → Bible | Onboarding: the real website step, the four research agents, Royal Gypsy's Brand Bible approved |
| Agents → Create | Ten agents; the This week board fills with Royal Gypsy's real ads, videos and hooks |
| Facts | The Wings of Avalon ad traced back to its facts; an invented claim is blocked |
| Real | A wall of real ads and three phones playing real Prodo videos |
| Publish → Learn → Close | Approve, posted everywhere, the learning loop, the logo and the call to action |

**How it's built:**

- **The clock** (`timeline.js`):
  - The music sets the beat: 124.72 BPM, measured by `analyze-music.mjs`. Every cut after the drop lands on a beat.
  - The voice sets what has to fit in each scene.
  - Scenes time their animations to the narrator's words, so re-recording keeps everything in sync.
- **The music** was composed by ElevenLabs Music from `music-plan.js`, then cut to the film by `edit-music.mjs`:
  - a hard cut to the drop under the logo's impact;
  - two bars repeated so the final hit lands on the closing card.

## Version 2 (rendered as v3)

Version 2 is light throughout and shorter, and it puts full autopilot first. The v3 cut, now the only one in the code, adds an 11-second opening: a phone feed filling with real posts, "7 posts. 6 platforms. Zero clicks.", and six phones posting. It also rebalances the sound, with effects and music quieter under the voice. The story:

1. Enter your website.
2. Prodo learns your products, photos and videos, and competitors.
3. Pick the kinds of posts you love.
4. Ten AI agents take over and post every week to six platforms.
5. Real products and prices.
6. It learns what worked.
7. It never goes over your budget.

It reuses version 1's music. `v2/timeline.js` times every scene from its voice in whole beats and pads the last one to a whole bar. The music edit repeats bars of the build so the final hit lands on the close.

## Commands

```bash
node scripts/stills.mjs prodo 50 442 …        # Version 1 stills (prodo/v2 and prodo/demo for the others)
node scripts/render.mjs prodo/v2              # Render and finish into renders/Prodo-Launch-Video-v3.mp4
node scripts/stills.mjs prodo --id ProdoOgCard 0   # The social card as a PNG

# Paid (ElevenLabs): ask first
node scripts/voice.mjs prodo/v2 [lineId…]     # Prints the cost; add --yes to record
node scripts/music.mjs prodo                  # Prints the plan; add --yes to compose
node scripts/edit-music.mjs prodo/v2          # Cut the music to the film (free)
```
