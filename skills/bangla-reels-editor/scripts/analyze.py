#!/usr/bin/env python3
"""analyze.py video.mp4 --lang bn [--stt faster-whisper|elevenlabs|google] [--whisper-model turbo] [--out work/]
Transcribes with word times, finds cuts, pauses and where the speaker's head is, and makes a contact sheet.
Writes <out>/analysis.json, <out>/words.txt and <out>/sheet.jpg. Read words.txt first.
  --lang           auto (guess), or bn / en (ISO code of the speech)
  --stt            faster-whisper (default, offline), elevenlabs (Scribe v3 API), or google (Gemini Transcribe 1 API)
  --whisper-model  turbo (default = large-v3-turbo), large-v3, medium, small, base, tiny
  --srt            captions.srt   use existing subtitles instead of speech recognition
  --script         file.txt       the exact script: fixes spelling, keeps the measured times"""
import argparse, difflib, json, os, re, sys
import numpy as np, cv2
from common import *

ELEVEN_LANG = {"bn": "ben", "en": "eng"}

def _parse_offset(val):
    if val is None: return 0.0
    if isinstance(val, (int, float)): return float(val)
    s = str(val).strip()
    if s.endswith("s"):
        try: return float(s[:-1])
        except ValueError: pass
    try: return float(s)
    except ValueError: return 0.0

def transcribe_faster_whisper(wav, lang, model_name="turbo"):
    from faster_whisper import WhisperModel
    device, compute = "cpu", "int8"
    try:
        import ctranslate2
        if ctranslate2.get_cuda_device_count() > 0:
            device, compute = "cuda", "float16"
    except Exception:
        pass
    log(f"transcribing with faster-whisper ({model_name}, {device}, {compute})...")
    model = WhisperModel(model_name, device=device, compute_type=compute)
    kw = dict(word_timestamps=True, vad_filter=True, beam_size=5)
    if lang and lang != "auto": kw["language"] = lang.split("-")[0]
    segs, info = model.transcribe(wav, **kw)
    out = []
    for seg in segs:
        for w in (seg.words or []):
            txt = (w.word or "").strip()
            if not txt: continue
            s = max(0.0, float(w.start))
            e = max(s + 0.04, float(w.end))
            out.append({"w": txt, "s": round(s, 2), "e": round(e, 2)})
    detected = getattr(info, "language", None) or (lang if lang != "auto" else "en")
    log(f"faster-whisper detected language: {detected} ({len(out)} words)")
    return out, detected

def transcribe_elevenlabs(wav, lang):
    import urllib.error, urllib.request, uuid
    api_key = os.getenv("ELEVENLABS_API_KEY")
    if not api_key: die("ELEVENLABS_API_KEY is not set")
    model_id = os.getenv("ELEVENLABS_STT_MODEL", "scribe_v3")
    log(f"transcribing with ElevenLabs ({model_id})...")
    boundary = "----kre" + uuid.uuid4().hex
    fields = {"model_id": model_id, "timestamps_granularity": "word"}
    lc = ELEVEN_LANG.get((lang or "").split("-")[0].lower())
    if lc: fields["language_code"] = lc
    parts = []
    for k, v in fields.items():
        parts.append(f"--{boundary}\r\nContent-Disposition: form-data; name=\"{k}\"\r\n\r\n{v}\r\n".encode("utf-8"))
    with open(wav, "rb") as f: data = f.read()
    parts.append(f"--{boundary}\r\nContent-Disposition: form-data; name=\"file\"; filename=\"{os.path.basename(wav)}\"\r\nContent-Type: audio/wav\r\n\r\n".encode("utf-8") + data + b"\r\n")
    parts.append(f"--{boundary}--\r\n".encode("utf-8"))
    req = urllib.request.Request(
        "https://api.elevenlabs.io/v1/speech-to-text",
        data=b"".join(parts),
        headers={"xi-api-key": api_key, "Content-Type": f"multipart/form-data; boundary={boundary}"},
        method="POST",
    )
    try:
        with urllib.request.urlopen(req, timeout=300) as resp:
            res = json.loads(resp.read().decode("utf-8"))
    except urllib.error.HTTPError as e:
        die(f"ElevenLabs STT failed ({e.code}): {e.read().decode('utf-8', 'replace')}")
    out = []
    for w in res.get("words", []):
        if w.get("type") and w["type"] != "word": continue
        txt = (w.get("text") or "").strip()
        if not txt: continue
        s = max(0.0, float(w.get("start", 0.0)))
        e = max(s + 0.04, float(w.get("end", s + 0.1)))
        out.append({"w": txt, "s": round(s, 2), "e": round(e, 2)})
    detected = (res.get("language_code") or lang or "en")
    if detected == "ben": detected = "bn"
    elif detected == "eng": detected = "en"
    log(f"ElevenLabs detected language: {detected} ({len(out)} words)")
    return out, detected

