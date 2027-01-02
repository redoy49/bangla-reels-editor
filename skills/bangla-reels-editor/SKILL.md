---
name: bangla-reels-editor
description: Turns any talking video into a finished reel in one of six professional styles - kinetic (big gradient words, 3D props), neon (dark violet, glass and glowing blue type), glow (lit yellow vlog captions, whip cuts), canvas (flat red or white motion-graphics world, list bars), studio (orange italic type, white studio numbers), aqua (cool teal, bold white captions, airy white scenes). Picks style, colours, words, scenes, animations, transitions, sound effects and music itself, all timed to the voice. Use it whenever a user gives a video and wants it edited, captioned, made viral, or turned into a reel, Short, TikTok or ad, asks for motion graphics or one of these styles, or says "edit this", "same style", "eta edit kore dao" - in Bangla, English, Hindi or any language, even with no instructions at all.
---

# Bangla Reels Editor

Give it a talking video and it returns a finished vertical reel. Each look (type, motion, sound) is fixed and measured; the choices (style, colour, words, scenes, animations) are made fresh for each video. Scripts produce a strong first cut. You are the editor who makes it great.

`SKILL` below is this folder. Work in your own directory and never write inside `SKILL`.

## Pick the style

| style | look | best for |
|---|---|---|
| `kinetic` | big gradient words, 3D props, maps | offers, education, ads |
| `neon` | dark violet room, glowing cyan type, glass, orbiting lights | creators, tech, business |
| `glow` | natural footage, lit yellow boxes, whip cuts | places, food, products, vlogs |
| `canvas` | flat red or white world, purple list bars, live waveform | tips, tools, features |
| `studio` | orange italic type, white studio with big numbers | advice, numbered lessons |
| `aqua` | cool teal room, bold white captions, airy white scenes, garden and window sets | courses, schools, services |

Use what the user names or shows. Otherwise pass `--style auto`, which decides from the footage and topic, and tell the user they can ask for another. For any style except `kinetic`, read `references/styles.md` before editing the plan.

## Workflow

**1. Setup**, once per machine: `bash SKILL/scripts/setup.sh` (on Windows use Git Bash, and `python` where `python3` is not found)

**2. First cut**
```
python3 SKILL/scripts/reel.py video.mp4 --lang bn --style auto --out job
```
This transcribes, studies the footage, picks the colour, directs the edit, reviews it and makes a contact sheet. Pass whatever the user gave you: `--logo logo.png` (brand colour wins over everything), `--photos folder`, `--topic "..."`, `--script script.txt` (exact words), `--srt captions.srt` (skips speech recognition), `--tighten` (cuts dead air), `--size 1920x1080`, `--home Bangladesh` (where map routes start).

`--lang` is the language actually spoken. Bangla full of English words is still `bn`. `auto` guesses, and mixed speech can fool it, so if the transcript reads like nonsense, run again with the right code.

**3. Fix the words first.** Read `job/words.txt` against the meaning (and quickly check unclear names, prices, or numbers against the audio). Recognition can still get a few words wrong, and a misspelled headline is the worst mistake a reel can have. Put corrections in `job/fix.txt`, one `wrong=right` per line, then
```
python3 SKILL/scripts/direct.py job/analysis.json --out job/plan.json --style neon --fix job/fix.txt
```
Ask the user only when a name, price or number is truly unclear.

**4. Direct.** Look at `job/sheet.jpg`, read the scene list, then edit `job/plan.json`. This is where the quality comes from. For each scene ask: is this the word they must remember? Does the picture mean the same thing as the sentence? Is there a better idea? Read `references/director.md` before your first edit and `references/plan-format.md` for every option.

**5. Storyboard-first approval (REQUIRED before final render).**
Run review until there are no `FIX` lines and the score is 90 or more:
```
python3 SKILL/scripts/review.py job/plan.json --analysis job/analysis.json
python3 SKILL/scripts/render.py job/plan.json job/sheet.jpg --stills 0.8,2.6,5.1 --safezone
```
The score measures pace and timing, not taste. Do **not** pass `--render` or export `final.mp4` yet. Present to the user:
- Corrected transcript summary (flag any unclear Bangla words/prices/names).
- A **Scene-by-Scene Storyboard table** (time window, scene type, caption/hero word, visual/glass/chart/icon choice, transition).
- The generated preview contact sheet (`job/sheet.jpg`) and keyframe still PNGs with clickable `file:///` links so the user can inspect and comment on any frame before rendering.

