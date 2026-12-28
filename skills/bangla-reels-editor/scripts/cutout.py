#!/usr/bin/env python3
"""cutout.py photo.jpg out.png [--model birefnet|isnet]  - remove the background of a product / object / person photo.
Flat studio backgrounds are keyed directly; anything else goes through BiRefNet (default, sharper hair/glass edges) or IS-Net (lighter CPU option)."""
import argparse, sys, numpy as np, cv2
from common import fetch, die

BIREFNET_URL = "https://github.com/danielgatis/rembg/releases/download/v0.0.0/BiRefNet-general-epoch_244.onnx"
ISNET_URL = "https://github.com/danielgatis/rembg/releases/download/v0.0.0/isnet-general-use.onnx"

def flat_key(im):
    h, w = im.shape[:2]; b = np.concatenate([im[:6].reshape(-1, 3), im[-6:].reshape(-1, 3), im[:, :6].reshape(-1, 3), im[:, -6:].reshape(-1, 3)]).astype(int)
    c = np.median(b, 0)
    if (np.abs(b - c).max(1) < 14).mean() < .93: return None
    m = np.zeros((h + 2, w + 2), np.uint8); src = im.copy()
    for x in range(0, w, 12):
        for y in (0, h - 1):
            if not m[y + 1, x + 1]: cv2.floodFill(src, m, (x, y), 0, (9,) * 3, (9,) * 3, 4 | cv2.FLOODFILL_MASK_ONLY | (255 << 8))
    a = 255 - m[1:-1, 1:-1]; a = cv2.erode(a, np.ones((3, 3), np.uint8)); return cv2.GaussianBlur(a, (0, 0), 1.1)

def net(im, model="birefnet"):
    import onnxruntime as ort
    if model == "isnet":
        s = ort.InferenceSession(fetch(ISNET_URL), providers=["CPUExecutionProvider"])
        x = cv2.resize(cv2.cvtColor(im, cv2.COLOR_BGR2RGB), (1024, 1024)).astype(np.float32) / 255 - .5
        y = s.run(None, {s.get_inputs()[0].name: x.transpose(2, 0, 1)[None]})[0][0, 0]
        y = (y - y.min()) / (np.ptp(y) + 1e-6)
    else:
        s = ort.InferenceSession(fetch(BIREFNET_URL), providers=["CPUExecutionProvider"])
        rgb = cv2.resize(cv2.cvtColor(im, cv2.COLOR_BGR2RGB), (1024, 1024)).astype(np.float32) / 255.0
        mean = np.array([0.485, 0.456, 0.406], np.float32)
        std = np.array([0.229, 0.224, 0.225], np.float32)
        x = (rgb - mean) / std
        y = s.run(None, {s.get_inputs()[0].name: x.transpose(2, 0, 1)[None]})[-1][0, 0]
        y = 1.0 / (1.0 + np.exp(-np.clip(y, -30, 30)))
        y = (y - y.min()) / (np.ptp(y) + 1e-6)
    return (cv2.resize(y, im.shape[1::-1], interpolation=cv2.INTER_CUBIC).clip(0, 1) * 255).astype(np.uint8)

if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("input"); p.add_argument("output")
    p.add_argument("--model", default="birefnet", choices=["birefnet", "isnet"])
    a = p.parse_args()
    im = cv2.imread(a.input); im is None and die("cannot read " + a.input)
    mask = flat_key(im); how = "flat background"
    if mask is None: mask = net(im, a.model); how = f"{a.model} model"
    ys, xs = np.where(mask > 12); y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
    cv2.imwrite(a.output, np.dstack([im, mask])[y0:y1, x0:x1]); print(f"{a.output}  ({how}, {x1-x0}x{y1-y0})")
