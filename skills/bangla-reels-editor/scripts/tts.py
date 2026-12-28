#!/usr/bin/env python3
"""tts.py --text "..." -o voice.wav [--provider edge|elevenlabs|google] [--voice ...] [--srt voice.srt]
Generates Bangla or English voiceover audio from a script file or text string.
Providers:
  edge        (default, free, no API key)  -- voices: bn-BD-PradeepNeural, bn-BD-NabanitaNeural, en-US-AndrewNeural
  elevenlabs  (eleven_v4 API)              -- needs ELEVENLABS_API_KEY (+ optional ELEVENLABS_VOICE_ID)
  google      (gemini-3.8-flash-tts API)   -- needs GEMINI_API_KEY + pip install google-genai"""
import argparse, asyncio, json, os, subprocess, sys, tempfile, urllib.error, urllib.request
from common import die, log, run

EDGE_DEFAULT_VOICE = "bn-BD-PradeepNeural"
ELEVEN_DEFAULT_VOICE = "JBFqnCBsd6RMkjVDRZzb"
GOOGLE_DEFAULT_VOICE = "Kore"


def _read_text(a):
    if a.text:
        return a.text.strip()
    if a.file:
        with open(a.file, encoding="utf-8-sig") as f:
            return f.read().strip()
    die("pass either --text \"...\" or --file script.txt")


def _to_wav_if_needed(raw_path, out_path):
    if os.path.abspath(raw_path) == os.path.abspath(out_path):
        return
    if out_path.lower().endswith(".wav"):
        run(["ffmpeg", "-v", "error", "-y", "-i", raw_path, "-ar", "48000", "-ac", "2", out_path])
    else:
        run(["ffmpeg", "-v", "error", "-y", "-i", raw_path, out_path])


def tts_edge(text, out_path, voice=None, rate="+0%", srt_path=None):
    try:
        import edge_tts
    except ImportError:
        die("edge-tts is missing. Install it: pip install edge-tts")
    voice = voice or EDGE_DEFAULT_VOICE
    log(f"generating voice with edge-tts ({voice})...")

    async def _run():
        comm = edge_tts.Communicate(text=text, voice=voice, rate=rate)
        sub = edge_tts.SubMaker() if srt_path else None
        fd, tmp = tempfile.mkstemp(suffix=".mp3")
        os.close(fd)
        try:
            with open(tmp, "wb") as f:
                async for chunk in comm.stream():
                    if chunk["type"] == "audio":
                        f.write(chunk["data"])
                    elif sub and chunk["type"] in ("WordBoundary", "SentenceBoundary"):
                        sub.feed(chunk)
            if srt_path and sub:
                with open(srt_path, "w", encoding="utf-8") as sf:
                    sf.write(sub.get_srt())
                log(f"saved subtitles: {srt_path}")
            _to_wav_if_needed(tmp, out_path)
        finally:
            if os.path.exists(tmp):
                os.remove(tmp)

    asyncio.run(_run())


def tts_elevenlabs(text, out_path, voice=None):
    api_key = os.getenv("ELEVENLABS_API_KEY") or os.getenv("ELEVEN_API_KEY")
    if not api_key:
        die("ELEVENLABS_API_KEY is not set")
    voice_id = voice or os.getenv("ELEVENLABS_VOICE_ID", ELEVEN_DEFAULT_VOICE)
    model_id = os.getenv("ELEVENLABS_TTS_MODEL", "eleven_v4")
    log(f"generating voice with ElevenLabs ({model_id}, voice={voice_id})...")
    url = f"https://api.elevenlabs.io/v1/text-to-speech/{voice_id}"
    payload = json.dumps({
        "text": text,
        "model_id": model_id,
        "voice_settings": {"stability": 0.5, "similarity_boost": 0.75},
    }).encode("utf-8")
    req = urllib.request.Request(
        url,
        data=payload,
        headers={
            "xi-api-key": api_key,
            "Content-Type": "application/json",
            "Accept": "audio/mpeg",
        },
        method="POST",
    )
    fd, tmp = tempfile.mkstemp(suffix=".mp3")
    os.close(fd)
    try:
        try:
            with urllib.request.urlopen(req, timeout=180) as resp:
                with open(tmp, "wb") as f:
                    f.write(resp.read())
        except urllib.error.HTTPError as e:
            die(f"ElevenLabs TTS failed ({e.code}): {e.read().decode('utf-8', 'replace')}")
        _to_wav_if_needed(tmp, out_path)
    finally:
        if os.path.exists(tmp):
            os.remove(tmp)


def tts_google(text, out_path, voice=None):
    api_key = os.getenv("GEMINI_API_KEY") or os.getenv("GOOGLE_API_KEY")
    if not api_key:
        die("GEMINI_API_KEY is not set")
    try:
        from google import genai
        from google.genai import types
    except ImportError:
        die("google-genai is missing. Install it: pip install google-genai")
    model_id = os.getenv("GEMINI_TTS_MODEL", "gemini-3.8-flash-tts")
    voice_name = voice or os.getenv("GEMINI_TTS_VOICE", GOOGLE_DEFAULT_VOICE)
    log(f"generating voice with Google ({model_id}, voice={voice_name})...")
    client = genai.Client(api_key=api_key)
    cfg = types.GenerateContentConfig(
        response_modalities=["AUDIO"],
        speech_config={"voice_config": {"prebuilt_voice_config": {"voice_name": voice_name}}},
    )
    res = client.models.generate_content(model=model_id, contents=text, config=cfg)
    audio_bytes = res.candidates[0].content.parts[0].inline_data.data
    fd, tmp = tempfile.mkstemp(suffix=".wav")
    os.close(fd)
    try:
        with open(tmp, "wb") as f:
            f.write(audio_bytes)
        _to_wav_if_needed(tmp, out_path)
    finally:
        if os.path.exists(tmp):
            os.remove(tmp)


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("--text", help="text to speak")
    p.add_argument("--file", help="path to a UTF-8 script .txt file")
    p.add_argument("-o", "--out", default="voice.wav", help="output audio path (.wav or .mp3)")
    p.add_argument("--provider", default="edge", choices=["edge", "elevenlabs", "google"])
    p.add_argument("--voice", help="voice name (edge/google) or voice_id (elevenlabs)")
    p.add_argument("--rate", default="+0%", help="speaking rate for edge-tts (e.g. +10%%, -5%%)")
    p.add_argument("--srt", help="optional output .srt path (edge-tts only)")
    a = p.parse_args()
    text = _read_text(a)
    if not text:
        die("input script text is empty")
    out_dir = os.path.dirname(os.path.abspath(a.out))
    if out_dir:
        os.makedirs(out_dir, exist_ok=True)
    if a.provider == "elevenlabs":
        tts_elevenlabs(text, a.out, a.voice)
    elif a.provider == "google":
        tts_google(text, a.out, a.voice)
    else:
        tts_edge(text, a.out, a.voice, a.rate, a.srt)
    log(f"saved voiceover: {a.out}")


if __name__ == "__main__":
    main()