def transcribe_google(wav, lang):
    api_key = os.getenv("GEMINI_API_KEY") or os.getenv("GOOGLE_API_KEY")
    if not api_key: die("GEMINI_API_KEY is not set")
    model_id = os.getenv("GEMINI_STT_MODEL", "gemini-transcribe-1")
    try:
        from google import genai
        from google.genai import types
    except ImportError:
        die("google-genai is missing. Install it: pip install google-genai")
    log(f"transcribing with Google ({model_id})...")
    client = genai.Client(api_key=api_key)
    with open(wav, "rb") as f: data = f.read()
    clip = types.Part.from_bytes(data=data, mime_type="audio/wav")
    cfg = types.GenerateContentConfig(
        audio_transcription_config=types.AudioTranscriptionConfig(word_timestamp=True)
    )
    res = client.models.generate_content(model=model_id, contents=[clip], config=cfg)
    out = []
    for part in (res.parts or []):
        at = getattr(part, "audio_transcription", None)
        for entry in (getattr(at, "words", None) or []):
            txt = (getattr(entry, "word", "") or "").strip()
            if not txt: continue
            s = max(0.0, _parse_offset(getattr(entry, "start_offset", 0.0)))
            e = max(s + 0.04, _parse_offset(getattr(entry, "end_offset", s + 0.1)))
            out.append({"w": txt, "s": round(s, 2), "e": round(e, 2)})
    detected = lang if lang and lang != "auto" else ("bn" if any(re.search(r"[\u0980-\u09ff]", w["w"]) for w in out) else "en")
    log(f"Google ({model_id}) returned {len(out)} words (lang: {detected})")
    return out, detected

def transcribe(wav, lang, stt="faster-whisper", whisper_model="turbo"):
    if stt == "elevenlabs": return transcribe_elevenlabs(wav, lang)
    if stt == "google": return transcribe_google(wav, lang)
    return transcribe_faster_whisper(wav, lang, whisper_model)

def silences(wav, thr=None, mind=.35):
    import soundfile as sf
    a, sr = sf.read(wav, dtype="float32"); h = sr // 50; e = np.array([np.sqrt((a[i:i + h] ** 2).mean() + 1e-12) for i in range(0, len(a) - h, h)]); db = 20 * np.log10(e)
    t = thr or (np.percentile(db, 90) - 26); q = db < t; out = []; i = 0
    while i < len(q):
        if q[i]:
            j = i
            while j < len(q) and q[j]: j += 1
            if (j - i) / 50 >= mind: out.append([round(i / 50, 2), round(j / 50, 2)])
            i = j
        else: i += 1
    return out

def read_srt(path):
    """subtitles (.srt / .vtt) instead of speech recognition: words are spread across each cue by length"""
    T = lambda x: sum(float(v) * m for v, m in zip(reversed(x.replace(",", ".").split(":")), (1, 60, 3600))); out = []
    for m in re.finditer(r"([\d:.,]+)\s*-->\s*([\d:.,]+)[^\n]*\n(.*?)(?:\n\s*\n|\Z)", open(path, encoding="utf-8-sig").read().replace("\r", ""), re.S):
        a, b = T(m[1]), T(m[2]); w = re.sub(r"<[^>]+>", "", m[3]).split(); L = np.cumsum([0] + [len(x) + 1 for x in w])
        out += [{"w": x, "s": round(float(a + (b - a) * L[i] / L[-1]), 2), "e": round(float(a + (b - a) * L[i + 1] / L[-1]), 2)} for i, x in enumerate(w)]
        if w: out[-1]["cut"] = True  # a cue ends here, so a phrase does too
    return out

