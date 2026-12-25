"""Paint the flower on its own (site icon) in the same brush as the logo. Writes ../violella-icon.png."""
import numpy as np
from PIL import Image
import media as m

m.FC = (700, -110)
cv = m.new()
for i, (angle, length, half, c1, c2) in enumerate(m.PET):
    angle, length, half = {0: (-32, 1.0, 1.0), 1: (-90, 1.06, 1.0), 2: (-148, 1.0, 1.0)}[i][0], length * 2.6, half * 2.9
    mask, streaks = m.fill(m.pshape(angle, length, half), angle, i + 20, .05, 26, 900)
    alpha = np.clip((mask * (1.12 + .10 * streaks) - .3 - m.PAPER * .22) * 4, 0, 1) * .95
    mix = np.clip(.3 + .3 * m.noise(30, i + 5) + .15 * streaks, 0, 1)
    cv = m.paint(cv, alpha, c1, c2, mix, 'm')
cv = m.dotfill(cv, m.FC, 46, m.V, m.V, 33, .06, .1)

alpha = 1 - cv.min(axis=2) / 255
safe = np.maximum(alpha, 1e-6)[..., None]
colour = np.clip((cv - 255 * (1 - safe)) / safe, 0, 255) * (alpha > 0)[..., None]
im = Image.fromarray(np.dstack([colour, alpha * 255]).round().astype('uint8'), 'RGBA')
ys, xs = np.nonzero(alpha > .05)
crop = im.crop((xs.min(), ys.min(), xs.max(), ys.max()))
side = int(max(crop.size) * 1.04)
icon = Image.new('RGBA', (side, side))
icon.paste(crop, ((side - crop.width) // 2, (side - crop.height) // 2))
icon.resize((512, 512), Image.LANCZOS).save('../violella-icon.png', optimize=True)
