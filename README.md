<p align="center">
  <img src="previews/banner.jpg" alt="Frames from Bangla kinetic reels" width="100%">
</p>

<h1 align="center">Bangla Reels Editor</h1>

<p align="center">
  Turn talking clips or Bangla scripts into 9:16 Reels, Shorts, and TikToks locally.<br>
  Works with Claude Code, Codex, Gemini CLI, and Cursor.
</p>

I built this to edit Bangla talking videos without spending hours in a timeline editor. Rendering runs locally with Python, Playwright, FFmpeg, and OpenCV. STT defaults to ElevenLabs `scribe_v3` with auto-fallback to Google `gemini-transcribe-1` (around $0.20/hr); faceless scripts use free `edge-tts`.

## Master prompt

```text
Use skills/bangla-reels-editor/SKILL.md to edit input/video.mp4 into a 9:16 30fps Bangla reel.
Transcribe with ElevenLabs Scribe v3 (fallback to Gemini Transcribe 1). Show words.txt, a storyboard table, and preview stills before rendering final.mp4.
```

## Samples

<table>
  <tr>
    <td width="25%" align="center"><b><code>kinetic</code> · Bangla v5 (final)</b><br><img src="previews/samples/bangla-v5-final-preview.gif" width="100%"><br><a href="previews/samples/bangla-v5-final-preview.mp4">Watch MP4</a></td>
    <td width="25%" align="center"><b><code>kinetic</code> · Liquid Glass (Bn)</b><br><img src="previews/samples/bangla-liquid-glass-preview.gif" width="100%"><br><a href="previews/samples/bangla-liquid-glass-reel.mp4">Watch MP4</a></td>
    <td width="25%" align="center"><b><code>kinetic</code> · Bangla, 49 s</b><br><img src="previews/samples/preview.gif" width="100%"></td>
    <td width="25%" align="center"><b><code>kinetic</code> · English, 26 s</b><br><img src="previews/samples/cooler-preview.gif" width="100%"></td>
  </tr>
  <tr>
    <td width="25%" align="center"><b><code>neon</code> · 41 s</b><br><img src="previews/samples/neon-preview.gif" width="100%"></td>
    <td width="25%" align="center"><b><code>glow</code> · 23 s</b><br><img src="previews/samples/glow-preview.gif" width="100%"></td>
    <td width="25%" align="center"><b><code>canvas</code> · 41 s</b><br><img src="previews/samples/canvas-preview.gif" width="100%"></td>
    <td width="25%" align="center"><b><code>studio</code> / <code>aqua</code></b><br><img src="previews/samples/aqua-preview.gif" width="100%"></td>
  </tr>
</table>

<details>
<summary><b>Still frames (Bangla v5 final)</b></summary>

| Hook behind speaker | Liquid Glass wallet (1:1.98) | Floating AI course cards |
| :---: | :---: | :---: |
| <img src="previews/samples/bangla-v5-final-1.jpg" width="230"> | <img src="previews/samples/bangla-v5-final-2.jpg" width="230"> | <img src="previews/samples/bangla-v5-final-3.jpg" width="230"> |

</details>

## Quick start

Requires Python 3.9+, [FFmpeg](https://ffmpeg.org/download.html), and ~1 GB free disk space. On Windows, run `setup.sh` in Git Bash and use `python` instead of `python3`.

```bash
cd skills/bangla-reels-editor
bash scripts/setup.sh

# Set ELEVENLABS_API_KEY and/or GEMINI_API_KEY (or pass --srt to skip STT)
python3 scripts/reel.py video.mp4 --lang bn --style auto --out job
python3 scripts/render.py job/plan.json job/final.mp4 --denoise light
python3 scripts/look.py job/final.mp4 --plan job/plan.json
```

Faceless mode (no camera video):

```bash
python3 scripts/reel.py --script script.txt --tts edge --style kinetic --render --out job
```

Extra helpers: `tts.py` (standalone TTS + SRT), `sounds.py add FOLDER` (custom SFX pack), `cutout.py img.jpg out.png --model birefnet` (or `isnet` on CPU).

## Key defaults

- **Styles:** `kinetic` (default), `neon`, `glow`, `canvas`, `studio`, `aqua` (plus optional `cinema` gold shimmer and SVG `underline`).
- **Bangla type:** `Anek Bangla` (`800` Bold hero / `520` Medium lead & tail), positive matra gaps (`16px`/`10px`), theme `var(--ink)` small text (no flat black), and 22 Tailwind 3-stop hero gradients.
- **Light canvas:** `assets/backgrounds/sky-white.jpg` + subtle `-11°` `.grid-soft` grid, `"cardless": true` by default in `direct.py`, and `Clean Pop Balanced` footage grade.
- **Scenes & assets:** `brollsplit`, `fork`, `notionpad`, `wallet` (`650x1290`), `coursecard`, `phone` (`glassFrame`), Feather/Lucide icons, 61 brand SVGs, 7 chart libs, 12 measured easings, GSAP/Three.js, and 124 shot recipes.

## Docs

- [SKILL.md](skills/bangla-reels-editor/SKILL.md) — workflow, flags, and editing rules
- [plan-format.md](skills/bangla-reels-editor/references/plan-format.md) — scene, caption, and flag schemas
- [director.md](skills/bangla-reels-editor/references/director.md) — pacing and measured values
- [styles.md](skills/bangla-reels-editor/references/styles.md) — style specs
- [shot-recipes/INDEX.md](skills/bangla-reels-editor/references/shot-recipes/INDEX.md) — 124 motion recipe cards
- [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) — third-party credits and licenses
- [LOGO_SOURCES.md](skills/bangla-reels-editor/assets/logos/LOGO_SOURCES.md) — 61 brand SVG attributions

## Notes & roadmap

- Review `words.txt` before rendering; STT can still miss Bangla names or slang. Set `BRE_CACHE` to move cached models.
- Planned: one-time `brand.json` preset, automatic J/L-cuts, 0-3s hook/breathing presets, Bangla/English balance & `কী`/`কি` checks, and cover frame export.
