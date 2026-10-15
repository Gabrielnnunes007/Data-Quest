"""Tileable dark dungeon stone wall, generated procedurally (no external art)."""
import numpy as np
from PIL import Image, ImageFilter

rng = np.random.default_rng(7)
W = H = 512


def value_noise(size, cells, rng):
    """Tileable value noise: random lattice, bilinear upsampled with wrap."""
    lat = rng.random((cells, cells))
    ys = np.linspace(0, cells, size, endpoint=False)
    y0 = np.floor(ys).astype(int)
    fy = ys - y0
    fy = fy * fy * (3 - 2 * fy)
    x0, fx = y0, fy
    y1 = (y0 + 1) % cells
    x1 = y1
    a = lat[np.ix_(y0, x0)]
    b = lat[np.ix_(y0, x1)]
    c = lat[np.ix_(y1, x0)]
    d = lat[np.ix_(y1, x1)]
    fxg = fx[None, :]
    fyg = fy[:, None]
    return (a * (1 - fxg) + b * fxg) * (1 - fyg) + (c * (1 - fxg) + d * fxg) * fyg


def fbm(size, rng, octaves=(4, 8, 16, 32, 64), weights=(0.4, 0.25, 0.17, 0.11, 0.07)):
    out = np.zeros((size, size))
    for cells, w in zip(octaves, weights):
        out += w * value_noise(size, cells, rng)
    return out


grain = fbm(W, rng)
fine = value_noise(W, 128, rng)

# Brick layout: 8 rows of 64px, bricks 128px wide, every other row offset by 64px.
row_h, mortar = 64, 4
yy, xx = np.mgrid[0:H, 0:W]
row = yy // row_h
in_y = yy % row_h
# Each row: random brick widths that add up to W, so the tile still wraps.
col = np.zeros((H, W), int); in_x = np.zeros((H, W), int); bw = np.zeros((H, W), int)
for r_ in range(H // row_h):
    widths = []
    while sum(widths) < W:
        widths.append(int(rng.integers(70, 170)))
    widths[-1] -= sum(widths) - W
    if widths[-1] < 40:
        last = widths.pop(); widths[-1] += last
    start = int(rng.integers(0, W))
    edges = np.cumsum([0] + widths)
    xs = (np.arange(W) - start) % W
    c = np.searchsorted(edges, xs, side='right') - 1
    sl = slice(r_ * row_h, (r_ + 1) * row_h)
    col[sl] = c[None, :]
    in_x[sl] = (xs - edges[c])[None, :]
    bw[sl] = np.array(widths)[c][None, :]
# Distance to the brick edge, for mortar and bevel.
edge = np.minimum.reduce([in_x, bw - 1 - in_x, in_y, row_h - 1 - in_y]).astype(float)

brick_id = row * 16 + col
brick_tone = rng.random(brick_id.max() + 1)
tone = brick_tone[brick_id]

base = 0.16 + 0.10 * tone + 0.22 * (grain - 0.5) + 0.06 * (fine - 0.5)
bevel = np.clip(edge / 7.0, 0, 1)
lum = base * (0.55 + 0.45 * bevel)
# Light from above: top edge of each brick slightly lit, bottom darker.
lum += 0.03 * np.clip(1 - in_y / 6.0, 0, 1) * (edge > mortar)
lum -= 0.04 * np.clip(1 - (row_h - 1 - in_y) / 6.0, 0, 1)
lum = np.where(edge < mortar, 0.03 + 0.03 * fine, lum)

# Cracks: short random walks across some bricks.
cracks = np.zeros((H, W))
for _ in range(14):
    x, y = rng.integers(0, W), rng.integers(0, H)
    ang = rng.random() * np.pi * 2
    for _ in range(rng.integers(20, 60)):
        ang += rng.normal(0, 0.18)
        x = (x + np.cos(ang) * 1.6) % W
        y = (y + np.sin(ang) * 1.6) % H
        cracks[int(y), int(x)] = 1
crack_img = Image.fromarray((cracks * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.5))
lum -= 0.16 * np.clip(np.asarray(crack_img) / 128.0, 0, 1)

# Colour: cold blue-grey stone, with old dried-blood stains running down a few bricks.
r = lum * 0.92
g = lum * 0.94
b = lum * 1.12
stain_noise = fbm(W, rng, octaves=(4, 8, 16), weights=(0.5, 0.3, 0.2))
streak = value_noise(W, 64, rng)
stain = np.clip((stain_noise - 0.66) * 5, 0, 1) * (0.55 + 0.45 * streak)
stain *= np.clip(in_y / row_h + 0.3, 0, 1)  # heavier lower on each brick, as if it dripped
r = r * (1 - 0.15 * stain) + 0.05 * stain
g = g * (1 - 0.6 * stain)
b = b * (1 - 0.6 * stain)

rgb = np.clip(np.stack([r, g, b], -1), 0, 1)
img = Image.fromarray((rgb * 255).astype(np.uint8))
img.save('src/components/art/backdrop/stone-wall.webp', quality=72, method=6)
img.save('/tmp/stone-wall.png')
# Preview: 2x2 tiles to check the seams.
prev = Image.new('RGB', (W * 2, H * 2))
for i in range(2):
    for j in range(2):
        prev.paste(img, (i * W, j * H))
prev.save('/tmp/stone-wall-preview.png')
print('ok')
