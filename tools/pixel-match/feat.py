"""Measure a Finder window screenshot (2x) with fixed, deterministic rules.

Every position is in points (pixels / 2), relative to the centre of the red
traffic light, so screenshots cropped differently are comparable.
Run: feat.py IMAGE [--json]
"""
import json, sys
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

S = 2.0  # pixels per point


def load(p):
    return np.asarray(Image.open(p).convert('RGB')).astype(np.int16)


def blobs(mask, min_area):
    lab, n = ndi.label(mask)
    out = []
    for i, sl in enumerate(ndi.find_objects(lab), 1):
        area = int((lab[sl] == i).sum())
        if area >= min_area:
            ys, xs = sl
            out.append(dict(x0=xs.start, x1=xs.stop, y0=ys.start, y1=ys.stop, area=area,
                            cx=(xs.start + xs.stop - 1) / 2, cy=(ys.start + ys.stop - 1) / 2))
    return out


def lights(im):
    r, g, b = im[..., 0], im[..., 1], im[..., 2]
    spec = {'red': (r > 200) & (r - g > 90) & (r - b > 90),
            'yellow': (r > 210) & (g > 165) & (g < 220) & (b < 115) & (r - b > 110),
            'green': (r < 140) & (g > 165) & (g - r > 60) & (g - b > 60)}
    res = {}
    for k, m in spec.items():
        cands = [o for o in blobs(m, 150) if 0.8 < (o['x1'] - o['x0']) / (o['y1'] - o['y0']) < 1.25]
        cands.sort(key=lambda o: (o['cy'], o['cx']))   # top-most
        res[k] = cands[0]
    return res


def lum(im):
    return im @ np.array([0.299, 0.587, 0.114])