Wait for the user's approval (or apply requested one-line tweaks to `plan.json` and re-generate only the changed stills).

**6. Render**, only after storyboard approval, then check a few frames of the finished file and that it has sound:
```
python3 SKILL/scripts/render.py job/plan.json job/final.mp4 --denoise light
```
Default output is **1080×1920 at 30 fps** (override `"fps"` or `"size"` in `plan.json` if needed). Use `--denoise light|full|off` to tune voice noise reduction (`light` is default; use `off` for already clean studio mics). Vendor libraries (charts, icons, maps, motion, Three.js) load lazily based on what the plan uses; add `"libs": ["gsap"]` in `plan.json` if a custom scene needs extra ones. About 5 minutes per minute of video on two cores. If commands time out, run it in the background, or render `--range 0-15`, `15-30` and so on.

For a version inside a presentation frame with a live editing timeline, see "The frame" in `references/styles.md`.

Tell the user the colour you chose and why, what you corrected, and anything you had to guess.

## Rules that make it look right

1. **Storyboard before rendering.** Always stop at `words.txt`, a Scene-by-Scene storyboard table, and `sheet.jpg` / keyframe stills first. Render `final.mp4` only after the user approves.
2. **The voice drives everything.** Hero words appear when they are spoken, up to 0.1 s early, never late.
3. **1-3 big words per caption**: the ones to remember. Little words go small in `lead` and `tail`. In `kinetic` never caption everything; the other styles do show nearly every word.
4. **One main style per reel.** Never mix all styles, charts, or animation engines in a single video (`kinetic` + optional `cinema` gold shimmer `"shimmer": true` works cleanly).
5. **Visual change every 3-5 seconds (no caption-only half).** Alternate speaker, zoom, props, charts, or glass cards; leave one or two brief beats without text so the face can breathe.
6. **One idea on screen at a time.** Never place a giant card/icon competing directly next to a giant headline.
7. **Never cover the speaker's face.** Keep `orb`/white-flash transitions disabled (`leak`, `zoom`, `slide`, `cut` are the safe defaults).
8. **Bangla typography & digits.** Default Bangla font is **`Anek Bangla`** (`anek`, Hero `800` Bold / Lead `520` Medium — rounded geometric display built for vertical reels); alternatives: `noto-sans` (`850` ExtraBold), `noto-serif` (`800` editorial), `solaimanlipi` (`400/700`), `tiro-bangla` (`400` Regular only). Never split Bengali conjuncts with `letters` animation (`rise`/`wipe` only). Use `--digits auto|bn|en` (`bn` for stories, `en` for tech/stats).
9. **Sound is automatic.** Every word, object and transition gets the best match from 61 bundled sounds, chosen for the style. A few emphasised words get their own (money, photo, comment, wrong). If the user has a folder of their own sound effects, run `python3 SKILL/scripts/sounds.py add FOLDER` once: those are used first and the library fills the gaps. `sounds.py list STYLE` shows the choices; change them with `sounds` in the plan.
10. **Easy one-line revisions.** Accept plain requests (e.g. "add a growth chart at 20s", "add gold shimmer to hero words") and adjust only that spot without rebuilding the whole look.
11. **Light-mode polish & consistency.** Keep `lead`/`tail` text in theme ink (`var(--ink)`, e.g. `#144998` on blue — automatically adapts to any theme, never flat black `#0b1509`) and keep all light-mode `hero` words on the same theme 3-stop Glass-Highlight gradient (reserve Rose/Red strictly for emotional alerts like `"tone": "alert"`). Default single-icon, metric, `fork`, and `glasschart` scenes to **`"cardless": true`** (airy floating layout directly over `bg:sky-white` + subtle `.grid-soft`; opt into a boxed card with `"cardless": false`). Use natural story badges (never chart library names like `"Frappe"`). Avoid black device bezels—use frosted `.glass-bezel` frames instead.

## Adaptive Video Playbook (pick per raw video)

Every raw video is different. Match the style and optional toolbox to what the speaker is actually doing:

