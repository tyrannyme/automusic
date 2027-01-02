"""The name as solid letters, for stage.js: python name.py FONT WORD OUT
Needs numpy, fonttools, uharfbuzz and mapbox_earcut. One unit is one em, the front lies at z 0."""
import gzip, json, struct, sys
import numpy as np, uharfbuzz as hb, mapbox_earcut as earcut
from fontTools.ttLib import TTFont
from fontTools.pens.recordingPen import DecomposingRecordingPen

font, word, out = sys.argv[1:4]
DEEP, EDGE, STEPS, TRACK = 0.15, 0.009, 3, -0.045
f = TTFont(font); glyphs = f.getGlyphSet(); em = f["head"].unitsPerEm; order = f.getGlyphOrder()
buf = hb.Buffer(); buf.add_str(word); buf.guess_segment_properties()
hb.shape(hb.Font(hb.Face(hb.Blob.from_file_path(font))), buf)

def outline(name):
    pen = DecomposingRecordingPen(glyphs); glyphs[name].draw(pen); rings, ring = [], []
    for op, a in pen.value:
        if op == "moveTo": ring = [a[0]]
        elif op == "lineTo": ring.append(a[0])
        elif op == "qCurveTo":
            pts = list(a); last = ring[-1]
            for i, c in enumerate(pts[:-1]):
                end = pts[-1] if i == len(pts) - 2 else ((c[0] + pts[i + 1][0]) / 2, (c[1] + pts[i + 1][1]) / 2)
                for k in range(1, 9):
                    t = k / 8; ring.append(tuple((1 - t) ** 2 * last[j] + 2 * t * (1 - t) * c[j] + t * t * end[j] for j in (0, 1)))
                last = end
        elif op == "curveTo":
            p0 = ring[-1]
            for k in range(1, 13):
                t = k / 12; ring.append(tuple((1 - t) ** 3 * p0[j] + 3 * t * (1 - t) ** 2 * a[0][j] + 3 * t * t * (1 - t) * a[1][j] + t ** 3 * a[2][j] for j in (0, 1)))
        elif op in ("closePath", "endPath"):
            r = np.array(ring, float); keep = np.hypot(*(r - np.roll(r, 1, 0)).T) > 0.6; rings.append(r[keep] / em)
    return rings

P, N, I = [], [], []
def add(p, n): P.append(p); N.append(n); return len(P) - 1
pen = 0
for info, pos in zip(buf.glyph_infos, buf.glyph_positions):
    rings = outline(order[info.codepoint]); x = pen + pos.x_offset / em; pen += pos.x_advance / em + TRACK
    if not rings: continue
    area = lambda r: 0.5 * np.sum(r[:, 0] * np.roll(r[:, 1], -1) - np.roll(r[:, 0], -1) * r[:, 1])
    big = max(rings, key=lambda r: abs(area(r)))
    if area(big) < 0: rings = [r[::-1] for r in rings]      # the outside runs to the left, holes to the right
    caps = []
    for r in rings:
        r = r + [x, 0]; d = np.roll(r, -1, 0) - r; d /= np.hypot(*d.T)[:, None]
        after = np.stack([d[:, 1], -d[:, 0]], 1); before = np.roll(after, 1, 0)
        miter = after + before; miter /= np.maximum(0.5, (miter * after).sum(1))[:, None]
        hard = (after * before).sum(1) < 0.82
        soft = after + before; soft /= np.hypot(*soft.T)[:, None] + 1e-9
        caps.append(r - miter * EDGE)
        rows = []
        for back in (0, 1):
            for j in range(STEPS + 1):
                a = (j if not back else STEPS - j) / STEPS * np.pi / 2; ins = EDGE * (1 - np.sin(a)); z = -EDGE * (1 - np.cos(a))
                if back: z = -DEEP - z
                up = np.cos(a) * (-1 if back else 1)
                rows.append((ins, z, np.sin(a), up))
        n = len(r)
        for i in range(n):
            k = (i + 1) % n
            na = after[i] if hard[i] else soft[i]; nb = after[i] if hard[k] else soft[k]
            line = [(add((*(r[i] - miter[i] * ins), z), (*(na * s), up)), add((*(r[k] - miter[k] * ins), z), (*(nb * s), up))) for ins, z, s, up in rows]
            for (a, b), (c, e) in zip(line, line[1:]): I += [a, c, b, b, c, e]
    # one face with holes for each outside ring
    outer = [c for c in caps if area(c) > 0]; holes = [c for c in caps if area(c) <= 0]
    inside = lambda h, o: sum((o[i][1] > h[0][1]) != (o[i - 1][1] > h[0][1]) and h[0][0] < (o[i - 1][0] - o[i][0]) * (h[0][1] - o[i][1]) / (o[i - 1][1] - o[i][1]) + o[i][0] for i in range(len(o))) % 2
    for o in outer:
        loops = [o] + [h for h in holes if inside(h, o)]; v = np.concatenate(loops)
        t = earcut.triangulate_float64(v, np.cumsum([len(l) for l in loops]).astype(np.uint32)).reshape(-1, 3)
        for z, nz in ((0, 1), (-DEEP, -1)):
            at = [add((*q, z), (0, 0, nz)) for q in v]
            for a, b, c in t:
                p, q = v[b] - v[a], v[c] - v[a]; turn = (p[0] * q[1] - p[1] * q[0]) * nz
                I += [at[a], at[b], at[c]] if turn > 0 else [at[a], at[c], at[b]]
P, N, I = np.array(P), np.array(N, float), np.array(I)
# the same point with the same direction once
key = np.round(np.concatenate([P * 2e4, N * 400], 1)).astype(int)
_, first, same = np.unique(key, axis=0, return_index=True, return_inverse=True)
rank = np.argsort(np.argsort(first)); first = np.sort(first); I = rank[same.ravel()][I]; P, N = P[first], N[first]; N /= np.linalg.norm(N, axis=1)[:, None]
c = (P.min(0) + P.max(0)) / 2; s = float(np.abs(P - c).max()); v = len(P); assert v < 65536
head = json.dumps(dict(v=v, i=len(I), c=[round(float(q), 5) for q in c], s=round(s, 5), uv=False)).encode(); head += b" " * (-(4 + len(head)) % 4)
plane = lambda a, t: np.asarray(a).T.astype(t).tobytes()
four = lambda a, w: np.concatenate([a, np.full((v, 1), w)], 1)
data = struct.pack("<I", len(head)) + head + plane(four(np.round((P - c) / s * 32767), 0), "<i2") + plane(four(np.round(N * 32767), 32767), "<i2") \
    + plane(np.tile([204, 204, 204, 3], (v, 1)), "u1") + np.diff(I, prepend=0).astype("<i2").tobytes()
open(out, "wb").write(gzip.compress(data, 9, mtime=0)); print(word, v, "points", len(I) // 3, "faces", P.min(0), P.max(0))
