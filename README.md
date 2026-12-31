<p align="center">
  <img src="docs/banner.jpg" alt="Frames from kinetic typography reels edited from talking videos" width="100%">
</p>

<h1 align="center">Bangla Reels Editor</h1>

<p align="center">
  Turn raw talking clips or plain Bangla scripts into finished 9:16 Reels, Shorts, and TikToks on your own machine.<br>
  Works with Claude Code, Codex, Gemini CLI, and Cursor.
</p>

<p align="center">
  <img alt="Python 3.9+" src="https://img.shields.io/badge/python-3.9%2B-blue">
  <img alt="Bangla + English" src="https://img.shields.io/badge/language-Bangla%20%2B%20English-1f6feb">
</p>

The editor runs locally with Python, Playwright (Chromium), FFmpeg, and OpenCV. For speech-to-text, it uses ElevenLabs (`scribe_v3` default) with automatic fallback to Google Gemini (`gemini-transcribe-1`) if the key is missing or a request fails, plus free `edge-tts` (or `eleven_v4` / `gemini-3.8-flash-tts`) for faceless voiceovers. It handles Bangla captions with word timing, speaker cutouts for text behind the head, Solid and Liquid Glass chart cards, 3D props, maps, sound effects, and background music.

## Master prompt

Copy this into any new chat when you want to edit a clip:

```text
Use skills/bangla-reels-editor/SKILL.md to edit input/video.mp4 into a 9:16 30fps Bangla reel.
Keep SolaimanLipi as the default font, transcribe with ElevenLabs Scribe v3 (or Gemini Transcribe 1), and show me words.txt plus a storyboard table and preview stills before rendering final.mp4.
Never cover the speaker's face with transitions, keep a visual change every 3 to 5 seconds, and adapt the style to the video.
Use Light Liquid Glass cards, Feather icons, charts, shot recipes, or clean cutouts only where they fit what is being said.
Default to assets/backgrounds/sky-white.jpg ("bgImage": "bg:sky-white") with zero black cards or horizontal flat bands, or generate a same-pattern pastel-to-white diagonal gradient matching the reel's accent colour. Keep caption colours consistent across frames.
```

## Bangla fonts

`SolaimanLipi` is the default because it includes both Regular (400) and Bold (700) weights. Switch presets inside `plan.json` with `"font"`.

| Preset | Font | Notes |
| --- | --- | --- |
| `"solaimanlipi"` | SolaimanLipi (400 + 700) | Default for Bangla reels |
| `"noto-sans"` | Noto Sans Bengali (100 to 900) | Clean variable sans-serif |
| `"noto-serif"` | Noto Serif Bengali (100 to 900) | Editorial serif |
| `"tiro-bangla"` | Tiro Bangla (400) | Book-style serif (regular weight only) |
| `"anek"` | Anek Bangla (100 to 800) | Wide display option |

## Samples

Seven example clips cover the six base styles. `neon` and `canvas` use the same source footage, and so do `glow` and `studio`.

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
<summary><b>Still frames from the Bangla Light Liquid Glass &amp; <code>kinetic</code> reels</b></summary>

| Hook behind speaker (`Clean Pop`) | Custom cutout, zero blue band | Light Liquid Glass card (`bg:sky-white`) |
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
| `kinetic` | Large gradient words, 3D props, maps, auto glass chart cards | Offers, stories, ads |
| `neon` | Dark violet room, glowing blue type, glass panels | Tech, AI, business |
| `glow` | Natural footage, lit yellow words, whip cuts | Vlogs, food, travel, products |
| `canvas` | Flat red or white world with camera travel and list bars | Tips, tools, step lists |
| `studio` | Orange italic type on dim footage, white number scenes | Advice, numbered lessons |
| `aqua` | Cool teal room, white captions, airy white scenes | Courses, schools, services |

Both caption modes stay available: the default `kinetic` gradient style and the optional `cinema` gold shimmer sweep (`"shimmer": true` on a caption, or `"look": "cinema"` in `plan.json`, using `SolaimanLipi` with `TiroBangla` fallback).

## Setup

