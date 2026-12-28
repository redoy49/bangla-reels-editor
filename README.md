<p align="center">
  <img src="docs/banner.jpg" alt="Frames from kinetic typography reels edited from talking videos" width="100%">
</p>

<h1 align="center">Bangla Reels Editor</h1>

<p align="center">
  Drop a raw talking video into your AI agent and get a finished vertical reel back.<br>
  Works with Claude Code, Codex, Gemini CLI, and Cursor on your own machine.
</p>

<p align="center">
  <img alt="Python 3.9+" src="https://img.shields.io/badge/python-3.9%2B-blue">
  <img alt="Bangla + English" src="https://img.shields.io/badge/language-Bangla%20%2B%20English-1f6feb">
</p>

This repo is built for turning raw talking clips into 9:16 Reels, Shorts, and TikToks with proper Bangla typography. It handles transcription, word-level timing, cutouts for text behind the speaker, 3D props, animated maps, transitions, sound effects, and background music. Everything renders locally with Python, Playwright (Chromium), FFmpeg, OpenCV, and faster-whisper (`turbo` by default, with optional ElevenLabs Scribe v3 or Google Gemini Transcribe 1).

## Bangla fonts included

`SolaimanLipi` is the default because it ships with both Regular (400) and Bold (700) weights, which keeps kinetic hero words crisp and heavy. You can switch presets inside `plan.json` with `"font"`.

| Preset | Font | Notes |
| --- | --- | --- |
| `"solaimanlipi"` | SolaimanLipi (400 + 700) | Default for Bangla reels |
| `"noto-sans"` | Noto Sans Bengali (100 to 900) | Clean variable sans-serif |
| `"noto-serif"` | Noto Serif Bengali (100 to 900) | Editorial serif look |
| `"tiro-bangla"` | Tiro Bangla (400) | Traditional book-style serif (regular weight only) |
| `"anek"` | Anek Bangla (100 to 800) | Wide, heavy display option |

## Samples

Seven example clips cover the six built-in styles. `neon` and `canvas` use the same source footage edited differently, and so do `glow` and `studio`.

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
  </tr>
</table>

<details>
<summary><b>Still frames from the two <code>kinetic</code> reels</b></summary>

**English reel**

| Text behind the speaker | Custom artwork | Counting numbers |
| :---: | :---: | :---: |
| <img src="docs/samples/cooler-frame-1.jpg" alt="Orange headline tucked behind the speaker" width="230"> | <img src="docs/samples/cooler-frame-2.jpg" alt="Open cooler with ice compartment" width="230"> | <img src="docs/samples/cooler-frame-3.jpg" alt="31 features counter" width="230"> |

**Bangla reel**

| Text behind the speaker | Named 3D objects | Turning to dust |
| :---: | :---: | :---: |
| <img src="docs/samples/frame-1.jpg" alt="Large Bangla caption behind the speaker" width="230"> | <img src="docs/samples/frame-2.jpg" alt="3D object with animated caption" width="230"> | <img src="docs/samples/frame-3.jpg" alt="3D briefcase dissolving into dust" width="230"> |
| **Big hero words** | **Recoloured props** | **Red for negatives** |
| <img src="docs/samples/frame-4.jpg" alt="Hero headline above the speaker" width="230"> | <img src="docs/samples/frame-5.jpg" alt="3D calendar in the accent colour" width="230"> | <img src="docs/samples/frame-6.jpg" alt="Red alert headline behind the speaker" width="230"> |

</details>

## Six styles

| Style | Look | Good for |
| --- | --- | --- |
| `kinetic` | Large gradient words, 3D props, maps, glow transitions | Offers, education, ads |
| `neon` | Dark violet room, glowing blue type, glass panels, orbiting lights | Creators, tech, business |
| `glow` | Natural footage, lit yellow words in boxes, whip cuts | Places, food, events, vlogs |
| `canvas` | Flat red or white space with camera travel and list bars | Tips, tools, step lists |
| `studio` | Orange italic type on dim footage, white scenes with big numbers | Advice, numbered lessons |
| `aqua` | Cool teal room, white captions, airy white scenes | Courses, schools, services |

You can name a style in your prompt, or pass `--style auto` and let the script pick based on the footage and topic. Details are in [styles.md](skills/kinetic-reel-editor/references/styles.md).

## What it does

Captions follow the spoken audio word by word, keeping regular lines small and enlarging the few words that carry the sentence. If you have headroom above the speaker, the cutout pass lets headlines sit behind the head.

For visuals, it includes 38 bundled 3D props, animated map routes, b-roll photo scenes, list bars, glass panels, and waveform overlays. Colours adapt to the video, logo, or topic. Audio comes with 61 sound effects plus a music bed that ducks under the voice. Before final rendering, a review script checks pacing and warns if text overlaps a face or slips outside the frame. Everything lives in one editable `plan.json`.

Video processing stays on your computer. The scripts only go online during setup to grab Python packages, models, and fonts.

## Setup

