<p align="center">
  <img src="docs/banner.jpg" alt="Frames from kinetic typography reels edited from talking videos" width="100%">
</p>

<h1 align="center">Bangla Reels Editor</h1>

<p align="center">
  Turn raw talking clips or plain Bangla scripts into 9:16 Reels, Shorts, and TikToks on your own machine.<br>
  Works with Claude Code, Codex, Gemini CLI, and Cursor.
</p>

<p align="center">
  <img alt="Python 3.9+" src="https://img.shields.io/badge/python-3.9%2B-blue">
  <img alt="Bangla + English" src="https://img.shields.io/badge/language-Bangla%20%2B%20English-1f6feb">
</p>

I built this to edit Bangla talking videos without spending hours in a timeline editor. Python, Playwright (Chromium), FFmpeg, and OpenCV do the video work locally. Speech recognition uses ElevenLabs `scribe_v3` by default and automatically switches to Google `gemini-transcribe-1` if your ElevenLabs key is missing or fails. On mixed Bangla and English clips we tested, both hit around $0.20 per audio hour, and Scribe v3 kept English terms like `Dropshipping`, `Next.js`, and `GitHub` spelled cleanly instead of transliterating them.

If you do not have a camera recording, pass a script and `edge-tts` generates free Bangla narration (`eleven_v4` and `gemini-3.8-flash-tts` are also wired up). The editor handles word-timed captions, speaker cutouts for text behind the head, frosted glass cards, 3D props, maps, sound effects, and background music.

## Master prompt

Paste this into a new chat when you want to edit a clip:

```text
Use skills/bangla-reels-editor/SKILL.md to edit input/video.mp4 into a 9:16 30fps Bangla reel.
Keep Anek Bangla as the default font (800 Bold hero / 520 Medium lead; switch to noto-sans 850 for a tighter corporate look), transcribe with ElevenLabs Scribe v3 (auto-fallback to Gemini Transcribe 1), and show me words.txt plus a storyboard table and preview stills before rendering final.mp4.
Do not cover the speaker's face with transitions. Keep a visual change every 3 to 5 seconds and match the style to the video.
Use cardless floating layouts ("cardless": true) over assets/backgrounds/sky-white.jpg ("bgImage": "bg:sky-white") with the subtle rotated .grid-soft hairline grid (no black cards, black device bezels, or flat black small text — keep lead/tail in var(--ink) and hero words on one consistent 3-stop theme gradient across light pages, using Rose/Red only for alerts).
Use frosted Liquid Glass device scenes (brollsplit, fork, notionpad, wallet, coursecard, phone with "glassFrame": true), Feather icons, 61 brand SVGs, charts, or clean cutouts only when they fit what is being said.
```

## Bangla fonts

`Anek Bangla` (`"anek"`) is the default because its variable file (`100` to `800`) gives punchy, modern `800` ExtraBold headlines paired with clean `520` Medium lead/body text in one matching family. Switch `"font"` inside `plan.json` if a clip calls for another tone.

| Preset | Font | Notes |
| --- | --- | --- |
| `"anek"` | Anek Bangla (100 to 800) | Default for Bangla reels (800 Bold hero, 520 Medium body) |
| `"noto-sans"` | Noto Sans Bengali (100 to 900) | Tighter corporate ExtraBold headlines (850) |
| `"noto-serif"` | Noto Serif Bengali (100 to 900) | Editorial serif |
| `"solaimanlipi"` | SolaimanLipi (400 + 700) | Classic news/blog look (slimmer strokes) |
| `"tiro-bangla"` | Tiro Bangla (400) | Book serif, regular weight only |

## Light-mode defaults & reusable scenes

These defaults apply automatically in `engine/` and `direct.py` so every new Bangla reel stays airy and consistent:

