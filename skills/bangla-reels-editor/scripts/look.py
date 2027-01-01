#!/usr/bin/env python3
"""look.py final.mp4 [--plan plan.json] [--freeze-min 0.8] [--hold-warn 1.8]
Lightweight post-render QA check (stdlib + ffprobe/ffmpeg only; zero extra deps).
Checks:
  G0  file exists, duration matches plan, resolution/fps/audio stream OK
  G2  frozen/stuck stretches (ffmpeg freezedetect)
  G3  long static end-hold at the tail of the video
  AUD integrated loudness (LUFS) & true peak (dBTP) via ebur128
Adapted in spirit from motionmaxxing's look.py (Apache-2.0)."""
import argparse, json, os, re, subprocess, sys


def probe(path):
    cmd = ["ffprobe", "-v", "error", "-show_streams", "-show_format", "-of", "json", path]
    return json.loads(subprocess.check_output(cmd, text=True))


def run_ffmpeg_err(args):
    p = subprocess.run(["ffmpeg", "-nostdin", "-hide_banner", *args], capture_output=True, text=True)
    return p.stderr or ""


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("video")
    ap.add_argument("--plan", help="optional plan.json to verify duration")
    ap.add_argument("--freeze-min", type=float, default=0.8)
    ap.add_argument("--hold-warn", type=float, default=1.8)
    ap.add_argument("--lufs-min", type=float, default=-17.0)
    ap.add_argument("--lufs-max", type=float, default=-11.0)
    a = ap.parse_args()

    if not os.path.isfile(a.video):
        print(f"FAIL  G0  file not found: {a.video}")
        sys.exit(2)

    meta = probe(a.video)
    streams = meta.get("streams", [])
    v = next((s for s in streams if s.get("codec_type") == "video"), None)
    au = next((s for s in streams if s.get("codec_type") == "audio"), None)
    dur = float(meta.get("format", {}).get("duration", 0) or 0)
    issues, warns = [], []

    if not v:
        issues.append("G0  no video stream")
    if dur <= 0.1:
        issues.append(f"G0  invalid duration ({dur:.2f}s)")
    if not au:
        warns.append("AUD no audio stream")
    if a.plan and os.path.isfile(a.plan):
        p_dur = float(json.load(open(a.plan, encoding="utf-8")).get("duration", 0) or 0)
        if p_dur > 0 and abs(dur - p_dur) > 0.35:
            issues.append(f"G0  duration mismatch: mp4={dur:.2f}s vs plan={p_dur:.2f}s")

    # G2 & G3: frozen stretches via freezedetect
    f_err = run_ffmpeg_err(["-i", a.video, "-vf", f"freezedetect=n=0.003:d={a.freeze_min}", "-an", "-f", "null", "-"])
    starts = [float(x) for x in re.findall(r"freeze_start:\s*([0-9.]+)", f_err)]
    durs = [float(x) for x in re.findall(r"freeze_duration:\s*([0-9.]+)", f_err)]
    freezes = list(zip(starts, durs + ([dur - starts[-1]] if len(starts) > len(durs) else [])))
    end_hold = 0.0
    for st, fd in freezes:
        if st + fd >= dur - 0.15:
            end_hold = max(end_hold, fd)
        else:
            warns.append(f"G2  frozen stretch {st:.2f}s–{st+fd:.2f}s ({fd:.2f}s)")
    if end_hold > a.hold_warn:
        warns.append(f"G3  end hold is {end_hold:.2f}s (>{a.hold_warn:.1f}s)")

    # Loudness via ebur128
    lufs, peak = None, None
    if au:
        l_err = run_ffmpeg_err(["-i", a.video, "-vn", "-af", "ebur128=peak=true", "-f", "null", "-"])
        m_i = re.findall(r"I:\s*(-?[0-9.]+)\s*LUFS", l_err)
        m_p = re.findall(r"Peak:\s*(-?[0-9.]+)\s*dBFS", l_err)
        if m_i:
            lufs = float(m_i[-1])
            if not (a.lufs_min <= lufs <= a.lufs_max):
                warns.append(f"AUD loudness {lufs:.1f} LUFS (target -14 LUFS, range {a.lufs_min}..{a.lufs_max})")
        if m_p:
            peak = float(m_p[-1])
            if peak > -0.2:
                warns.append(f"AUD true peak {peak:.1f} dBFS (risk of clipping; aim <= -1.0)")

    res = f"{v['width']}x{v['height']}" if v else "-"
    fps = v.get("r_frame_rate", "-") if v else "-"
    print(f"FILE  {os.path.basename(a.video)}  {res}  fps={fps}  dur={dur:.2f}s  size={os.path.getsize(a.video)/1024/1024:.2f} MB")
    if lufs is not None:
        print(f"AUD   {lufs:.1f} LUFS   peak={peak if peak is not None else '-'} dBFS")
    print(f"G2/G3 freezes={len(freezes)}   end_hold={end_hold:.2f}s")
    for x in issues:
        print("FAIL ", x)
    for x in warns:
        print("WARN ", x)
    print("OK    all post-render checks passed" if not issues and not warns else "")
    sys.exit(2 if issues else 0)


if __name__ == "__main__":
    main()