| Raw video type | Recommended combo |
| --- | --- |
| **Story / Motivation / Podcast** | `kinetic` or optional `cinema` gold shimmer (`"shimmer": true`), light zoom, minimal cards |
| **Product / E-commerce / Ad** | `cutout.py --model birefnet` product cutout + **Liquid Glass** card + `Feather` icons + CTA |
| **Business / Finance / Marketing** | Clean chart (`chartjs`, `highcharts`, or `lightweight`) + count-up numbers (`--digits en` or `bn`) |
| **Tutorial / Tips / Course (3-5 points)** | **Solid Glass** list/step cards + `studio`/`canvas`/`aqua` + `GSAP` or `Motion` entrance |
| **Vlog / Food / Travel / Event** | `glow` style, natural colour, minimal text, map route (`d3-geo`) when places are mentioned |
| **Faceless (script only, no camera)** | `tts.py` (`edge-tts` free, or `eleven_v4` / `gemini-3.8-flash-tts`) + full-screen scenes + `Three.js` / `shader.js` |

## Modern Toolbox (built-in, use only when helpful)

- **Speech-to-Text (`analyze.py`):** `--stt elevenlabs` (default, `scribe_v3` — auto-falls back to `gemini-transcribe-1` if key is missing or the request fails), `--stt google` (`gemini-transcribe-1`), or `--srt captions.srt`.
- **Text-to-Speech (`tts.py`):** `--provider edge` (default free `bn-BD-PradeepNeural` / `bn-BD-NabanitaNeural` + `--srt`), `--provider elevenlabs` (`eleven_v4`), `--provider google` (`gemini-3.8-flash-tts`).
- **Specular Glass Card System (`engine/glass.css`, `TW_PALETTES`, DEFAULT):** Light cards default to **Specular Glass** with **27 named palettes**: our 5 custom (`peach`, `lav`, `amber`, `mint`, `white`) + **all 22 official Tailwind CSS color families** (`slate`, `gray`, `zinc`, `neutral`, `stone`, `red`, `orange`, `amber`, `yellow`, `lime`, `green`, `emerald`, `teal`, `cyan`, `sky`, `blue`, `indigo`, `violet`, `purple`, `fuchsia`, `pink`, `rose`). Fallbacks: `"cardStyle": "shadow-xs"` and `"cardStyle": "frosted"`. Dark variants apply only when `"theme": "dark"` is explicitly set.
- **Default Background (`assets/backgrounds/sky-white.jpg`), `.grid-soft` & Gradient Fallbacks:** Light `kinetic` graphic/cardless scenes default to `"bgImage": "bg:sky-white"` with a whisper-soft rotated hairline square grid (`.grid-soft`: `1px`, `-11°`, `5.8%` opacity, radial edge fade; disable via `"bgGrid": false`). When no `bgImage` is given, `mint()` accepts any of the 27 named `"bgTone"` values OR generates **unlimited soft pastel → `#FFFFFF` diagonal gradients**.
- **22-Tailwind 3-Stop Glass-Highlight Text & Bangla Spacing (`engine/captions.js`, `engine/style.css`):** Light `lead`/`tail` text uses theme `var(--ink, #144998)` (optional `leadColor`/`tailColor` override); hero words use 3-stop gradients across all 22 Tailwind CSS families (`"grad": "<family>"`, dark `#FFFFFF → TW-200 → TW-400`, light `TW-300 → TW-500 → TW-700`). Bangla captions automatically apply positive `lead ↔ hero` (`16px`) and `hero ↔ tail` (`10px`) gaps with `lineHeight: 1.18` so conjuncts/matras never collide.
- **Reusable Liquid Glass & Showcase Scenes (`engine/scenes.js`):**
  - `brollsplit` — 2-pane real video/photo vertical split with frosted `.pill.glass` labels & scrim
  - `fork` — 2-path SVG timeline (`2026 → 2031`), supports `"cardless": true`
  - `notionpad` — compact frosted Liquid Glass iPad Pro (`590px` tall) with live-typed rows & `logo:notion`
  - `wallet` — true `1:1.98` Liquid Glass iPhone (`650×1290`), avatar, geometric USD card, rounded-full tx rows & Feather SVG icons
  - `coursecard` — 3 stacked floating frosted module cards (`logo:*` or Feather icons + `FREE` pill)
  - `phone` — 3D scrolling feed; pass `"glassFrame": true` for frosted silver-crystal bezel (no black frame)
