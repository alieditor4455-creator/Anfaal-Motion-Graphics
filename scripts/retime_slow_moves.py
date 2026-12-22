# slow the moving parts by SLOW, take the time back from longer still holds; same frame count, audio untouched
import numpy as np, subprocess, sys
src, out, SLOW = sys.argv[1], sys.argv[2], float(sys.argv[3])
W, H = 1080, 1920
a = np.fromfile(sys.argv[4], np.uint8).reshape(-1, 480, 270).astype(np.float32)
N = len(a); d = np.abs(np.diff(a, axis=0)).mean(axis=(1, 2))
mov = np.r_[d > 0.05, False]                       # mov[i]: frame i -> i+1 moves
# runs
runs = []; i = 0
while i < N - 1:
    j = i
    while j < N - 1 and mov[j] == mov[i]: j += 1
    runs.append((i, j, bool(mov[i]))); i = j
# short holds (<8 frames) belong to motion (eases), stretch them too
seg = [(s, e, m or (e - s) < 8) for s, e, m in runs]
M = sum(e - s for s, e, m in seg if m); Hh = sum(e - s for s, e, m in seg if not m)
k = (SLOW - 1) * M / Hh                            # fraction removed from each long hold
print('motion', M, 'hold', Hh, 'hold shrink', round(k, 3))
# per-source-step output duration
dur = np.array([SLOW if m else 1 - k for s, e, m in seg for _ in range(e - s)])
T = np.r_[0, np.cumsum(dur)]                       # output time of source frame i
assert abs(T[-1] - (N - 1)) < 1e-6
srcpos = np.interp(np.arange(N), T, np.arange(N))  # source position for each output frame
dec = subprocess.Popen(['ffmpeg', '-v', 'error', '-i', src, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], stdout=subprocess.PIPE)
enc = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', '60', '-i', '-',
    '-i', src, '-map', '0:v', '-map', '1:a', '-c:a', 'copy', '-c:v', 'libx264', '-crf', '10', '-preset', 'slow', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', out], stdin=subprocess.PIPE)
buf = {}; nxt = 0
def get(i):
    global nxt
    while nxt <= i:
        buf[nxt] = np.frombuffer(dec.stdout.read(W * H * 3), np.uint8).reshape(H, W, 3); nxt += 1
        for kk in [x for x in buf if x < nxt - 3]: del buf[kk]
    return buf[i]
for p in srcpos:
    i0 = int(np.floor(p)); f = p - i0; i1 = min(i0 + 1, N - 1)
    A = get(i0).astype(np.float32)
    fr = A if f < 1e-3 else A * (1 - f) + get(i1).astype(np.float32) * f
    enc.stdin.write(np.clip(fr + 0.5, 0, 255).astype(np.uint8).tobytes())
enc.stdin.close(); enc.wait(); dec.wait()
