# Pixel match against a real Finder screenshot

Measures a 2x Finder screenshot with fixed rules (traffic lights as origin, points = px/2) and
compares it with a render of this app at the same window size.

```sh
uv pip install numpy pillow scipy
node render.mjs ours.png            # needs headless Chrome on :9333 and the app on :30885
python3 compare.py real.png ours.png diff.png
```
Tolerances: positions ±1.5pt, colours ±6 per sRGB channel.
