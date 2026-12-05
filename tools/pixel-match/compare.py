"""Compare a render against the real Finder screenshot with fixed tolerances.
Run: compare.py REAL.png OURS.png [diff_out.png]
Positions/sizes in points (±1.5pt pass), colours sRGB (±6 per channel pass).
Also: whole-window luminance comparison after aligning both on the red traffic light.
"""
import sys, json, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from PIL import Image
from feat import measure, lights, load, lum

POS_TOL, COL_TOL = 1.5, 6


def flat(f):
    out = {}
    for k, v in f.items():
        if k == 'capsules':
            names = ['nav', 'views', 'sortby', 'actions', 'search']
            for i, c in enumerate(v[:5]):
                for kk in ('x', 'w'):
                    out[f'capsule_{names[i]}_{kk}'] = c[kk]
            out['capsule_count'] = len(v)
        elif k == 'sidebar_lines':
            for i, (y, h) in enumerate(v[:2]):
                out[f'sidebar_line{i}_y'] = y
        elif k in ('sidebar_fill_lum', 'content_lum'):
            out[k] = v
        else:
            out[k] = v
    return out


def window_crop(path):
    im = load(path)
    r = lights(im)['red']
    x0, y0 = int(round(r['cx'] - 51)), int(round(r['cy'] - 52))
    return lum(im)[y0:y0 + 1254, x0:x0 + 2040]


real, ours = flat(measure(sys.argv[1])), flat(measure(sys.argv[2]))
rows, fails = [], 0
for k in real:
    a, b = real[k], ours.get(k)
    if isinstance(a, list):
        ok = b is not None and all(abs(x - y) <= COL_TOL for x, y in zip(a, b))
    elif k.endswith('count'):
        ok = a == b
    elif k.endswith('lum'):
        ok = b is not None and abs(a - b) <= COL_TOL
    else:
        ok = b is not None and abs(a - b) <= POS_TOL
    fails += not ok
    rows.append((k, a, b, 'PASS' if ok else 'FAIL'))
for k, a, b, s in rows:
    print(f'{s}  {k:28s} real={a!s:18s} ours={b!s}')
A, B = window_crop(sys.argv[1]), window_crop(sys.argv[2])
h, w = min(A.shape[0], B.shape[0]), min(A.shape[1], B.shape[1])
d = np.abs(A[:h, :w] - B[:h, :w])
print(f'\n{len(rows) - fails}/{len(rows)} measurements within tolerance')
print(f'window luminance: mean abs diff {d.mean():.2f}/255, pixels within 10 levels {100 * (d <= 10).mean():.1f}%')
if len(sys.argv) > 3:
    Image.fromarray(np.clip(d * 3, 0, 255).astype(np.uint8)).save(sys.argv[3])
