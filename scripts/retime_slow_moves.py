"""HubBox card animations: new soft shadow + in-card motion slowed, card transitions frame-for-frame as in the source.
usage: retime_slow_moves.py <src.mp4> <frames dir> <small.gray 270x480> <analysis.pkl> <out.mp4> <clip: a1|a2> [slow=1.15]"""
import sys, os, pickle, subprocess
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, cv2
from multiprocessing import Pool
from shadowfix import compose, reveal_field, BG
src, fdir, gray, an, out, clip = sys.argv[1:7]; SLOW = float(sys.argv[7]) if len(sys.argv) > 7 else 1.15
W, H, FPS = 1080, 1920, 60
# per clip: card transitions (source frames, measured from outlines) and each card's full height by frame / top edge
CLIPS = {
    'a1': ([(18, 44), (147, 190), (255, 316), (429, 473)],
           lambda i, y: (422 if y < 400 else 724) if i < 291 else (881 if i < 448 else 1212)),
    'a2': ([(16, 46), (96, 124), (172, 226)],
           lambda i, y: 646 if i <= 200 or y < 400 else 1066),
}
TR, FULL = CLIPS[clip]
R = pickle.load(open(an, 'rb')); N = len(R); cv2.setNumThreads(1)

def settled():
    """between transitions the cards don't move: one steady outline + shadow per stretch (no flicker)"""
    res = {}
    edges = [0] + [x for t in TR for x in t] + [N]
    for a, b in zip(edges[::2], edges[1::2]):
        idx = list(range(a, b)); pick = idx[::max(1, len(idx) // 15)]
        if not any(R[i][0] for i in pick): continue
        ms = []
        for i in pick:
            m = np.zeros((H, W), np.uint8); [cv2.fillPoly(m, [c], 1) for c in R[i][0]]; ms.append(m)
        m = (np.mean(ms, axis=0) > 0.5).astype(np.uint8)
        cs, _ = cv2.findContours(m, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
        cs = [cv2.convexHull(c) for c in cs if cv2.contourArea(c) > 12000]
        fld = np.median([R[i][1] for i in pick], axis=0).astype(np.float32)
        for i in idx: res[i] = (cs, fld)
    return res
ST = settled()

def srcpos():
    a = np.fromfile(gray, np.uint8).reshape(-1, 480, 270).astype(np.float32)
    mov = np.abs(np.diff(a, axis=0)).mean(axis=(1, 2)) > 0.05
    i = 0
    while i < N - 1:                                           # very short pauses belong to the move around them
        j = i
        while j < N - 1 and mov[j] == mov[i]: j += 1
        if not mov[i] and j - i < 8: mov[i:j] = True
        i = j
    tr = np.zeros(N - 1, bool)
    for s, e in TR: tr[s:e] = True
    k = (SLOW - 1) * (mov & ~tr).sum() / (~mov & ~tr).sum()
    dur = np.where(tr, 1.0, np.where(mov, SLOW, 1 - k)); T = np.r_[0, np.cumsum(dur)]
    # land every transition on whole frames so its frames are never blended
    ax, ay = [0], [0]
    for s, e in TR: o = int(round(T[s])); ax += [s, e]; ay += [o, o + e - s]
    ax.append(N - 1); ay.append(N - 1); Q = np.zeros(N)
    for x0, x1, y0, y1 in zip(ax[:-1], ax[1:], ay[:-1], ay[1:]):
        Q[x0:x1 + 1] = y0 + (T[x0:x1 + 1] - T[x0]) * (y1 - y0) / (T[x1] - T[x0])
    print('hold shrink %.3f, transitions out frames %s, max drift %.2fs' % (k, [(ay[1 + 2 * i], ay[2 + 2 * i]) for i in range(len(TR))], np.abs(Q - np.arange(N)).max() / FPS), flush=True)
    return np.interp(np.arange(N), Q, np.arange(N))

def fulls(i, hulls):
    """full height of each card, to tell a real bottom edge from one still unrolling"""
    return [FULL(i, cv2.boundingRect(c)[1]) for c in hulls]

def one(i):
    f = cv2.cvtColor(cv2.imread(f'{fdir}/f{i + 1:04d}.png'), cv2.COLOR_BGR2RGB)
    if i in ST: return compose(f, *ST[i])
    if not any(a <= i < b for a, b in TR): return compose(f, *R[i])
    h, fld = R[i]
    return compose(f, h, reveal_field(h, min(1.0, float(fld.max())), fulls(i, h)), soft=True)

def frame(p):
    i = int(np.floor(p + 1e-6)); fr = p - i; o = one(i)
    if fr > 1e-3 and i + 1 < N: o = o * (1 - fr) + one(i + 1) * fr
    return np.clip(o + 0.5, 0, 255).astype(np.uint8).tobytes()

if __name__ == '__main__':
    P = srcpos()
    enc = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', '60', '-i', '-', '-i', src,
        '-map', '0:v', '-map', '1:a', '-c:a', 'copy', '-c:v', 'libx264', '-crf', '9', '-preset', 'medium',
        '-x264-params', 'aq-mode=3:aq-strength=1.2:deadzone-inter=6:deadzone-intra=6', '-pix_fmt', 'yuv420p', 
        '-movflags', '+faststart', out], stdin=subprocess.PIPE)
    with Pool(os.cpu_count()) as pool:
        for b in pool.imap(frame, P, chunksize=4): enc.stdin.write(b)
    enc.stdin.close(); assert enc.wait() == 0