def align_script(words, script):
    """keep measured times, take spelling from the script"""
    S = script.split(); n = lambda w: re.sub(r"[\W_]+", "", w.lower()); A = [n(w["w"]) for w in words]; B = [n(w) for w in S]; t = [None] * len(S)
    for tag, i1, i2, j1, j2 in difflib.SequenceMatcher(None, A, B, autojunk=False).get_opcodes():
        if tag == "equal":
            for k in range(i2 - i1): t[j1 + k] = (words[i1 + k]["s"], words[i1 + k]["e"])
        elif j2 > j1:
            s = words[i1]["s"] if i1 < len(words) else words[-1]["e"]; e = words[i2 - 1]["e"] if i2 > i1 else (words[i1]["s"] if i1 < len(words) else s + .3 * (j2 - j1))
            L = np.cumsum([0] + [max(1, len(B[j])) for j in range(j1, j2)]); L = L / L[-1] * max(.05, e - s)
            for k in range(j2 - j1): t[j1 + k] = (s + L[k], s + L[k + 1])
    return [{"w": w, "s": round(float(a), 2), "e": round(float(b), 2)} for w, (a, b) in zip(S, t)]

def cuts_and_sheet(video, info, out):
    n = min(24, max(8, int(info["duration"] / 2))); c = cv2.VideoCapture(video); fps = c.get(cv2.CAP_PROP_FPS) or 30; prev = None; D = []; Y = []; BR = []; keep = {}; want = {int((k + .5) * info["duration"] / n * fps): k for k in range(n)}; i = 0
    while True:
        ok, f = c.read()
        if not ok: break
        g = cv2.cvtColor(cv2.resize(f, (64, 64), interpolation=cv2.INTER_AREA), cv2.COLOR_BGR2HSV).astype(int); D.append(np.abs(g - prev).mean() if prev is not None else 0); prev = g; m = cv2.resize(f, (32, 18), interpolation=cv2.INTER_AREA).reshape(-1, 3).mean(0); Y.append(m.mean()); BR.append((m[0] + 4) / (m[2] + 4))
        if i in want: keep[want[i]] = f
        i += 1
    D = np.array(D); med = np.median(D) + 1e-3
    cuts = [round(k / fps, 2) for k in range(2, len(D) - 1) if D[k] > max(12, med * 6) and D[k] == D[max(0, k - 5):k + 6].max()]
    # source damage: fade to black at the end, and flicker (frames that jump away and come straight back)
    Y, BR = np.array(Y), np.array(BR); dmg = {}; L = len(Y); body = np.median(Y); e = L - 1
    if L > 60 and Y[-1] < body * .35:
        while e > 0 and Y[e] < body * .90: e -= 1
        if (L - e) / fps < 12:
            dmg["fadesToBlackFrom"] = round(e / fps, 2)
            dmg["lastBright"] = round(max(0.0, (e - 2) / fps), 2)
    fl = [k for k in range(2, L - 2) if abs(BR[k] - BR[k - 1]) > .15 and abs(BR[k + 1] - BR[k]) > .15 and abs(BR[k + 1] - BR[k - 1]) < .1]
    g = []
    for k in fl:
        if g and k - g[-1][1] < 10: g[-1][1] = k
        else: g.append([k, k])
    if g: dmg["flicker"] = [[round((a - 1) / fps, 2), round((b + 2) / fps, 2)] for a, b in g]
    ims = []
    for k in sorted(keep):
        f = keep[k]; h = 360; im = cv2.resize(f, (int(f.shape[1] * h / f.shape[0]), h)); cv2.putText(im, f"{(k+.5)*info['duration']/n:.1f}s", (8, 28), 0, .8, (0, 0, 0), 4); cv2.putText(im, f"{(k+.5)*info['duration']/n:.1f}s", (8, 28), 0, .8, (255, 255, 255), 2); ims.append(im)
    per = 8 if ims[0].shape[1] < 300 else 4
    while len(ims) % per: ims.append(ims[0] * 0)
    cv2.imwrite(f"{out}/sheet.jpg", np.vstack([np.hstack(ims[i:i + per]) for i in range(0, len(ims), per)]), [1, 85]); return cuts, keep, dmg

