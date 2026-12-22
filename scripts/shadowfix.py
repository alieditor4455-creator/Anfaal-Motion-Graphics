"""Replace the banded dark halo behind the cards with a soft shadow.
Cards are found by colour (glass is bluer/lighter than the flat background, the halo is neutral/darker) and each one
is taken as its convex hull, so nothing inside a card is touched and nothing of the old halo survives outside it."""
import numpy as np, cv2
BG = np.array([22, 18, 42], np.float32)

def cards(f):
    d = f.astype(np.float32) - BG
    d = cv2.blur(d, (5, 5))
    score = np.maximum(d.mean(axis=2), d[..., 2] - (d[..., 0] + d[..., 1]) / 2)
    m = (score > 1.5).astype(np.uint8)
    m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((9, 9), np.uint8))
    cs, _ = cv2.findContours(m, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    big = [cv2.convexHull(c) for c in cs if cv2.boundingRect(c)[2] > 500 and cv2.contourArea(c) > 12000]
    return big

def analyse(f):
    """hulls + quarter-res shadow field for one frame"""
    h, w = f.shape[:2]; hulls = cards(f)
    dark = np.clip(BG.mean() - f.astype(np.float32).mean(axis=2), 0, None)
    field = np.zeros((h // 4, w // 4), np.float32)
    for c in hulls:
        one = np.zeros((h, w), np.uint8); cv2.fillPoly(one, [c], 1)
        x, y, bw, bh = cv2.boundingRect(c)
        # the old shadow's strength beside this card = how opaque the card is right now
        ys = slice(y + bh // 4, y + 3 * bh // 4 + 1)
        side = np.r_[dark[ys, max(x - 26, 0):max(x - 6, 1)].ravel(), dark[ys, x + bw + 6:x + bw + 26].ravel()]
        gain = float(np.clip(side.mean() / 4.0, 0, 1)) if side.size else 0.0
        s = cv2.resize(one.astype(np.float32), (w // 4, h // 4), interpolation=cv2.INTER_AREA)
        s = cv2.GaussianBlur(s, (0, 0), 7); s = np.roll(s, 5, axis=0); s[:5] = 0
        field = np.maximum(field, s * gain)
    return hulls, field

_rng = np.random.default_rng(7)
_dither = None
def compose(f, hulls, field, soft=False):
    global _dither
    h, w = f.shape[:2]; f = f.astype(np.float32)
    if _dither is None: _dither = (_rng.random((h, w, 1)) - _rng.random((h, w, 1))).astype(np.float32)
    m = np.zeros((h, w), np.uint8)
    for c in hulls: cv2.fillPoly(m, [c], 1)
    inside = cv2.GaussianBlur(m.astype(np.float32), (0, 0), 5 if soft else 0.8)[..., None]
    near = cv2.dilate(m, np.ones((41, 41), np.uint8))[..., None]
    outside = np.maximum(f, BG) if soft else np.where(near > 0, np.maximum(f, BG), BG)
    sh = cv2.resize(field, (w, h), interpolation=cv2.INTER_CUBIC)[..., None]
    sh = np.clip(sh, 0, 1)
    outside = outside * (1 - 0.55 * sh) + _dither * np.clip(sh * 12, 0, 1)      # dither: no contour lines
    return f * inside + outside * (1 - inside)

def reveal_field(hulls, gain, fulls, h=1920, w=1080):
    """shadow while a card unrolls/fades: built from the whole card, faded out towards the soft unrolling edge so no
    shadow ever sits under an edge that is still dissolving"""
    field = np.zeros((h // 4, w // 4), np.float32); yy = np.arange(h // 4, dtype=np.float32)[:, None] * 4
    for c, full in zip(hulls, fulls):
        x, y, bw, bh = cv2.boundingRect(c); one = np.zeros((h, w), np.uint8); cv2.fillPoly(one, [c], 1)
        r = float(np.clip((full - bh - 6) / 40, 0, 1))
        if r > 0: one[y + bh // 2:min(y + full, h), x + 4:x + bw - 4] = 1
        s = cv2.resize(one.astype(np.float32), (w // 4, h // 4), interpolation=cv2.INTER_AREA)
        s = cv2.GaussianBlur(s, (0, 0), 7); s = np.roll(s, 5, axis=0); s[:5] = 0
        ramp = np.clip((y + bh - 30 - yy) / 170, 0, 1); ramp = ramp * ramp * (3 - 2 * ramp)
        field = np.maximum(field, s * gain * (1 - r + r * ramp))
    return field
