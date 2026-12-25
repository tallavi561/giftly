"""Paint the V with its flower (site icon) in the same brush as the logo, with a bolder V so it holds at 16px.
The flower keeps its size and place from the logo. Writes ../violella-icon.png and the reduced copies the app uses in frontend/public."""
import numpy as np
from PIL import Image
import media as m

THIN, THICK = 40, 96
PUBLIC = '../../../frontend/public/'
# (points, width at the start and end of the stroke relative to its middle)
STROKES = [
    ([(-118, -372), (-70, -452), (5, -490), (68, -455), (88, -360), (92, -230), (104, -90), (122, 30)], (.6, .62)),
    ([(121, 24), (162, -95), (222, -245), (295, -392), (366, -484), (430, -508)], (.45, 1)),
]


def round_ends(width, q):
    """Half-circle ends instead of a flat cut. q is the distance along the stroke."""
    radius = np.maximum(width / 2, 1)
    distance = np.minimum(q, q[-1] - q)
    return width * np.sqrt(np.clip(1 - np.clip(1 - distance / radius, 0, 1) ** 2, .0004, 1))


def stroke(points, ends, seed):
    """Alpha of one brush stroke: thick going down, thin going up."""
    c = m.pt(m.curve(points))
    d = np.gradient(c, axis=0)
    down = m.G(np.clip(d[:, 1] / (np.hypot(*d.T) + 1e-9), -1, 1), 25)
    along = np.linspace(0, 1, len(c))

    def width(t, q):
        w = THIN + (THICK - THIN) * np.clip(np.interp(t, along, down) * .75 + .35, 0, 1)
        w = w * m.wob(seed, 260, .04)(q) * np.interp(t, [0, .1, .84, 1], [ends[0], 1, 1, ends[1]])
        return round_ends(w, q)

    a = m.track(c, width, lambda t, q: 1.15 + 0 * t, (.12, 20, 520), seed, .10, None, .03, .8, 30)
    return np.clip((a - .3 - m.PAPER * .12) * 4, 0, 1)


cv = m.new()
for i, (angle, length, half, c1, c2) in enumerate(m.PET):
    mask, streaks = m.fill(m.pshape(angle, length, half), angle, i + 20, .05, 14, 800)
    alpha = np.clip((mask * (1.12 + .1 * streaks) - .3 - m.PAPER * .2) * 4, 0, 1) * .95
    mix = np.clip(.3 + .3 * m.noise(20, i + 5) + .15 * streaks, 0, 1)
    cv = m.paint(cv, alpha, c1, c2, mix, 'm')
# both strokes as one shape, so no seam shows where they meet
letter = np.maximum(*(stroke(points, ends, i + 1) for i, (points, ends) in enumerate(STROKES)))
letter = np.maximum(letter, np.clip((m.G(letter, 14) - .42) * 9, 0, 1))  # fills the small step at the tip
cv = m.paint(cv, letter, m.V, m.V2, np.clip(.2 + .28 * m.noise(26, 10), 0, 1))
cv = m.dotfill(cv, m.FC, 17, m.V, m.V, 33, .06, .05)

alpha = 1 - cv.min(axis=2) / 255
safe = np.maximum(alpha, 1e-6)[..., None]
colour = np.clip((cv - 255 * (1 - safe)) / safe, 0, 255) * (alpha > 0)[..., None]
im = Image.fromarray(np.dstack([colour, alpha * 255]).round().astype('uint8'), 'RGBA')
ys, xs = np.nonzero(alpha > .05)
crop = im.crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1))
side = int(max(crop.size) * 1.02)
icon = Image.new('RGBA', (side, side))
icon.paste(crop, ((side - crop.width) // 2, (side - crop.height) // 2))
icon.resize((512, 512), Image.LANCZOS).save('../violella-icon.png', optimize=True)

icon.resize((96, 96), Image.LANCZOS).save(PUBLIC + 'favicon.png', optimize=True)
touch = Image.new('RGB', (180, 180), 'white')  # iOS shows transparency as black
small = icon.resize((148, 148), Image.LANCZOS)
touch.paste(small, (16, 16), small)
touch.save(PUBLIC + 'apple-touch-icon.png', optimize=True)