- **Cardless by default (`"cardless": true`):** Single-icon, metric, `fork`, and `glasschart` scenes float directly on `bg:sky-white` + `.grid-soft` (no heavy outer white boxes). Pass `"cardless": false` whenever you want a boxed Specular Glass card.
- **Consistent text colors (no black small text):** Light `lead`/`tail` text renders in theme ink (`var(--ink, #144998)`), never flat black `#0b1509`. Keep light-mode hero words on one matching 3-stop Glass-Highlight gradient (`TW_TEXT` supports all 22 Tailwind CSS families via `"grad"`), reserving Rose/Red strictly for alerts.
- **Subtle rotated square grid (`.grid-soft`):** `1px` hairline grid rotated `-11°` at `5.8%` opacity with a radial edge fade runs automatically on light graphic scenes (`"bgGrid": false` turns it off).
- **Bangla matra clearance:** Captions automatically add positive `lead → hero` (`16px`) and `hero → tail` (`10px`) gaps with `lineHeight: 1.18` so conjuncts and vowels never touch.
- **Liquid Glass device & showcase scenes:** `brollsplit` (2-pane video split + frosted pills), `fork` (2-path timeline), `notionpad` (compact frosted iPad Pro, `590px`), `wallet` (true `1:1.98` frosted iPhone, `650×1290`), `coursecard` (stacked floating module cards), and `phone` (`"glassFrame": true`).

## Samples

Seven example clips cover the six base styles. `neon` and `canvas` share the same source footage, and so do `glow` and `studio`.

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
<summary><b>Still frames from the Bangla Light Liquid Glass and <code>kinetic</code> reels</b></summary>

| Hook behind speaker (`Clean Pop`) | Custom cutout, no blue band | Light Liquid Glass card (`bg:sky-white`) |
| :---: | :---: | :---: |
| <img src="docs/samples/bangla-liquid-glass-1.jpg" alt="Bangla hook behind speaker with Clean Pop grade" width="230"> | <img src="docs/samples/bangla-liquid-glass-2.jpg" alt="White BMW i8 cutout on sky-white gradient" width="230"> | <img src="docs/samples/bangla-liquid-glass-3.jpg" alt="Light Liquid Glass card on sky-white background" width="230"> |

| Text behind the speaker | Custom artwork | Counting numbers |
| :---: | :---: | :---: |
| <img src="docs/samples/cooler-frame-1.jpg" alt="Headline behind speaker" width="230"> | <img src="docs/samples/cooler-frame-2.jpg" alt="Open cooler artwork" width="230"> | <img src="docs/samples/cooler-frame-3.jpg" alt="31 features counter" width="230"> |

| Text behind the speaker | 3D objects | Turning to dust |
| :---: | :---: | :---: |
| <img src="docs/samples/frame-1.jpg" alt="Bangla caption behind speaker" width="230"> | <img src="docs/samples/frame-2.jpg" alt="3D object with caption" width="230"> | <img src="docs/samples/frame-3.jpg" alt="Briefcase dissolving" width="230"> |

</details>

## Styles and caption modes

| Style | Look | Good for |
| --- | --- | --- |
| `kinetic` | Large gradient words, glass cards, maps, brand logos | Offers, stories, ads |
| `neon` | Dark violet room, glowing blue type, glass panels | Tech, AI, business |
| `glow` | Natural footage, lit yellow words, whip cuts | Vlogs, food, travel, products |
| `canvas` | Flat red or white world with camera travel and list bars | Tips, tools, step lists |
| `studio` | Orange italic type on dim footage, white number scenes | Advice, numbered lessons |
| `aqua` | Cool teal room, white captions, airy white scenes | Courses, schools, services |

Two caption modes are built in: the default `kinetic` gradient look and an optional `cinema` gold shimmer sweep (`"shimmer": true` on a caption, or `"look": "cinema"` in `plan.json`). You can also add `"underline": true` on a caption for a hand-drawn SVG marker stroke under key moments.

## Setup

