"""Turn the painted sheets (m_*.png, white paper) into cropped logos with a transparent background."""
import numpy as np
from PIL import Image
from scipy.ndimage import binary_dilation, label

for name in ('brush', 'pastel', 'pencil', 'marker'):
    rgb = np.asarray(Image.open(f'm_{name}.png').convert('RGB')).astype(float)
    alpha = 1 - rgb.min(axis=2) / 255
    # drop stray specks that are not close to the lettering
    groups, count = label(binary_dilation(alpha > .03, iterations=12))
    sizes = np.bincount(groups.ravel()); sizes[0] = 0
    alpha = np.where(sizes[groups] > 700, alpha, 0)
    safe = np.maximum(alpha, 1e-6)[..., None]
    colour = np.clip((rgb - 255 * (1 - safe)) / safe, 0, 255) * (alpha > 0)[..., None]
    out = np.dstack([colour, alpha * 255]).round().astype('uint8')
    ys, xs = np.nonzero(alpha > .03)
    pad = 24
    box = (max(xs.min() - pad, 0), max(ys.min() - pad, 0), xs.max() + pad, ys.max() + pad)
    logo = Image.fromarray(out, 'RGBA').crop(box)
    logo.save(f'../violella-{name}.png', optimize=True)
    print(name, logo.size)
