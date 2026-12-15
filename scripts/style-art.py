"""
Style art (Task 90): CC0 / public-domain photos turned into each genre family's print look, for
the style tiles and the lab banners. Research: docs/research/style-picker.md.

  uv run --with pillow --with numpy python scripts/style-art.py            # every picture
  uv run --with pillow --with numpy python scripts/style-art.py diskopop   # some
  uv run --with pillow --with numpy python scripts/style-art.py --try <photo> <out-prefix>

Reads scripts/style-art.json (per id: the photo's url, page, creator, licence, look, crop focus),
keeps the downloaded photos in sample-crate/art/ (git-ignored), writes app/public/art/<id>.webp
(480 x 360) and the credits table docs/design/art-sources.md.

The looks, one per family (sources in the research doc):
- neon      synthwave / outrun: midnight → violet → magenta → cyan, scanlines, glow (dance)
- riso      risograph: two fluorescent spot inks, grain, misregistered, on paper (pop)
- bluenote  Reid Miles' Blue Note covers: hard duotone, one bold ink with black (jazz)
- linocut   carved block print: one ink on warm paper, cut lines in the light areas (folk)
- lofi      lofi hip hop: washed pastel night, film grain, colour bleed, soft (chill)
"""
import io
import json
import sys
import urllib.request
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter, ImageOps

ROOT = Path(__file__).resolve().parent.parent
CONFIG = ROOT / 'scripts' / 'style-art.json'
RAW = ROOT / 'sample-crate' / 'art'
OUT = ROOT / 'app' / 'public' / 'art'
CREDITS = ROOT / 'docs' / 'design' / 'art-sources.md'
W, H = 480, 360


def hex_rgb(h: str) -> np.ndarray:
    return np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)], dtype=np.float32) / 255


def gradient_map(lum: np.ndarray, stops: list[str]) -> np.ndarray:
    """Luminance 0..1 → colours along evenly spaced stops."""
    cols = np.stack([hex_rgb(s) for s in stops])
    pos = np.clip(lum, 0, 1) * (len(stops) - 1)
    i = np.clip(pos.astype(int), 0, len(stops) - 2)
    f = (pos - i)[..., None]
    return cols[i] * (1 - f) + cols[i + 1] * f


def lum_of(img: Image.Image, cutoff: float = 1.0) -> np.ndarray:
    g = ImageOps.autocontrast(img.convert('L'), cutoff=cutoff)
    return np.asarray(g, dtype=np.float32) / 255


def grain(shape, amount: float, seed: int) -> np.ndarray:
    return np.random.default_rng(seed).normal(0, amount, shape).astype(np.float32)


def to_img(a: np.ndarray) -> Image.Image:
    return Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8))


def neon(img: Image.Image, seed: int) -> Image.Image:
    lum = lum_of(img, 2) ** 1.15
    rgb = gradient_map(lum, ['#090018', '#2a0a6b', '#b5179e', '#f72585', '#4cc9f0', '#f8f7ff'])
    glow = np.asarray(to_img(rgb).filter(ImageFilter.GaussianBlur(9)), dtype=np.float32) / 255
    rgb = 1 - (1 - rgb) * (1 - glow * 0.55)  # screen: the bright parts bloom
    rows = (np.arange(rgb.shape[0]) % 4 == 0)[:, None, None]
    rgb = np.where(rows, rgb * 0.78, rgb)  # scanlines
    return to_img(rgb + grain(rgb.shape[:2], 0.02, seed)[..., None])


def riso(img: Image.Image, seed: int) -> Image.Image:
    lum = lum_of(img, 1)
    rng = np.random.default_rng(seed)
    paper = hex_rgb('#f6efe0')
    pink, blue = hex_rgb('#ff48b0'), hex_rgb('#0078bf')
    # Ink coverage: the pink takes the mid-tones, the blue the shadows; stochastic grain like a duplicator.
    cov_pink = np.clip((0.85 - lum) * 1.6, 0, 1)
    cov_blue = np.clip((0.55 - lum) * 2.2, 0, 1)
    dot_pink = (rng.random(lum.shape) < cov_pink).astype(np.float32)
    dot_blue = (rng.random(lum.shape) < cov_blue).astype(np.float32)
    dot_pink = np.asarray(to_img(dot_pink).filter(ImageFilter.GaussianBlur(0.7)), dtype=np.float32) / 255
    dot_blue = np.roll(np.asarray(to_img(dot_blue).filter(ImageFilter.GaussianBlur(0.7)), dtype=np.float32) / 255, (3, -4), (0, 1))
    out = np.ones(lum.shape + (3,), np.float32) * paper
    out = out * (1 - dot_pink[..., None] * (1 - pink) * 0.95)  # multiply: inks overprint
    out = out * (1 - dot_blue[..., None] * (1 - blue) * 0.9)
    return to_img(out + grain(lum.shape, 0.025, seed + 1)[..., None])


def bluenote(img: Image.Image, seed: int, ink: str = '#00a3e0') -> Image.Image:
    lum = lum_of(img, 3)
    lum = np.clip((lum - 0.5) * 1.8 + 0.5, 0, 1)  # hard contrast
    rgb = gradient_map(lum, ['#0d0d0d', '#0d0d0d', ink, '#f4f1ea'])
    return to_img(rgb + grain(lum.shape, 0.015, seed)[..., None])