You need Python 3.9+, [FFmpeg](https://ffmpeg.org/download.html), about 1 GB of free disk space, and internet access for the first run. On Windows, run shell scripts in [Git Bash](https://git-scm.com/downloads/win).

```bash
cd skills/bangla-reels-editor
bash scripts/setup.sh
```

In Windows PowerShell, use `python` instead of `python3` for the commands below (`setup.sh` itself runs in Git Bash).

### API keys

`edge-tts` is free and needs no key. For speech-to-text (or paid TTS), set an ElevenLabs key, a Gemini key, or both. When ElevenLabs is missing or fails, `analyze.py` falls back to Gemini automatically. You can also skip STT altogether by passing `--srt captions.srt`.

Bash / macOS / Linux:

```bash
export ELEVENLABS_API_KEY="your_elevenlabs_key"
export ELEVENLABS_VOICE_ID="your_voice_id"   # optional, for TTS
export GEMINI_API_KEY="your_gemini_key"
```

Windows PowerShell:

```powershell
$env:ELEVENLABS_API_KEY="your_elevenlabs_key"
$env:ELEVENLABS_VOICE_ID="your_voice_id"     # optional, for TTS
$env:GEMINI_API_KEY="your_gemini_key"
```

### Edit a talking video

```bash
python3 scripts/reel.py video.mp4 --lang bn --style auto --out job
```

Leave `--render` off to review first. The script stops after writing `job/words.txt`, `job/plan.json`, and `job/sheet.jpg`. Once the transcript and storyboard look right, run:

```bash
python3 scripts/render.py job/plan.json job/final.mp4
```

### Faceless mode (script to reel)

```bash
python3 scripts/reel.py --script script.txt --tts edge --style kinetic --render --out job
python3 scripts/reel.py --voiceover voice.wav --srt voice.srt --render --out job
```

### Common flags

| Option | What it does |
| --- | --- |
| `--lang bn` | Spoken language (`auto` guesses) |
| `--stt elevenlabs` | Speech-to-text: `elevenlabs` (default, `scribe_v3` with auto-fallback to `gemini-transcribe-1`) or `google` (`gemini-transcribe-1`) |
| `--tts edge` | Voiceover for faceless mode: `edge` (free default), `elevenlabs` (`eleven_v4`), or `google` (`gemini-3.8-flash-tts`) |
| `--digits auto` | Number formatting: `auto` (Bangla for `bn`), `bn`, or `en` |
| `--style neon` | Pick `kinetic`, `neon`, `glow`, `canvas`, `studio`, `aqua`, or `auto` |
| `--logo logo.png` | Pull accent colours from your brand logo |
| `--script script.txt` | Exact transcript (or voiceover script in faceless mode) |
| `--srt captions.srt` | Skip speech recognition and use an existing SRT |
| `--tighten` | Trim pauses and dead air |
| `--size 1920x1080` | Override the default 1080x1920 frame |
| `--denoise light` | On `render.py`: voice noise reduction (`light`, `full`, or `off`) |

### Standalone TTS, custom SFX, and object cutout

```bash
python3 scripts/tts.py --file script.txt -o voice.wav --srt voice.srt
python3 scripts/sounds.py add path/to/sfx-folder
python3 scripts/cutout.py product.jpg product.png --model birefnet
```

`sounds.py add` registers your own sound effect folder so the editor picks from it first and fills gaps from the bundled pack. `cutout.py` defaults to `birefnet` for cleaner edges around hair and glass; pass `--model isnet` if you want a lighter CPU run.

## Default background and color grade

Light `kinetic` graphic, `props`, and `glasschart` scenes default to `skills/bangla-reels-editor/assets/backgrounds/sky-white.jpg` (`"bgImage": "bg:sky-white"`). It is a diagonal sky-blue to white gradient paired with `.light-liquid-glass` cards, so light reels stay free of black panels and flat horizontal bands.

<p align="center">
  <img src="skills/bangla-reels-editor/assets/backgrounds/sky-white.jpg" alt="Default sky-blue to white diagonal gradient background" width="180">
</p>

If a video needs another brand hue (emerald, coral, lavender, or warm cream), supply a soft pastel to white diagonal gradient at 1080x1920 and set `"bgImage": "path/to/your-bg.jpg"` in `plan.json`.

Video footage defaults to `Clean Pop Balanced` (`"grade": "clean"`), which opens up flat phone shadows without pushing skin tones too warm. You can also pass `neutral`, `warm`, `cinema`, `classic`, or a Rec.709/sRGB `.cube`/`.3dl` LUT path.

## Built-in toolbox

Glass cards live in `engine/glass.css` and `engine/scenes.js`. Light reels default to the **Specular Glass** system with 27 named palettes: the 5 custom presets (`peach`, `lav`, `amber`, `mint`, `white`) plus all 22 Tailwind CSS color families (`slate` through `rose`), with **Borderless Shadow-XS** (`.card-shadow-xs`) and **Solid Frosted Glass** (`.card-frosted`) as fallbacks. When no `bgImage` is provided, the engine generates unlimited soft pastel-to-white diagonal gradients in the same format (or accepts any of the 27 named `"bgTone"` palettes). Dark variants (`.solid-glass`, `.liquid-glass`) only activate when a scene explicitly sets `"theme": "dark"`.

The `glasschart` card builds up in four layers: a top row with a Feather icon pill, title, and optional badge; an optional `iconImage` cutout alongside the metric and subtitle; a bottom progress or timeline bar; and a faint watermark icon in the corner.

The rest of the toolbox loads on demand inside `render.py` so normal talking clips stay light (pass `"libs": ["gsap", "three"]` in `plan.json` for custom scenes):

- Feather Icons (`engine/icons.js`) by default, Lucide Icons as fallback, and 61 official full-color brand SVG marks in `assets/logos/` via `"logo:chatgpt"`, `"logo:notion"`, `"logo:shopify"`, `"logo:stripe"`, etc. (about 261 KB total).
- 12 measured easing curves (`softLand`, `snapSettle`, `popOver`, `crashIn`, `accelExit`, `crashOut`, `softInOut`, and more) plus `logScale` zooms in `engine/core.js`. Optional `"type": "textmask"` plays video or photos inside large display text when explicitly requested.
- Charts (`engine/charts.js`): `chartjs` (default), `echarts`, `highcharts`, `lightweight`, `d3`, `g2`, and `frappe`. Highcharts needs its own commercial license for paid products.
- Motion and 3D (`engine/vendor/motion/`): GSAP, Anime.js, Motion, Animate.css, and Three.js, plus WebGL ambient backgrounds in `engine/shader.js` (`createShaderBg`).
- 124 categorized shot recipe cards in `skills/bangla-reels-editor/references/shot-recipes/INDEX.md`.
- Pre-render checks in `review.py` that flag duplicate consecutive words, trailing Bengali halants (`্`), repeated characters, and mixed Bangla/English digits as non-blocking `CONSIDER` hints.
- Lightweight post-render checks in `scripts/look.py` (duration match, frozen stretches, end-hold, `-14 LUFS` loudness, and true peak) using only Python stdlib and FFmpeg.
- Zero-freeze micro-motion on `plain`, `props`, and `glasschart` scenes, softer routine caption SFX with automatic pre-hit music dips (`-8 dB` for `0.24s` before strong hits), and an optional `--safezone` guide overlay on `render.py --stills` / `--sheet`.

## Reference files

| File | Purpose |
| --- | --- |
| [SKILL.md](skills/bangla-reels-editor/SKILL.md) | Agent workflow, rules, and per-video style guide |
| [director.md](skills/bangla-reels-editor/references/director.md) | Editing rhythm and scene choices |
| [styles.md](skills/bangla-reels-editor/references/styles.md) | Style rules and graphics |
| [plan-format.md](skills/bangla-reels-editor/references/plan-format.md) | Full reference for scenes, captions, and font presets |
| [shot-recipes/INDEX.md](skills/bangla-reels-editor/references/shot-recipes/INDEX.md) | 124 shot and motion recipe cards |
| [annotated-plan.json](skills/bangla-reels-editor/examples/annotated-plan.json) | Sample edit plan |

## Notes

- Speech recognition still misses Bangla names, prices, and slang now and then. Read `words.txt` before you render.
- On a CPU-only machine, pass `cutout.py --model isnet` for lighter object cutouts. Rendering takes roughly 5 minutes per minute of video on two CPU cores.
- Output defaults to 1080x1920 at 30 fps. Pass `--size` for landscape or square cuts, and `--denoise off` on `render.py` if your microphone is already clean.
- Set `BRE_CACHE` to move downloaded matting models and custom sound packs out of `~/.cache/bangla-reels-editor` (an existing `~/.cache/kinetic-reel-editor` folder is reused automatically).
- [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) lists bundled fonts, icons, chart libraries, motion/3D packages, shot recipes, and first-run downloads.

## Future improvements

- A one-time `brand.json` preset to apply your default `--accent`, `font`, `watermark`, `--denoise`, `music`, and `--digits` across every reel.
- Automatic J-cut and L-cut audio overlap (`0.10-0.15s`) across scene transitions so cuts disappear.
- Built-in 0-3s hook pacing and breathing-beat presets (short caption-free windows for speaker expression).
- Natural Bangla/English term balance rules (keeping tech terms like `Dropshipping`, `Facebook Ads`, `AI`, and `ROI` in English).
- Context-aware `কী`/`কি` and digit check (English digits like `50%`, `2026` for tech/stats; Bangla digits like `৫ বছর`, `২০১৭` for stories).
- Automated eye-line protection check and mute-readable cover/thumbnail frame generator.
