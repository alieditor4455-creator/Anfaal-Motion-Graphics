import numpy as np, cv2
BG = np.array([22, 18, 42], np.float32)

def fix(f):
    f = f.astype(np.float32)
    h, w = f.shape[:2]
    ld = (f - BG).mean(axis=2)
    card = np.clip((ld - 0.25) / 0.75, 0, 1)                  # background is exactly flat, so anything lighter is card
    hard = (card > 0.5).astype(np.uint8)
    ff = hard.copy(); m = np.zeros((h + 2, w + 2), np.uint8); cv2.floodFill(ff, m, (0, 0), 1)
    holes = ((ff == 0) & (hard == 0)).astype(np.float32)       # darker details enclosed by a card stay
    filled = np.maximum(card, holes)
    inside = cv2.GaussianBlur(filled, (0, 0), 1.0)
    # how strong the original shadow is right now (fades with the cards in transitions)
    dark = np.clip(BG.mean() - f.mean(axis=2), 0, None) * (1 - inside)
    sdark = cv2.resize(dark, (w // 8, h // 8), interpolation=cv2.INTER_AREA)
    sfill = cv2.resize(1 - inside, (w // 8, h // 8), interpolation=cv2.INTER_AREA)
    k = cv2.GaussianBlur(sdark, (0, 0), 12) / np.maximum(cv2.GaussianBlur(sfill, (0, 0), 12), 1e-3)
    gain = cv2.resize(np.clip(k / 2.5, 0, 1), (w, h), interpolation=cv2.INTER_LINEAR)
    # 1) remove the boxy shadow: outside the cards nothing may be darker than the background
    out = f * inside[..., None] + np.maximum(f, BG) * (1 - inside[..., None])
    # 2) soft rounded shadow from the card shape, offset down
    sm = cv2.resize(filled, (w // 4, h // 4), interpolation=cv2.INTER_AREA)
    sm = cv2.GaussianBlur(sm, (0, 0), 9)
    sm = np.roll(sm, 6, axis=0); sm[:6] = 0
    sh = cv2.resize(sm, (w, h), interpolation=cv2.INTER_LINEAR)
    out = out * (1 - 0.42 * sh * gain * (1 - inside))[..., None]
    return out
