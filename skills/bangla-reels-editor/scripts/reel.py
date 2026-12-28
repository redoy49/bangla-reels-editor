#!/usr/bin/env python3
"""reel.py [video.mp4] [--lang bn] [--stt faster-whisper|elevenlabs|google] [--whisper-model turbo] [--tts edge|elevenlabs|google] [--voiceover voice.wav] [--digits auto|bn|en] [--style kinetic|neon|glow|canvas|studio|aqua|auto] [--accent auto] [--photos dir] [--logo logo.png] [--fix "wrong=right; ..."] [--script script.txt] [--srt captions.srt] [--tighten] [--render]
One command from raw video (or faceless --script + --tts / --voiceover) to a planned edit. Without --render it stops at a contact sheet so you can improve the plan
first; that is where an edit goes from good to great. Everything lands in ./reel_<name>/ (change with --out)."""
import argparse, os, subprocess, sys
K = os.path.dirname(os.path.abspath(__file__)); ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter); ap.add_argument("video", nargs="?"); ap.add_argument("--lang", default="auto"); ap.add_argument("--stt", default="faster-whisper", choices=["faster-whisper", "elevenlabs", "google"]); ap.add_argument("--whisper-model", default="turbo"); ap.add_argument("--tts", choices=["edge", "elevenlabs", "google"], help="generate faceless voiceover from --script"); ap.add_argument("--voiceover", help="existing audio file for faceless mode"); ap.add_argument("--digits", default="auto", choices=["auto", "bn", "en"]); ap.add_argument("--style", default="kinetic"); ap.add_argument("--accent"); ap.add_argument("--mode"); ap.add_argument("--photos"); ap.add_argument("--logo"); ap.add_argument("--topic", default=""); ap.add_argument("--home"); ap.add_argument("--fix", default=""); ap.add_argument("--script"); ap.add_argument("--srt"); ap.add_argument("--size", default="1080x1920"); ap.add_argument("--tighten", action="store_true"); ap.add_argument("--render", action="store_true"); ap.add_argument("--out"); a = ap.parse_args()
if not a.video and not a.voiceover and not (a.script and a.tts): ap.error("give a video file, OR --voiceover audio.wav, OR --script script.txt --tts edge|elevenlabs|google")
faceless = not a.video
name_src = a.video or a.voiceover or a.script
D = a.out or "reel_" + os.path.splitext(os.path.basename(name_src))[0].replace(" ", "_"); os.makedirs(D, exist_ok=True); plan = f"{D}/plan.json"; an = f"{D}/analysis.json"
def go(s, *x, ok=(0,)):
    r = subprocess.run([sys.executable, f"{K}/{s}.py", *map(str, x)])
    if r.returncode not in ok: sys.exit(r.returncode)
opt = lambda *k: [y for q in k if getattr(a, q) for y in ("--" + q, getattr(a, q))]
src_media = a.video
if faceless:
    src_media = a.voiceover or f"{D}/voice.wav"
    if not a.voiceover:
        srt_out = ["--srt", f"{D}/voice.srt"] if a.tts == "edge" and not a.srt else []
        go("tts", "--file", a.script, "-o", src_media, "--provider", a.tts, *srt_out)
        if srt_out: a.srt = f"{D}/voice.srt"
if not os.path.exists(an) or a.script or a.srt: go("analyze", src_media, "--lang", a.lang, "--stt", a.stt, "--whisper-model", a.whisper_model, "--out", D, *opt("script", "srt"))
clips = []
if a.tighten and not faceless: go("tighten", an); clips = ["--clips", f"{D}/clips.json"]
vo_arg = ["--voiceover", src_media] if faceless else []
print("\n--- director"); go("direct", an, *clips, "--out", plan, "--style", a.style, "--digits", a.digits, *vo_arg, *opt("accent"), "--size", a.size, *opt("mode", "photos", "logo", "topic", "home", "fix"))
print("\n--- review"); go("review", plan, "--analysis", an, *clips, ok=(0, 2)); print("\n--- stills")
import json; S = json.load(open(plan, encoding="utf-8"))["scenes"]; go("render", plan, f"{D}/sheet.jpg", "--stills", ",".join(f"{max(s['start']+.3, s['end']-.42):.2f}" for s in S))
if a.render: go("render", plan, f"{D}/final.mp4")
else: print(f"\nLook at {D}/sheet.jpg, edit {plan}, then:  python3 {K}/render.py {plan} {D}/final.mp4")