You need Python 3.9+, [FFmpeg](https://ffmpeg.org/download.html), roughly 1 GB of disk space, and an internet connection for the first run. On Windows, run shell scripts inside [Git Bash](https://git-scm.com/downloads/win).

### With an AI agent

Point your agent at `skills/kinetic-reel-editor/AGENTS.md` and hand it a clip:

> Read AGENTS.md in `skills/kinetic-reel-editor` and edit `video.mp4` into a Bangla reel in the neon style.

### Without an AI agent

```bash
cd skills/kinetic-reel-editor
bash scripts/setup.sh
python3 scripts/reel.py video.mp4 --lang bn --style auto --render --out job
```

The finished file lands at `job/final.mp4`. If you want more control, omit `--render`, fix any misheard Bangla words in `words.txt`, adjust `job/plan.json`, and run the render step afterward.

### Common flags

| Option | What it does |
| --- | --- |
| `--lang bn` | Spoken language (`auto` guesses) |
| `--stt faster-whisper` | Speech-to-text engine: `faster-whisper` (default, offline), `elevenlabs` (`scribe_v3`, needs `ELEVENLABS_API_KEY`), or `google` (`gemini-transcribe-1`, needs `GEMINI_API_KEY` + `google-genai`) |
| `--whisper-model turbo` | Model for `faster-whisper`: `turbo` (default = `large-v3-turbo`), `large-v3`, `medium`, `small`, `base`, or `tiny` |
| `--style neon` | Choose `kinetic`, `neon`, `glow`, `canvas`, `studio`, `aqua`, or `auto` |
| `--logo logo.png` | Pull accent colours from your brand logo |
| `--accent blue` | Set an accent colour manually |
| `--photos folder` | Feed your own b-roll photos |
| `--script script.txt` | Provide an exact transcript |
| `--srt captions.srt` | Skip speech recognition and use an existing SRT |
| `--tighten` | Trim pauses and dead air |
| `--size 1920x1080` | Override the default 1080x1920 frame |

### Custom sound effects

```bash
python3 scripts/sounds.py add path/to/folder
```

The editor prefers sounds from your folder and falls back to the bundled set when something is missing. Name files after what they sound like, such as `Soft Air Whoosh.mp3`.

### Charts, icons, motion, shaders, and glass UI

Icons are bundled in `engine/vendor/icons/` with `engine/icons.js`: **Feather Icons** (`feather`) is the default, and **Lucide Icons** (`lucide`) is included as an expanded fallback.

Seven vanilla JS chart libraries are bundled in `engine/vendor/charts/` with `engine/charts.js` (`renderChart(el, { lib, type, labels, values, color })`): `chartjs` (default), `echarts`, `highcharts` (note: check Highcharts license for commercial products), `lightweight` (TradingView), `d3`, `g2`, and `frappe`.

Motion and 3D libraries are bundled in `engine/vendor/motion/`: **GSAP** (`gsap.min.js`), **Anime.js** (`anime.min.js`), **Motion** (`motion.js`), **Animate.css** (`animate.min.css`), and **Three.js** (`three.min.js`).

**Solid Glass & Liquid Glass** styling lives in `engine/glass.css` (`.solid-glass`, `.solid-glass-strong`, `.liquid-glass`, `.solid-glass-pill`), and deterministic WebGL ambient shader backgrounds live in `engine/shader.js` (`createShaderBg`).

### Caption modes

Both modes stay available: the default `kinetic` gradient look and the optional `cinema` gold shimmer sweep (`"shimmer": true` on a caption, or `"look": "cinema"` in `plan.json`, using `SolaimanLipi` with `TiroBangla` fallback).

### Text-to-speech (optional)

If you only have a script and no recorded voice yet, generate a voiceover with `scripts/tts.py`. It defaults to free `edge-tts` (`bn-BD-PradeepNeural` or `bn-BD-NabanitaNeural`), and also supports ElevenLabs `eleven_v4` (`ELEVENLABS_API_KEY`) and Google `gemini-3.8-flash-tts` (`GEMINI_API_KEY` + `google-genai`).

```bash
python3 scripts/tts.py --file script.txt -o voice.wav --srt voice.srt
python3 scripts/tts.py --file script.txt -o voice.wav --provider edge --voice bn-BD-NabanitaNeural
python3 scripts/tts.py --file script.txt -o voice.wav --provider elevenlabs --voice YOUR_VOICE_ID
python3 scripts/tts.py --file script.txt -o voice.wav --provider google
```

Drop the generated file into `plan.json` as `"voiceover": "voice.wav"` (and pass `voice.srt` to `--srt` if you want subtitles without re-transcribing).

## Pipeline

```mermaid
flowchart LR
  A[Talking video] --> B[Transcribe and study footage]
  B --> C[Pick style and colour]
  C --> D[Direct scenes in plan.json]
  D --> E[Review timing]
  E --> F[Adjust the plan]
  F --> G[Render MP4]
```

| File | Purpose |
| --- | --- |
| [SKILL.md](skills/kinetic-reel-editor/SKILL.md) | Step-by-step agent workflow |
| [director.md](skills/kinetic-reel-editor/references/director.md) | Editing rhythm and scene choices |
| [styles.md](skills/kinetic-reel-editor/references/styles.md) | Style rules and graphics |
| [plan-format.md](skills/kinetic-reel-editor/references/plan-format.md) | Full reference for scenes, captions, and font presets |
| [shot-recipes/INDEX.md](skills/kinetic-reel-editor/references/shot-recipes/INDEX.md) | 124 categorized shot and motion recipe cards (10 categories) |
| [annotated-plan.json](skills/kinetic-reel-editor/examples/annotated-plan.json) | Sample edit plan |

## Notes

- Speech recognition still makes mistakes on Bangla names, numbers, and prices. Review `words.txt` before rendering the final clip.
- Rendering takes around 5 minutes per minute of video on a two-core CPU, though faster machines finish much quicker.
- The default output is 1080x1920 at 30 fps for Reels, Shorts, and TikTok. Use `--size` for landscape or square cuts.
