<p align="center">
  <img src="docs/banner.jpg" alt="Frames from kinetic typography reels edited from talking videos" width="100%">
</p>

<h1 align="center">Bangla Reels Editor</h1>

<p align="center">
  Turn talking clips or Bangla scripts into 9:16 Reels, Shorts, and TikToks locally.<br>
  Works with Claude Code, Codex, Gemini CLI, and Cursor.
</p>

<p align="center">
  <img alt="Python 3.9+" src="https://img.shields.io/badge/python-3.9%2B-blue">
  <img alt="Bangla + English" src="https://img.shields.io/badge/language-Bangla%20%2B%20English-1f6feb">
</p>

I built this because editing Bangla talking reels by hand eats too much time. Python, Playwright (Chromium), FFmpeg, and OpenCV handle the video locally. Speech recognition uses ElevenLabs `scribe_v3` and falls back to Google `gemini-transcribe-1` if the ElevenLabs key is missing or fails. On mixed Bangla and English clips we tested, both cost around $0.20 per audio hour, and Scribe v3 kept English words like `Dropshipping`, `Next.js`, and `GitHub` spelled right instead of transliterating them.

If you have no camera recording, pass a script and `edge-tts` generates free Bangla narration (`eleven_v4` and `gemini-3.8-flash-tts` are also wired up).

## Master prompt

Paste this into a new chat to edit a clip:

```text
Use skills/bangla-reels-editor/SKILL.md to edit input/video.mp4 into a 9:16 30fps Bangla reel.
Transcribe with ElevenLabs Scribe v3 (fallback to Gemini Transcribe 1), and show me words.txt, a storyboard table, and preview stills before rendering final.mp4.
Follow the skill defaults (Anek Bangla 800/520, cardless floating graphics over sky-white.jpg + .grid-soft, theme ink instead of black small text, consistent hero gradients, and frosted glass device frames).
```

## Samples

Seven example clips cover the six base styles. `neon` and `canvas` share the same source clip, and so do `glow` and `studio`.

<table>
  <tr>
    <td width="25%" align="center"><b><code>kinetic</code> · English, 26 s</b><br><img src="docs/samples/cooler-preview.gif" alt="English kinetic typography reel sample" width="100%"></td>
    <td width="25%" align="center"><b><code>neon</code> · 41 s</b><br><img src="docs/samples/neon-preview.gif" alt="Neon style reel sample" width="100%"></td>
    <td width="25%" align="center"><b><code>glow</code> · 23 s</b><br><img src="docs/samples/glow-preview.gif" alt="Glow style reel sample" width="100%"></td>
    <td width="25%" align="center"><b><code>aqua</code> · 51 s</b><br><img src="docs/samples/aqua-preview.gif" alt="Aqua style reel sample" width="100%"></td>
  </tr>
  <tr>
    <td width="25%" align="center"><b><code>kinetic</code> · Bangla, 49 s</b><br><img src="docs/samples/preview.gif" alt="Bangla kinetic typography reel sample" width="100%"></td>
    <td width="25%" align="center"><b><code>canvas</code> · 41 s</b><br><img src="docs/samples/canvas-preview.gif" alt="Canvas style reel sample" width="100%"></td>
    <td width="25%" align="center"><b><code>studio</code> · 23 s</b><br><img src="docs/samples/studio-preview.gif" alt="Studio style reel sample" width="100%"></td>
    <td width="25%" align="center"><b><code>kinetic</code> · Liquid Glass (Bn)</b><br><img src="docs/samples/bangla-liquid-glass-preview.gif" alt="Bangla Light Liquid Glass reel sample" width="100%"><br><a href="docs/samples/bangla-liquid-glass-reel.mp4">Watch full preview (MP4)</a></td>
  </tr>
</table>

<details>
<summary><b>Still frames from the Bangla Liquid Glass and <code>kinetic</code> reels</b></summary>

| Hook behind speaker (`Clean Pop`) | Cutout on sky-white | Light Liquid Glass card |
| :---: | :---: | :---: |
| <img src="docs/samples/bangla-liquid-glass-1.jpg" alt="Bangla hook behind speaker with Clean Pop grade" width="230"> | <img src="docs/samples/bangla-liquid-glass-2.jpg" alt="White BMW i8 cutout on sky-white gradient" width="230"> | <img src="docs/samples/bangla-liquid-glass-3.jpg" alt="Light Liquid Glass card on sky-white background" width="230"> |

| Text behind the speaker | Custom artwork | Counting numbers |
| :---: | :---: | :---: |
| <img src="docs/samples/cooler-frame-1.jpg" alt="Headline behind speaker" width="230"> | <img src="docs/samples/cooler-frame-2.jpg" alt="Open cooler artwork" width="230"> | <img src="docs/samples/cooler-frame-3.jpg" alt="31 features counter" width="230"> |

