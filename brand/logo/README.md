# Violella logo

Original hand-drawn lettering, not a font. The flower hangs from the curl of the V (one violet petal,
one in between, one light blue), and a red heart stands in for the o.

| File | Medium | Status |
| --- | --- | --- |
| `violella-brush.png` | Brush and gouache | **Chosen logo (2026-12-25)** |
| `violella-pastel.png` | Oil pastel | Kept as an alternative |
| `violella-pencil.png` | Coloured pencil | Kept as an alternative |
| `violella-marker.png` | Marker | Kept as an alternative |
| `violella-icon.png` | Brush and gouache | Site icon: the V with its flower, bolder than in the logo |

The app uses reduced copies in `frontend/public`: `violella-logo.webp`, `favicon.png`, `apple-touch-icon.png`.
`icon.py` writes the last two itself.

All files have a transparent background and are meant for light surfaces.

## Redrawing

Needs Python with `numpy`, `scipy` and `pillow`. `source/skel.py` holds the letter shapes,
`source/media.py` the paper and stroke engine, and each medium has its own script.

```
cd brand/logo/source
python brush.py && python pastel.py && python pencil.py && python marker.py
python export.py
python icon.py
```

The intermediate `m_*.png` sheets are not committed.