You need Python 3.9+, [FFmpeg](https://ffmpeg.org/download.html), roughly 1 GB of free space, and internet access for the first run. On Windows, run shell scripts in [Git Bash](https://git-scm.com/downloads/win).

```bash
cd skills/bangla-reels-editor
bash scripts/setup.sh
```

On Windows PowerShell, use `python` instead of `python3` in the commands below (run `setup.sh` in Git Bash).

### API keys (ElevenLabs and Google Gemini)

`edge-tts` is free with no key. For speech-to-text (or paid TTS), set an ElevenLabs or Gemini API key, or pass `--srt captions.srt` to skip STT entirely.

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

Leave out `--render` to follow the Storyboard-first workflow: inspect `job/words.txt`, `job/plan.json`, and `job/sheet.jpg` first, then run `python3 scripts/render.py job/plan.json job/final.mp4` once the transcript and storyboard look right.

### Faceless mode (script to reel, no camera needed)

```bash
python3 scripts/reel.py --script script.txt --tts edge --style kinetic --render --out job
python3 scripts/reel.py --voiceover voice.wav --srt voice.srt --render --out job
```

### Common flags

| Option | What it does |
| --- | --- |
| `--lang bn` | Spoken language (`auto` guesses) |
| `--stt elevenlabs` | Speech-to-text: `elevenlabs` (default, `scribe_v3` → auto-fallback to `gemini-transcribe-1`) or `google` (`gemini-transcribe-1`) |
| `--tts edge` | Voiceover generator for faceless mode: `edge` (default, free), `elevenlabs` (`eleven_v4`), or `google` (`gemini-3.8-flash-tts`) |
| `--digits auto` | Number formatting: `auto` (Bangla for `bn`), `bn`, or `en` |
| `--style neon` | Choose `kinetic`, `neon`, `glow`, `canvas`, `studio`, `aqua`, or `auto` |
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

`sounds.py add` registers your own sound effect folder so the editor picks from it first and fills gaps from the bundled library. `cutout.py` defaults to `birefnet` for sharper edges and keeps `--model isnet` for lighter CPU runs.

## Default background &amp; color grade

Light `kinetic` graphic, `props`, and `glasschart` scenes default to **`skills/bangla-reels-editor/assets/backgrounds/sky-white.jpg`** (`"bgImage": "bg:sky-white"`) — a clean sky-blue to pure-white diagonal gradient paired with **Light Liquid Glass** cards (`.light-liquid-glass`), no black cards/backgrounds, and no horizontal flat band.

<p align="center">
  <img src="skills/bangla-reels-editor/assets/backgrounds/sky-white.jpg" alt="Default sky-blue to white diagonal gradient background" width="180">
</p>

- For another accent or brand colour (emerald, coral, lavender, warm cream), generate or supply a **same-pattern soft pastel → pure white diagonal gradient (`1080×1920`)** and set `"bgImage": "path/to/your-bg.jpg"` in `plan.json`.
- Default video grade is **`Clean Pop Balanced`** (`"grade": "clean"`), lifting dull phone shadows and highlights without overly warm skin tones. Named presets (`clean`, `neutral`, `warm`, `cinema`, `classic`) and Rec.709/sRGB `.cube`/`.3dl` LUT paths are supported via `"grade"`.

## Built-in toolbox

- Glass UI (`engine/glass.css`): Light frosted defaults `.light-liquid-glass`, `.light-solid-glass`, `.light-glass-pill` (zero black cards in light mode), plus dark variants `.solid-glass`, `.solid-glass-strong`, `.liquid-glass`, and `.solid-glass-pill` when `"theme": "dark"` is explicitly requested.
- Icons (`engine/icons.js`): Feather Icons by default, with Lucide Icons as fallback.
- Charts (`engine/charts.js`): `chartjs` (default), `echarts`, `highcharts`, `lightweight`, `d3`, `g2`, and `frappe`. Note that Highcharts requires its own license for commercial products.
- Motion and 3D (`engine/vendor/motion/`): GSAP, Anime.js, Motion, Animate.css, and Three.js.
- WebGL shaders (`engine/shader.js`): deterministic ambient backgrounds via `createShaderBg`.
- Shot recipes (`skills/bangla-reels-editor/references/shot-recipes/INDEX.md`): 124 categorized shot cards across 10 folders.
- Auto glass chart scene (`glasschart`): `direct.py` automatically creates a Solid or Liquid Glass chart card with a Feather icon and smooth left-to-right reveal animation whenever the speaker talks about growth, sales, or decline.
- Vendor libraries (`geo`, icons, charts, motion, `three`, `animate`) load on demand inside `render.py` based on what the plan uses, keeping normal talking-reel startup light. Pass `"libs": ["gsap", "three"]` in `plan.json` for custom scenes.
- Transcript checks (`review.py`): flags duplicate consecutive words, trailing Bengali halants (`্`), repeated characters, and mixed Bangla/English digits as non-blocking `CONSIDER` tips before you render.

## Reference files

| File | Purpose |
| --- | --- |
| [SKILL.md](skills/bangla-reels-editor/SKILL.md) | Agent workflow, golden rules, and adaptive video playbook |
| [director.md](skills/bangla-reels-editor/references/director.md) | Editing rhythm and scene choices |
| [styles.md](skills/bangla-reels-editor/references/styles.md) | Style rules and graphics |
| [plan-format.md](skills/bangla-reels-editor/references/plan-format.md) | Full reference for scenes, captions, and font presets |
| [shot-recipes/INDEX.md](skills/bangla-reels-editor/references/shot-recipes/INDEX.md) | 124 categorized shot and motion recipe cards |
| [annotated-plan.json](skills/bangla-reels-editor/examples/annotated-plan.json) | Sample edit plan |

## Notes

- On a CPU-only machine, use `cutout.py --model isnet` for lighter background removal. For Bangla+English mixed reels on 8 GB RAM, prefer the Audio Listen + `--script`/`--srt` workflow or cloud STT (`--stt google` / `--stt elevenlabs`) over heavy local Whisper runs.
- Speech recognition still makes mistakes on Bangla names, numbers, and prices. Review `words.txt` before rendering the final clip.
- Rendering takes around 5 minutes per minute of video on a two-core CPU.
- [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) lists bundled fonts, icons, chart libs, motion/3D libraries, shot recipes, and first-run downloads.
- Default output is 1080x1920 at 30 fps. Pass `--size` for landscape or square cuts, and `--denoise off` on `render.py` if your microphone audio is already clean.
- Set `BRE_CACHE` if you want downloaded models and custom sound packs stored somewhere other than `~/.cache/bangla-reels-editor` (an existing `~/.cache/kinetic-reel-editor` is reused automatically).

## Future improvements

- One-time `brand.json` preset to apply your default `--accent`, `font`, `watermark`, `--denoise`, `music`, and `--digits` automatically across every reel.