def linocut(img: Image.Image, seed: int, ink: str = '#1c1a17') -> Image.Image:
    g = ImageOps.autocontrast(img.convert('L'), cutoff=2).filter(ImageFilter.GaussianBlur(1.2))
    lum = np.asarray(g, dtype=np.float32) / 255
    rng = np.random.default_rng(seed)
    lum = lum + rng.normal(0, 0.06, lum.shape)  # a rough cut edge
    y = np.arange(lum.shape[0])[:, None]
    cuts = (np.sin(y * 0.9 + np.arange(lum.shape[1])[None, :] * 0.05) > 0.55) & (lum > 0.38) & (lum < 0.62)
    # The cut level follows the photo: about 45 % of it inked, whatever its exposure.
    t = float(np.quantile(lum, 0.45))
    cuts = (np.sin(y * 0.9 + np.arange(lum.shape[1])[None, :] * 0.05) > 0.55) & (lum > t - 0.1) & (lum < t + 0.12)
    inked = (lum < t) | cuts  # carved lines carry the mid-tones
    inked = np.asarray(to_img(inked.astype(np.float32)).filter(ImageFilter.MedianFilter(3)), dtype=np.float32) / 255
    paper, ink_c = hex_rgb('#efe3c8'), hex_rgb(ink)
    out = paper * (1 - inked[..., None]) + ink_c * inked[..., None]
    return to_img(out + grain(lum.shape, 0.03, seed + 1)[..., None])


def lofi(img: Image.Image, seed: int) -> Image.Image:
    lum = lum_of(img.filter(ImageFilter.GaussianBlur(1.0)), 1)
    rgb = gradient_map(lum * 0.92 + 0.04, ['#1f1d47', '#4b3f8c', '#a77bb8', '#f2a7a0', '#ffe2c4'])
    r = np.roll(rgb[..., 0], 2, 1); b = np.roll(rgb[..., 2], -2, 1)  # colour bleed
    rgb = np.stack([r, rgb[..., 1], b], -1)
    yy, xx = np.mgrid[0:rgb.shape[0], 0:rgb.shape[1]]
    v = 1 - 0.35 * (((xx / rgb.shape[1] - 0.5) ** 2 + (yy / rgb.shape[0] - 0.5) ** 2) * 2)  # vignette
    rgb = rgb * v[..., None]
    rows = (np.arange(rgb.shape[0]) % 3 == 0)[:, None, None]
    rgb = np.where(rows, rgb * 0.92, rgb)
    return to_img(rgb + grain(rgb.shape[:2], 0.045, seed)[..., None])


LOOKS = {'neon': neon, 'riso': riso, 'bluenote': bluenote, 'linocut': linocut, 'lofi': lofi}


def fit(img: Image.Image, focus: tuple[float, float] = (0.5, 0.5)) -> Image.Image:
    """Cover-crop to W x H around the focus point (fractions of the photo)."""
    return ImageOps.fit(img.convert('RGB'), (W, H), Image.LANCZOS, centering=focus)


def fetch(url: str, path: Path) -> Image.Image:
    if not path.exists():
        path.parent.mkdir(parents=True, exist_ok=True)
        req = urllib.request.Request(url, headers={'User-Agent': 'style-art-script/0.1'})
        path.write_bytes(urllib.request.urlopen(req, timeout=60).read())
    return Image.open(io.BytesIO(path.read_bytes()))


def render(pid: str, c: dict) -> None:
    img = fit(fetch(c['url'], RAW / f'{pid}{Path(c["url"].split("?")[0]).suffix or ".jpg"}'), tuple(c.get('focus', (0.5, 0.5))))
    look = LOOKS[c['look']]
    kwargs = {'ink': c['ink']} if 'ink' in c else {}
    OUT.mkdir(parents=True, exist_ok=True)
    look(img, sum(map(ord, pid)), **kwargs).save(OUT / f'{pid}.webp', 'WEBP', quality=72, method=6)


def credits(cfg: dict) -> None:
    rows = ['| Picture | Look | Photo | By | Licence |', '| --- | --- | --- | --- | --- |']
    for pid, c in cfg.items():
        rows.append(f"| `art/{pid}.webp` | {c['look']} | [{c['title']}]({c['page']}) | {c['creator']} | {c['license']} |")
    CREDITS.write_text(
        '# Art sources: the style tiles and lab banners\n\n'
        'Status: built (Task 90). Generated by `scripts/style-art.py` from `scripts/style-art.json`; do not edit\n'
        'by hand. Every photo is CC0 or public domain (licence policy: docs/research/README.md), turned\n'
        'into its family\'s print look by the script, so the files in `app/public/art/` are our own\n'
        'derivatives. The look per family: docs/research/style-picker.md.\n\n' + '\n'.join(rows) + '\n')


def main() -> None:
    args = sys.argv[1:]
    if args[:1] == ['--try']:
        img = fit(Image.open(args[1]))
        for name, look in LOOKS.items():
            look(img, 7).save(f'{args[2]}-{name}.webp', 'WEBP', quality=72, method=6)
        return
    cfg = json.loads(CONFIG.read_text())
    for pid in args or list(cfg):
        render(pid, cfg[pid])
        print('art', pid)
    credits(cfg)


if __name__ == '__main__':
    main()