def subjects(keep, info, cuts):
    """where the person is, per shot: centre x, head top y (0-1 of the source frame)"""
    import onnxruntime as ort, matte
    if not matte.ready(): return [{"from": a, "to": b, "person": False} for a, b in zip([0] + cuts, cuts + [info["duration"]])]
    s = ort.InferenceSession(matte.model(), providers=["CPUExecutionProvider"]); n = max(keep) + 1; R = []
    for k in sorted(keep):
        im = keep[k]; H, W = im.shape[:2]; q = 640 / max(H, W); im = cv2.resize(im, (int(W * q / 4) * 4, int(H * q / 4) * 4)); x = im[..., ::-1].astype(np.float32).transpose(2, 0, 1)[None] / 255; z = [np.zeros((1, 1, 1, 1), np.float32)] * 4
        for _ in range(3): r = s.run(["pha", "r1o", "r2o", "r3o", "r4o"], {"src": x, "r1i": z[0], "r2i": z[1], "r3i": z[2], "r4i": z[3], "downsample_ratio": np.array([.6], np.float32)}); z = r[1:]
        a = r[0][0, 0] > .5; t = (k + .5) * info["duration"] / n
        if a.mean() < .02: R.append((t, None)); continue
        rows = np.where(a.sum(1) > a.shape[1] * .03)[0]; top = rows[0]; hd = a[top:top + max(4, int((rows[-1] - top) * .25))]; R.append((t, (float(np.where(hd)[1].mean() / a.shape[1]), float(top / a.shape[0]), float(a.mean()))))
    B = [0] + cuts + [info["duration"]]; out = []
    for a, b in zip(B, B[1:]):
        v = [p for t, p in R if a <= t < b and p]; out.append({"from": round(a, 2), "to": round(b, 2), **({"cx": round(float(np.median([p[0] for p in v])), 3), "headTop": round(float(np.median([p[1] for p in v])), 3), "area": round(float(np.median([p[2] for p in v])), 2)} if v else {"person": False})})
    return out

if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter); p.add_argument("video"); p.add_argument("--lang", default="auto"); p.add_argument("--stt", default="faster-whisper", choices=["faster-whisper", "elevenlabs", "google"]); p.add_argument("--whisper-model", default="turbo"); p.add_argument("--out", default="work"); p.add_argument("--script"); p.add_argument("--srt"); a = p.parse_args()
    os.makedirs(a.out, exist_ok=True); info = probe(a.video); r = {"video": os.path.abspath(a.video), **info, "lang": a.lang, "stt": "srt" if a.srt else a.stt}
    if info.get("width"): r["cuts"], keep, r["damage"] = cuts_and_sheet(a.video, info, a.out); r["subjects"] = subjects(keep, info, r["cuts"])
    if info["audio"]:
        w = f"{a.out}/asr.wav"; run(["ffmpeg", "-v", "error", "-y", "-i", a.video, "-vn", "-ac", 1, "-ar", 16000, "-af", "highpass=f=80,loudnorm=I=-18", w]); r["silences"] = silences(w)
        if a.srt:
            r["words"] = read_srt(a.srt)
            if a.lang == "auto": a.lang = r["lang"] = "bn" if re.search(r"[\u0980-\u09ff]", open(a.srt, encoding="utf-8-sig").read()) else "en"
        else:
            r["words"], det = transcribe(w, a.lang, a.stt, a.whisper_model)
            if a.lang == "auto": a.lang = r["lang"] = det
        if a.script: r["words"] = align_script(r["words"], open(a.script, encoding="utf-8").read())
        with open(f"{a.out}/words.txt", "w", encoding="utf-8") as f:
            line = []
            for i, x in enumerate(r["words"]):
                line.append(f"{x['w']}@{x['s']:.2f}")
                if i + 1 == len(r["words"]) or r["words"][i + 1]["s"] - x["e"] > .28 or len(line) >= 9: f.write("  ".join(line) + "\n"); line = []
    json.dump(r, open(f"{a.out}/analysis.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print(json.dumps({k: v for k, v in r.items() if k != "words"}, ensure_ascii=False)); print(open(f"{a.out}/words.txt", encoding="utf-8").read() if info["audio"] else "no audio track")
