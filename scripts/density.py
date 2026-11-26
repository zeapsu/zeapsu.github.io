"""Build the grayscale density maps that the point field samples.

    uv run --with opencv-python-headless --with numpy scripts/density.py

Reads src/assets/portrait.jpg and src/assets/avatar.jpg and writes four maps
to src/assets/density/: an "ink" map (dense where the picture is dark, for
the light ground) and a "light" map (dense where it is bright, for the dark
ground) of each. The figure is cut from its background with GrabCut first,
and the seed rectangles below are placed by hand for these two pictures, so
replacing either source image means re-placing its seeds. Pass a directory
as the first argument to write somewhere else and inspect before committing.
"""
import sys
from pathlib import Path

import cv2
import numpy as np

ROOT = Path(__file__).resolve().parent.parent
ASSETS = ROOT / "src" / "assets"
OUT = Path(sys.argv[1]) if len(sys.argv) > 1 else ASSETS / "density"


def grab(img, fg, bg, probable, iters=6):
    """GrabCut from hand-placed rectangles (x0, y0, x1, y1). Returns a 0/255 matte."""
    h, w = img.shape[:2]
    m = np.full((h, w), cv2.GC_PR_BGD, np.uint8)
    x0, y0, x1, y1 = probable
    m[y0:y1, x0:x1] = cv2.GC_PR_FGD
    for a, b, c, d in bg:
        m[b:d, a:c] = cv2.GC_BGD
    for a, b, c, d in fg:
        m[b:d, a:c] = cv2.GC_FGD
    bgd = np.zeros((1, 65), np.float64)
    fgd = np.zeros((1, 65), np.float64)
    cv2.grabCut(img, m, None, bgd, fgd, iters, cv2.GC_INIT_WITH_MASK)
    return np.where((m == cv2.GC_FGD) | (m == cv2.GC_PR_FGD), 255, 0).astype(np.uint8)


def soft(m, k):
    return cv2.GaussianBlur(m.astype(np.float32) / 255.0, (0, 0), k)


def edges(g, k=1.2):
    b = cv2.GaussianBlur(g, (0, 0), k)
    gx = cv2.Sobel(b, cv2.CV_32F, 1, 0)
    gy = cv2.Sobel(b, cv2.CV_32F, 0, 1)
    e = np.sqrt(gx * gx + gy * gy)
    return np.clip(e / (np.percentile(e, 99.5) + 1e-6), 0, 1)


def vfade(h, w, start, end):
    """1 at the top, easing to 0 between `start` and `end` (fractions of the height)."""
    y = np.linspace(0, 1, h, dtype=np.float32)[:, None]
    return np.repeat(1 - np.clip((y - start) / (end - start), 0, 1), w, axis=1) ** 1.5


def save(name, d, size):
    d = cv2.resize(np.clip(d, 0, 1), size, interpolation=cv2.INTER_AREA)
    OUT.mkdir(parents=True, exist_ok=True)
    cv2.imwrite(str(OUT / f"{name}.jpg"), (d * 255).astype(np.uint8), [cv2.IMWRITE_JPEG_QUALITY, 82])


clahe = cv2.createCLAHE(clipLimit=2.2, tileGridSize=(6, 6))

# ---- portrait (1120x1400, worked at half size) ---------------------------
img = cv2.resize(cv2.imread(str(ASSETS / "portrait.jpg")), (560, 700), interpolation=cv2.INTER_AREA)
m = grab(
    img,
    fg=[(250, 240, 380, 420), (200, 520, 400, 690), (60, 620, 500, 700)],
    bg=[(0, 0, 560, 70), (0, 0, 150, 420), (480, 0, 560, 380)],
    probable=(150, 90, 480, 700),
)
# A second pass for the shoulders, which the first one clips at the frame edge.
low = grab(
    img,
    fg=[(120, 640, 440, 700)],
    bg=[(0, 0, 560, 60), (0, 500, 40, 560), (520, 500, 560, 600), (0, 520, 20, 640)],
    probable=(0, 560, 560, 700),
)
m[600:, :] |= low[600:, :]
m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((5, 5), np.uint8))
m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8))
h, w = m.shape
g8 = clahe.apply(cv2.cvtColor(img, cv2.COLOR_BGR2GRAY))
g8 = cv2.addWeighted(g8, 1.6, cv2.GaussianBlur(g8, (0, 0), 6), -0.6, 0)
g = g8.astype(np.float32) / 255.0
ms = soft(m, 1.5)
e = edges(g)
rim = edges(soft(m, 3.0), 2.0)
ink = (np.clip(1 - g, 0, 1) ** 1.9) * 0.9 + e * 0.75
ink = np.minimum(ink, 0.82) * ms * vfade(h, w, 0.68, 0.97)
light = (g**1.9) * 1.1 * ms + e * 0.35 * ms + rim * 0.5
light *= vfade(h, w, 0.74, 0.97)
save("portrait-ink", ink, (400, 500))
save("portrait-light", light, (400, 500))

# ---- avatar (worked at 640x640) ------------------------------------------
img = cv2.resize(cv2.imread(str(ASSETS / "avatar.jpg")), (640, 640), interpolation=cv2.INTER_AREA)
m = grab(
    img,
    fg=[(250, 150, 360, 300), (200, 440, 460, 620)],
    bg=[(0, 0, 640, 20), (40, 200, 120, 380), (500, 120, 610, 330), (0, 0, 60, 640), (600, 0, 640, 640)],
    probable=(110, 20, 600, 640),
)
m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
h, w = m.shape
g0 = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
g = clahe.apply(g0).astype(np.float32) / 255.0
ms = soft(m, 1.2)
e = edges(g, 0.9)
rim = edges(soft(m, 2.5), 2.0)
ink = (np.clip(1 - g, 0, 1) ** 1.5) * 0.9 + e * 0.5
ink = np.minimum(ink, 0.9) * ms * vfade(h, w, 0.80, 0.995)
# Top-hat keeps the small bright details (the emblem, the eye highlights).
th = cv2.morphologyEx(g0, cv2.MORPH_TOPHAT, np.ones((11, 11), np.uint8)).astype(np.float32) / 255.0
light = (g**1.7) * ms + e * 0.55 * ms + rim * 0.45 + np.clip(th * 2.2, 0, 1) * ms
light *= vfade(h, w, 0.82, 0.995)
save("avatar-ink", ink, (480, 480))
save("avatar-light", light, (480, 480))
print(f"wrote 4 density maps to {OUT}")