| Text behind the speaker | 3D objects | Turning to dust |
| :---: | :---: | :---: |
| <img src="docs/samples/frame-1.jpg" alt="Bangla caption behind speaker" width="230"> | <img src="docs/samples/frame-2.jpg" alt="3D object with caption" width="230"> | <img src="docs/samples/frame-3.jpg" alt="Briefcase dissolving" width="230"> |

</details>

## Setup

Requires Python 3.9+, [FFmpeg](https://ffmpeg.org/download.html), ~1 GB free disk space, and internet on the first run. On Windows, run `setup.sh` in [Git Bash](https://git-scm.com/downloads/win) and use `python` instead of `python3` in PowerShell.

```bash
cd skills/bangla-reels-editor
bash scripts/setup.sh
```

Set `ELEVENLABS_API_KEY`, `GEMINI_API_KEY`, or both (optional `ELEVENLABS_VOICE_ID` for TTS). `edge-tts` needs no key, and `--srt captions.srt` skips STT completely.

```bash
# Bash
export ELEVENLABS_API_KEY="your_key"
export GEMINI_API_KEY="your_key"
```

```powershell
# PowerShell
$env:ELEVENLABS_API_KEY="your_key"
$env:GEMINI_API_KEY="your_key"
```

## Usage

**Talking video** (omit `--render` first to check `words.txt`, `plan.json`, and `sheet.jpg`):

```bash
python3 scripts/reel.py video.mp4 --lang bn --style auto --out job
python3 scripts/render.py job/plan.json job/final.mp4 --denoise light
```

**Faceless (script or voiceover only):**

```bash
python3 scripts/reel.py --script script.txt --tts edge --style kinetic --render --out job
python3 scripts/reel.py --voiceover voice.wav --srt voice.srt --render --out job
```

**Standalone helpers:**

```bash
python3 scripts/tts.py --file script.txt -o voice.wav --srt voice.srt
python3 scripts/sounds.py add path/to/sfx-folder
python3 scripts/cutout.py product.jpg product.png --model birefnet
python3 scripts/look.py job/final.mp4 --plan job/plan.json
```

`sounds.py add` puts your own sound effects first and fills gaps from the bundled pack. `cutout.py` uses `birefnet` for hair/glass edges (`--model isnet` is lighter on CPU). `look.py` checks duration, freezes, end-hold, `-14 LUFS` loudness, and true peak.

| Flag | Default / options |
| --- | --- |
| `--lang` | `bn` (or `auto`, `en`, etc.) |
| `--stt` | `elevenlabs` (`scribe_v3`, auto-fallback to `gemini-transcribe-1`) or `google` |
| `--tts` | `edge` (free), `elevenlabs` (`eleven_v4`), or `google` (`gemini-3.8-flash-tts`) |
| `--style` | `auto`, `kinetic`, `neon`, `glow`, `canvas`, `studio`, `aqua` |
| `--digits` | `auto` (Bangla for `bn`), `bn`, or `en` |
| `--logo` / `--script` / `--srt` | Brand colors / exact transcript / skip STT |
| `--tighten` / `--size` | Cut dead air / override `1080x1920` |
| `--denoise` (`render.py`) | `light` (default), `full`, or `off` |

## Defaults, fonts, and styles

- **Font:** `"anek"` (`Anek Bangla`, `800` Bold hero / `520` Medium lead and tail). Other presets: `"noto-sans"` (`850` corporate), `"noto-serif"`, `"solaimanlipi"` (`400`/`700`), and `"tiro-bangla"` (`400`).
- **Colors and spacing:** Small light-mode text uses `var(--ink)` (never flat `#0b1509` black). Hero words stay on one consistent 3-stop Glass-Highlight gradient from the active theme (`TW_TEXT` covers all 22 Tailwind CSS families via `"grad"`), keeping Rose/Red for alerts. Bangla captions add positive vertical gaps (`16px` / `10px`, `lineHeight: 1.18`) so matras do not collide.
- **Background and grade:** Light `kinetic` scenes default to `assets/backgrounds/sky-white.jpg` (`"bgImage": "bg:sky-white"`) with a subtle rotated `1px` grid (`.grid-soft`, `-11°`, `5.8%` opacity using `var(--shadow)`; disable with `"bgGrid": false`). Without `bgImage`, `mint()` accepts 27 `"bgTone"` names or generates soft pastel-to-white diagonal gradients. Footage defaults to `"grade": "clean"` (`Clean Pop Balanced`); also accepts `neutral`, `warm`, `cinema`, `classic`, or a `.cube`/`.3dl` LUT.
- **Cardless by default:** Single-icon, metric, `fork`, and `glasschart` scenes render with `"cardless": true` in `direct.py` and float directly over the canvas. Set `"cardless": false` for a boxed Specular Glass card (`shadow-xs` and `frosted` fallbacks live in `engine/glass.css`; dark glass activates only with `"theme": "dark"`).
- **Caption modes:** Default `kinetic` gradient, optional `cinema` gold shimmer (`"shimmer": true`), and optional hand-drawn SVG `"underline": true`.

| Style | Look | Good for |
| --- | --- | --- |
| `kinetic` | Gradient headlines, glass/cardless visuals, maps, brand logos | Offers, stories, ads |
| `neon` | Dark violet room, glowing blue type, glass panels | Tech, AI, business |
| `glow` | Natural footage, lit yellow words, whip cuts | Vlogs, food, travel, products |
| `canvas` | Flat red or white world with list bars | Tips, tools, step lists |
| `studio` | Orange italic type on dim footage, white number scenes | Advice, numbered lessons |
| `aqua` | Cool teal room, white captions, light white scenes | Courses, schools, services |

## Reusable scenes and toolbox

Libraries load on demand inside `render.py` so normal clips stay light (pass `"libs": ["gsap", "three"]` in `plan.json` for custom scenes):

- `brollsplit` (2-pane video/photo split with frosted pills), `fork` (2-path SVG timeline, cardless-friendly), `notionpad` (compact `590px` frosted iPad Pro with live typing), `wallet` (`650x1290` `1:1.98` frosted iPhone with geometric card and Feather icons), `coursecard` (stacked floating module cards), `phone` (`"glassFrame": true` removes black bezels), and optional `textmask`.
- Icons: Feather by default, Lucide fallback, and 61 official full-color brand SVGs in `assets/logos/` (`"logo:chatgpt"`, `"logo:notion"`, etc.).
- Motion and shaders: 12 measured easing curves plus `logScale` zooms in `engine/core.js`, GSAP, Anime.js, Motion, Animate.css, Three.js, and WebGL `createShaderBg`.
- Charts (`engine/charts.js`): `chartjs` (default), `echarts`, `highcharts` (needs a commercial license for paid products), `lightweight`, `d3`, `g2`, and `frappe` (`spline: 0`).
- QA and pacing: `review.py` catches duplicate words, halants, repeated chars, and mixed digits; `render.py` keeps routine caption SFX soft, dips music `-8 dB` for `0.24s` before strong hits, and draws `--safezone` overlays on stills/sheets.

<p align="center">
  <img src="skills/bangla-reels-editor/assets/backgrounds/sky-white.jpg" alt="Default sky-blue to white diagonal gradient background" width="160">
</p>

## References

| File | Purpose |
| --- | --- |
| [SKILL.md](skills/bangla-reels-editor/SKILL.md) | Agent workflow, rules, and per-video style guide |
| [director.md](skills/bangla-reels-editor/references/director.md) | Editing rhythm, pacing, and measured values |
| [styles.md](skills/bangla-reels-editor/references/styles.md) | Style rules and graphics |
| [plan-format.md](skills/bangla-reels-editor/references/plan-format.md) | Schema for scenes, captions, fonts, and flags |
| [shot-recipes/INDEX.md](skills/bangla-reels-editor/references/shot-recipes/INDEX.md) | 124 shot and motion recipe cards |
| [annotated-plan.json](skills/bangla-reels-editor/examples/annotated-plan.json) | Sample edit plan |

## Notes

- Speech recognition still misses Bangla names, prices, and slang sometimes. Read `words.txt` before rendering.
- Rendering takes roughly 5 minutes per minute of video on two CPU cores. Use `cutout.py --model isnet` on CPU-only machines and `--denoise off` for clean studio mics.
- Set `BRE_CACHE` to move downloaded models and custom sound packs out of `~/.cache/bangla-reels-editor`.
- Third-party credits and licenses live in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md), [assets/LICENSES.md](skills/bangla-reels-editor/assets/LICENSES.md), and [assets/logos/CREDITS.md](skills/bangla-reels-editor/assets/logos/CREDITS.md).

## Roadmap

- One-time `brand.json` preset for default `--accent`, `font`, `watermark`, `--denoise`, `music`, and `--digits`.
- Automatic J-cut and L-cut audio overlap (`0.10-0.15s`) across scene transitions.
- Built-in 0-3s hook pacing and caption-free breathing beats.
- Bangla/English balance rules (keeping terms like `Dropshipping`, `Facebook Ads`, `AI`, and `ROI` in English).
- Context-aware `কী`/`কি` and digit checks (`50%`, `2026` for stats vs `৫ বছর`, `২০১৭` for stories).
- Automated eye-line protection and mute-readable cover frame export.
