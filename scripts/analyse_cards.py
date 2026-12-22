"""usage: analyse_cards.py <frames dir> <analysis.pkl>  - card outlines + old shadow strength for every frame"""
import sys, os, glob, pickle
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import cv2
from multiprocessing import Pool
from shadowfix import analyse
def job(p): return analyse(cv2.cvtColor(cv2.imread(p), cv2.COLOR_BGR2RGB))
if __name__ == '__main__':
    fs = sorted(glob.glob(sys.argv[1] + '/f*.png')); cv2.setNumThreads(1)
    with Pool(os.cpu_count()) as p: R = p.map(job, fs, chunksize=8)
    pickle.dump(R, open(sys.argv[2], 'wb')); prev = None
    for i, (h, s) in enumerate(R):
        k = sorted([cv2.boundingRect(c) for c in h], key=lambda b: b[1]); k = [(x, y, x + w, y + hh) for x, y, w, hh in k]
        if prev is None or len(k) != len(prev) or any(abs(a - b) > 3 for p, q in zip(k, prev) for a, b in zip(p, q)): print(i, k, round(float(s.max()), 2)); prev = k