- **Icons (`engine/icons.js`) & Brand Logos (`assets/logos/`):** **Feather Icons** by default (`feather`), **Lucide Icons** (`lucide`) fallback, plus 61 full-color official brand SVG marks via `"logo:chatgpt"`, `"logo:notion"`, `"logo:shopify"`, `"logo:stripe"`, etc. (248 KB total, MIT).
- **Smooth Motion & Optional `textmask` (`engine/core.js`, `engine/scenes.js`):** 12 measured easing curves (`softLand`, `snapSettle`, `popOver`, `crashIn`, `accelExit`, `crashOut`, `softInOut`, ...) + `logScale` zooms (`landing = ease-out`, `leaving = ease-in`) + zero-freeze micro-motion on `plain`/`props`/`glasschart` scenes. Optional `"type": "textmask"` plays video/photo inside big display type when explicitly requested (not default).
- **Audio Restraint & Post-render QA (`scripts/render.py`, `scripts/look.py`):** Routine caption `tap` SFX stay quiet (`0.42–0.55`) while `slam`/strong hits trigger an automatic `0.24s` pre-hit `-8 dB` music dip (plus optional `"dips": [sec, ...]` in `plan.json`). Run `python3 SKILL/scripts/look.py job/final.mp4 --plan job/plan.json` after rendering to verify duration, frozen stretches, end-hold, `-14 LUFS` loudness, and true peak.
- **Charts (`engine/charts.js`):** `chartjs` (default), `echarts`, `highcharts`, `lightweight` (TradingView), `d3`, `g2`, `frappe` via `renderChart(el, { lib, type, labels, values, color })`.
- **Motion, 3D & Shaders (`engine/vendor/motion/`, `engine/shader.js`):** `GSAP`, `Anime.js`, `Motion`, `Animate.css`, `Three.js`, and deterministic WebGL `createShaderBg(canvas, opts)`.
- **Shot Recipes (`references/shot-recipes/INDEX.md`):** 124 categorized shot and motion recipe cards across 10 folders (`opening`, `typography`, `ui-entrance`, `camera`, `data`, `interaction`, `transition`, `rhythm`, `effects`, `outro`).
- **Object Cutout (`scripts/cutout.py`):** `--model birefnet` (default, sharp hair/glass edges) or `--model isnet` (lighter CPU fallback).
- **Auto Cardless Glass Chart Scene (`glasschart`):** Automatically triggers in `direct.py` with `"cardless": True` (airy floating chart/metric/icon directly over `bg:sky-white` + `.grid-soft`; set `"cardless": false` for a boxed Specular Glass card). Supports `"compare": [bad, good]` pill rows and renders wide `iconImage` cutouts at full aspect (`height: auto`). Chart libs: `chartjs` (default), `echarts`, `highcharts`, `lightweight`, `d3`, `g2`, `frappe` (uses crisp straight segments `spline: 0`).
- **Faceless Mode (`scripts/reel.py`):** Run with `--script script.txt --tts edge` or `--voiceover voice.wav --srt voice.srt` (no raw video required).

## Colour

`neon`, `glow`, `canvas`, `studio` and `aqua` keep their signature colour unless you pass `--accent auto`, a name or a hex. What follows applies to `kinetic`, and to the others with `--accent auto`.

`reel.py` separates the speaker from the background, reads the hues in both, and scores ten accents on contrast with the shot, distance from the speaker's clothes, and fit with the topic. The full theme is built from the winner, including props, maps and transitions. The choice and reasons are printed and saved in the plan.

To judge by eye: `python3 SKILL/scripts/palette.py video.mp4 --analysis job/analysis.json --preview colours.jpg` shows the top three on real frames. Change `theme.accent` to any name (red orange gold lime green teal cyan blue violet magenta pink) or a hex value. `"mode": "dark"` gives dark graphic scenes; it is chosen automatically for very dark footage.

If the user asks for the original look, use `"accent": "green"`.

## Pictures

Works with none. Ask for photos only when the video is about something specific the user must supply. The legacy 38 3D props have been removed; use **Feather/Lucide icons**, the **61 official brand SVG logos** (`logo:chatgpt`, `logo:notion`, `logo:shopify`, etc.), or your own cutout images.

`python3 SKILL/scripts/cutout.py photo.jpg item.png` turns a product photo into a prop. If an image generation tool is connected, use it for realistic b-roll. Never present an invented picture as the user's real product, customer or place.

## If something fails

- *Could not download*: the machine blocks GitHub. Without the speech model, use `--srt` or word times from the user. Without the cut-out model the edit still works, with headlines in front of the speaker.
- *No room above the head*: give that clip `"fit": 0.82` and `"headTop"` from the analysis (landscape footage), or put the caption at `"y": 0.75`.
- *Source damage* (fades, flicker) is listed in `analysis.json` under `damage`; the director already hides it.
- *No speech at all*: write the plan by hand, timed to the action in the footage.