def measure(path):
    im = load(path)
    H, W, _ = im.shape
    L = lum(im)
    tl = lights(im)
    ox, oy = tl['red']['cx'], tl['red']['cy']
    P = lambda v, o: round((v - o) / S, 1)
    f = {}
    f['light_diameter'] = round((tl['red']['x1'] - tl['red']['x0']) / S, 1)
    f['yellow_dx'] = P(tl['yellow']['cx'], ox)
    f['green_dx'] = P(tl['green']['cx'], ox)

    # Content background: median of a patch well inside the content area, below the toolbar.
    def px(xpt, ypt):
        return int(round(ox + xpt * S)), int(round(oy + ypt * S))

    # Sidebar right edge: the column (100-250pt right of the red light) where the per-column
    # median luminance over a tall band changes most, i.e. a hairline or a fill step.
    band = L[int(oy + 60 * S):int(oy + 480 * S)]
    xs = np.arange(int(ox + 100 * S), int(ox + 250 * S))
    med = np.median(band[:, xs[0] - 4:xs[-1] + 4], 0)
    jump = np.abs(med[4:-4] - med[:-8])
    x = xs[int(np.argmax(jump))]
    f['sidebar_right'] = P(x, ox)
    f['sidebar_fill_lum'] = int(np.median(band[:, int(ox + 20 * S):int(ox + 40 * S)]))
    # Sidebar left/top/bottom edges: first pixel that differs from the sidebar fill when walking out.
    sb_fill = np.median(L[int(oy + 330 * S), int(ox + 20 * S):int(ox + 40 * S)])
    col = L[:, int(ox + 60 * S)]
    yy = int(oy)
    while yy > 0 and abs(col[yy] - sb_fill) < 6:
        yy -= 1
    f['sidebar_top'] = P(yy, oy)
    # Sidebar left edge: same rule as the right edge, over columns 30pt left to 10pt right of
    # the red light, using the per-column median of the same tall band (text can't move it).
    xs = np.arange(int(ox - 30 * S), int(ox + 10 * S))
    med = np.median(band[:, xs[0] - 4:xs[-1] + 4], 0)
    jump = np.abs(med[4:-4] - med[:-8])
    f['sidebar_left'] = P(xs[int(np.argmax(jump))], ox)

    # Toolbar capsules: on the row 12pt above the light centre, find runs brighter than the
    # content background (capsule fill), right of the sidebar.
    yr = int(round(oy - 12 * S))
    seg = L[yr]
    cbg = np.median(seg[int(ox + (f['sidebar_right'] + 4) * S):])
    start = int(ox + (f['sidebar_right'] + 4) * S)
    on = np.abs(seg[start:] - cbg) > 3
    runs, i = [], 0
    while i < len(on):
        if on[i]:
            j = i
            while j < len(on) and on[j]:
                j += 1
            if j - i > 40:
                runs.append((start + i, start + j))
            i = j
        else:
            i += 1
    f['capsules'] = []
    for a, b in runs:
        c = (a + b) // 2
        colc = L[:, c]
        t = int(oy)
        while t > 0 and abs(colc[t - 1] - cbg) > 3:
            t -= 1
        bt = int(oy)
        # walk down from the row above the centre, skipping icon pixels: use the run row's column at the left edge + 6px
        colx = L[:, a + 6]
        t2 = yr
        while t2 > 0 and abs(colx[t2 - 1] - cbg) > 3:
            t2 -= 1
        b2 = yr
        while b2 < H - 1 and abs(colx[b2 + 1] - cbg) > 3:
            b2 += 1
        f['capsules'].append(dict(x=P(a, ox), w=round((b - a) / S, 1), top=P(t2, oy), h=round((b2 - t2 + 1) / S, 1)))

    # Folder icons: big blue blobs in the content area.
    r, g, b = im[..., 0], im[..., 1], im[..., 2]
    blue = (b > 200) & (b - r > 60) & (g > 140)
    blue[:, :int(ox + (f['sidebar_right'] + 4) * S)] = False
    blue[:int(oy + 30 * S)] = False
    fol = [o for o in blobs(blue, 3000)]
    fol.sort(key=lambda o: (round(o['y0'] / 40), o['x0']))
    f['folder_count'] = len(fol)
    if fol:
        first = fol[0]
        f['folder_w'] = round((first['x1'] - first['x0']) / S, 1)
        f['folder_h'] = round((first['y1'] - first['y0']) / S, 1)
        f['folder0_x'] = P(first['x0'], ox)
        f['folder0_y'] = P(first['y0'], oy)
        row0 = [o for o in fol if abs(o['y0'] - first['y0']) < 8]
        if len(row0) > 1:
            f['col_pitch'] = round(np.median(np.diff([o['x0'] for o in row0])) / S, 1)
        col0 = [o for o in fol if abs(o['x0'] - first['x0']) < 8]
        if len(col0) > 1:
            f['row_pitch'] = round(np.median(np.diff([o['y0'] for o in col0])) / S, 1)
        # Label under the first folder: bright text rows below the icon, within its column.
        x0, x1 = first['x0'] - 30, first['x1'] + 30
        band = L[first['y1']:first['y1'] + int(60 * S), x0:x1] > 150
        rows = np.where(band.any(1))[0]
        if len(rows):
            f['label0_top'] = round(rows[0] / S, 1)
            f['label0_height'] = round((rows[-1] - rows[0] + 1) / S, 1)

    # Sidebar text lines: rows inside the sidebar with bright text pixels.
    sx0, sx1 = int(ox + 30 * S), int(ox + (f['sidebar_right'] - 10) * S)
    txt = (L[:, sx0:sx1] > 170).any(1)
    txt[:int(oy + 15 * S)] = False
    lines, i = [], 0
    while i < H:
        if txt[i]:
            j = i
            while j < H and txt[j]:
                j += 1
            if j - i > 10:
                lines.append((P(i, oy), round((j - i) / S, 1)))
            i = j
        else:
            i += 1
    f['sidebar_lines'] = lines[:4]
    if len(lines) > 1:
        f['sidebar_row_pitch'] = round(lines[1][0] - lines[0][0], 1)

    # Colours (sRGB), medians of small empty patches.
    def patch(xpt, ypt, r=4):
        x, y = px(xpt, ypt)
        return [int(v) for v in np.median(im[y - r:y + r, x - r:x + r].reshape(-1, 3), 0)]
    f['content_lum'] = int(cbg)
    f['color_content_bg'] = patch(f['sidebar_right'] + 200, 300)
    f['color_toolbar_bg'] = patch(f['sidebar_right'] + 220, -14)
    if f['capsules']:
        c0 = f['capsules'][0]
        f['color_capsule'] = patch(c0['x'] + 5, -12)
    return f


if __name__ == '__main__':
    f = measure(sys.argv[1])
    print(json.dumps(f, indent=1) if '--json' not in sys.argv else json.dumps(f))
