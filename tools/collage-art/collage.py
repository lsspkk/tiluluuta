# /// script
# requires-python = ">=3.10"
# dependencies = ["cairosvg>=2.7", "pillow>=10", "numpy>=1.26"]
# ///
"""
collage-art: procedural illustrations from open-source vector icons.

One JSON spec describes pictures: a procedural vector background (gradients, a striped sun, a
perspective grid, sun rays, waves, hills, a city skyline, stars, confetti, halftone dots ...),
a collage of icons over it (one big hero, a Poisson-disk scatter, a wallpaper tapestry or a
ring), drawn as stickers with outlines and shadows; then raster effects (gradient map,
posterize, pixelate, halftone, risograph, cartoon grid, scanlines, glow, grain, paper,
vignette). Seeded: the same spec gives the same picture.

  uv run collage.py spec.json                 # every picture in the spec
  uv run collage.py spec.json diskopop pop    # some of them
  uv run collage.py spec.json --sheet out.jpg # also a contact sheet of the results

Icons, fetched once into .cache/icons/ (each set's licence: README.md):
  lucide:<name>                      Lucide (ISC)               https://lucide.dev
  tabler:<name>                      Tabler Icons outline (MIT) https://tabler.io/icons
  gi:<author>/<name>                 game-icons.net (CC BY 3.0, credit the author)
"""
from __future__ import annotations

import io
import json
import math
import random
import re
import sys
import urllib.request
from copy import deepcopy
from pathlib import Path

import cairosvg
import numpy as np
from PIL import Image, ImageFilter

HERE = Path(__file__).resolve().parent
CACHE = HERE / '.cache' / 'icons'
SOURCES = {
    'lucide': 'https://cdn.jsdelivr.net/npm/lucide-static/icons/{}.svg',
    'tabler': 'https://cdn.jsdelivr.net/npm/@tabler/icons/icons/outline/{}.svg',
    'gi': 'https://cdn.jsdelivr.net/gh/game-icons/icons@master/{}.svg',
}


# ---------------------------------------------------------------- icons

class Icon:
    """An icon's inner SVG, its box, and whether it is drawn with strokes (Lucide, Tabler) or filled (game-icons)."""

    def __init__(self, ref: str):
        kind, name = ref.split(':', 1)
        path = CACHE / kind / f'{name.replace("/", "__")}.svg'
        if not path.exists():
            path.parent.mkdir(parents=True, exist_ok=True)
            req = urllib.request.Request(SOURCES[kind].format(name), headers={'User-Agent': 'collage-art/0.1'})
            path.write_bytes(urllib.request.urlopen(req, timeout=30).read())
        svg = path.read_text()
        vb = re.search(r'viewBox="([^"]+)"', svg)
        self.box = [float(v) for v in vb.group(1).split()] if vb else [0, 0, 24, 24]
        inner = re.sub(r'^.*?<svg[^>]*>|</svg>\s*$', '', svg, flags=re.S)
        inner = re.sub(r'<!--.*?-->', '', inner, flags=re.S)
        self.stroked = kind in ('lucide', 'tabler')
        if not self.stroked:
            # game-icons: drop the black square behind the glyph and its white fill.
            inner = re.sub(r'<path d="M0 0h512v512H0z"\s*/>', '', inner)
            inner = re.sub(r'\sfill="[^"]*"', '', inner)
        else:
            inner = re.sub(r'<path stroke="none" d="M0 0h24v24H0z" fill="none"\s*/>', '', inner)
        self.inner = inner.strip()
        self.ref = ref

    def group(self, cx: float, cy: float, size: float, rot: float, color: str, width: float, fill: str | None = None) -> str:
        """The icon centred at (cx, cy), `size` px across, rotated; `width` is the stroke in px."""
        x0, y0, w, h = self.box
        s = size / max(w, h)
        t = f'translate({cx:.1f} {cy:.1f}) rotate({rot:.1f}) scale({s:.4f}) translate({-x0 - w / 2:.2f} {-y0 - h / 2:.2f})'
        if self.stroked:
            f = f'fill="{fill}"' if fill else 'fill="none"'
            return (f'<g transform="{t}" {f} stroke="{color}" stroke-width="{width / s:.3f}" '
                    f'stroke-linecap="round" stroke-linejoin="round">{self.inner}</g>')
        stroke = f'stroke="{color}" stroke-width="{width / s:.3f}" stroke-linejoin="round"' if width > 0 else ''
        return f'<g transform="{t}" fill="{fill or color}" {stroke}>{self.inner}</g>'


_icons: dict[str, Icon] = {}


def icon(ref: str) -> Icon:
    if ref not in _icons:
        _icons[ref] = Icon(ref)
    return _icons[ref]


# ---------------------------------------------------------------- backgrounds (SVG)

def _stops(colors: list[str]) -> str:
    n = max(1, len(colors) - 1)
    out = ''
    for i, c in enumerate(colors):
        # "#rrggbb/0.4" gives a stop its own opacity (for glows that fade out).
        col, _, op = c.partition('/')
        out += f'<stop offset="{i / n:.3f}" stop-color="{col}" stop-opacity="{op or 1}"/>'
    return out


def bg_gradient(W, H, o, rnd, uid):
    a = math.radians(o.get('angle', 90))
    x1, y1 = 0.5 - math.cos(a) / 2, 0.5 - math.sin(a) / 2
    return (f'<defs><linearGradient id="g{uid}" x1="{x1:.3f}" y1="{y1:.3f}" x2="{1 - x1:.3f}" y2="{1 - y1:.3f}">'
            f'{_stops(o["colors"])}</linearGradient></defs><rect width="{W}" height="{H}" fill="url(#g{uid})"/>')


def bg_radial(W, H, o, rnd, uid):
    cx, cy, r = o.get('x', 0.5), o.get('y', 0.5), o.get('r', 0.7)
    return (f'<defs><radialGradient id="r{uid}" cx="{cx}" cy="{cy}" r="{r}">{_stops(o["colors"])}</radialGradient></defs>'
            f'<rect width="{W}" height="{H}" fill="url(#r{uid})" opacity="{o.get("opacity", 1)}"/>')


def bg_sun(W, H, o, rnd, uid):
    """The synthwave sun: a gradient disc cut by horizontal gaps that widen towards its bottom."""
    cx, cy, r = o.get('x', 0.5) * W, o.get('y', 0.55) * H, o.get('r', 0.3) * min(W, H)
    n = o.get('stripes', 7)
    bars = ''
    for i in range(n):
        t = (i + 1) / (n + 1)
        y = cy + r * (t * 1.05 - 0.05)
        bars += f'<rect x="0" y="{y:.1f}" width="{W}" height="{r * 0.03 + r * 0.09 * t:.1f}" fill="black"/>'
    return (f'<defs><linearGradient id="s{uid}" x1="0" y1="0" x2="0" y2="1">{_stops(o["colors"])}</linearGradient>'
            f'<mask id="m{uid}"><rect width="{W}" height="{H}" fill="white"/>{bars}</mask></defs>'
            f'<circle cx="{cx:.1f}" cy="{cy:.1f}" r="{r:.1f}" fill="url(#s{uid})" mask="url(#m{uid})"/>')


def bg_grid(W, H, o, rnd, uid):
    """A perspective floor grid from the horizon down."""
    hy = o.get('horizon', 0.62) * H
    c, w = o.get('color', '#ff2fd0'), o.get('width', 2)
    out = f'<rect x="0" y="{hy:.1f}" width="{W}" height="{H - hy:.1f}" fill="{o.get("floor", "none")}"/>'
    rows = o.get('rows', 10)
    for i in range(1, rows + 1):
        y = hy + (H - hy) * (i / rows) ** 2.2
        out += f'<line x1="0" y1="{y:.1f}" x2="{W}" y2="{y:.1f}" stroke="{c}" stroke-width="{w}"/>'
    cols = o.get('cols', 16)
    vx = W / 2
    for i in range(-cols, cols + 1):
        x = vx + i * W / cols * 1.6
        out += f'<line x1="{vx + i * 6:.1f}" y1="{hy:.1f}" x2="{x:.1f}" y2="{H}" stroke="{c}" stroke-width="{w}"/>'
    return out


def bg_rays(W, H, o, rnd, uid):
    """Sun rays (art deco): alternating wedges from a centre."""
    cx, cy = o.get('x', 0.5) * W, o.get('y', 0.5) * H
    n, cols = o.get('count', 24), o['colors']
    R = math.hypot(W, H)
    out = ''
    for i in range(n):
        a0, a1 = 2 * math.pi * i / n, 2 * math.pi * (i + 1) / n
        pts = f'{cx:.1f},{cy:.1f} {cx + R * math.cos(a0):.1f},{cy + R * math.sin(a0):.1f} {cx + R * math.cos(a1):.1f},{cy + R * math.sin(a1):.1f}'
        out += f'<polygon points="{pts}" fill="{cols[i % len(cols)]}"/>'
    return out


def bg_stripes(W, H, o, rnd, uid):
    cols, n, a = o['colors'], o.get('count', 12), o.get('angle', -30)
    step = math.hypot(W, H) * 2 / n
    out = f'<g transform="translate({W / 2} {H / 2}) rotate({a})">'
    for i in range(n):
        out += f'<rect x="{-math.hypot(W, H) + i * step:.1f}" y="{-H * 2}" width="{step / 2:.1f}" height="{H * 4}" fill="{cols[i % len(cols)]}"/>'
    return out + '</g>'


def bg_dots(W, H, o, rnd, uid):
    """A halftone dot field, dots growing along the y axis (or x)."""
    cell, c = o.get('cell', 18), o.get('color', '#000')
    out = ''
    for y in range(0, H + cell, cell):
        for x in range(0, W + cell, cell):
            t = (y / H) if o.get('axis', 'y') == 'y' else (x / W)
            t = 1 - t if o.get('reverse') else t
            r = cell * 0.5 * t ** o.get('power', 1.2)
            if r > 0.4:
                out += f'<circle cx="{x + (cell / 2 if (y // cell) % 2 else 0):.1f}" cy="{y}" r="{r:.1f}" fill="{c}" opacity="{o.get("opacity", 1)}"/>'
    return out


def bg_stars(W, H, o, rnd, uid):
    out, cols = '', o.get('colors', ['#ffffff'])
    top = o.get('top', 1.0) * H
    for _ in range(o.get('count', 80)):
        x, y, r = rnd.random() * W, rnd.random() * top, rnd.random() ** 3 * o.get('size', 3) + 0.6
        out += f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r:.1f}" fill="{rnd.choice(cols)}" opacity="{0.5 + rnd.random() * 0.5:.2f}"/>'
    return out


def bg_confetti(W, H, o, rnd, uid):
    out, cols = '', o['colors']
    for _ in range(o.get('count', 60)):
        x, y = rnd.random() * W, rnd.random() * H
        w, h = 6 + rnd.random() * o.get('size', 14), 3 + rnd.random() * 6
        out += f'<rect x="{x:.1f}" y="{y:.1f}" width="{w:.1f}" height="{h:.1f}" rx="2" fill="{rnd.choice(cols)}" transform="rotate({rnd.uniform(0, 180):.0f} {x:.1f} {y:.1f})"/>'
    return out


def bg_waves(W, H, o, rnd, uid):
    """Stacked sine bands from `top` down, each a colour."""
    cols, n = o['colors'], o.get('count', 5)
    top, amp = o.get('top', 0.5) * H, o.get('amp', 0.04) * H
    out = ''
    for i in range(n):
        y0 = top + (H - top) * i / n
        ph, fr = rnd.random() * 6.28, o.get('freq', 2.0) * (0.8 + rnd.random() * 0.4)
        pts = ' '.join(f'{x:.0f},{y0 + amp * math.sin(ph + fr * 2 * math.pi * x / W):.1f}' for x in range(0, W + 20, 20))
        out += f'<polygon points="0,{H} {pts} {W},{H}" fill="{cols[i % len(cols)]}"/>'
    return out


def bg_hills(W, H, o, rnd, uid):
    """Layered hills or mountains (`peaks`: sharp), far ones paler."""
    cols, n = o['colors'], o.get('count', 3)
    top = o.get('top', 0.55) * H
    out = ''
    for i in range(n):
        y0 = top + (H - top) * 0.25 * i
        steps = 7 if o.get('peaks') else 40
        pts = []
        for k in range(steps + 1):
            x = W * k / steps
            if o.get('peaks'):
                y = y0 + (rnd.random() * 0.25 if k % 2 == 0 else -rnd.random() * 0.35 - 0.1) * (H - top)
            else:
                y = y0 + (H - top) * 0.12 * math.sin(k / steps * math.pi * (1.5 + i) + i * 2)
            pts.append(f'{x:.0f},{y:.0f}')
        out += f'<polygon points="0,{H} {" ".join(pts)} {W},{H}" fill="{cols[i % len(cols)]}"/>'
    return out


def bg_skyline(W, H, o, rnd, uid):
    """A city skyline with lit windows."""
    base, c, lit = o.get('top', 0.6) * H, o.get('color', '#1b1836'), o.get('windows', '#ffd59e')
    out, x = '', 0.0
    while x < W:
        w = W * (0.05 + rnd.random() * 0.08)
        h = (H - base) * 0.3 + rnd.random() * base * 0.45
        y = H - h
        out += f'<rect x="{x:.1f}" y="{y:.1f}" width="{w + 1:.1f}" height="{h:.1f}" fill="{c}"/>'
        for wy in np.arange(y + 8, H - 6, 14):
            for wx in np.arange(x + 5, x + w - 6, 10):
                if rnd.random() < o.get('lit', 0.25):
                    out += f'<rect x="{wx:.1f}" y="{wy:.1f}" width="4" height="6" fill="{lit}" opacity="0.85"/>'
        x += w
    return out


def bg_rect(W, H, o, rnd, uid):
    """A plain block (Swiss layouts): x, y, w, h as fractions."""
    return (f'<rect x="{o.get("x", 0) * W:.1f}" y="{o.get("y", 0) * H:.1f}" width="{o.get("w", 1) * W:.1f}" '
            f'height="{o.get("h", 1) * H:.1f}" fill="{o["color"]}" opacity="{o.get("opacity", 1)}" '
            f'transform="rotate({o.get("rotate", 0)} {W / 2} {H / 2})"/>')


def bg_circles(W, H, o, rnd, uid):
    """Big flat circles (Swiss / Bauhaus), at given or random places."""
    out = ''
    for c in o.get('list', []):
        out += f'<circle cx="{c[0] * W:.1f}" cy="{c[1] * H:.1f}" r="{c[2] * min(W, H):.1f}" fill="{c[3]}" opacity="{c[4] if len(c) > 4 else 1}"/>'
    for _ in range(o.get('count', 0)):
        out += f'<circle cx="{rnd.random() * W:.1f}" cy="{rnd.random() * H:.1f}" r="{(0.05 + rnd.random() * o.get("size", 0.25)) * min(W, H):.1f}" fill="{rnd.choice(o["colors"])}" opacity="{o.get("opacity", 0.5)}"/>'
    return out


def bg_atomic(W, H, o, rnd, uid):
    """Mid-century 'atomic' starbursts: thin spokes with a dot at each tip, scattered."""
    out, cols = '', o.get('colors', ['#ffffff'])
    for c in o.get('list', []):
        out += _burst(c[0] * W, c[1] * H, c[2] * min(W, H), c[3], o.get('spokes', 8), o.get('width', 3))
    for _ in range(o.get('count', 0)):
        out += _burst(rnd.random() * W, rnd.random() * H, (0.03 + rnd.random() * o.get('size', 0.06)) * min(W, H), rnd.choice(cols),
                      o.get('spokes', 8), o.get('width', 3))
    return out


def _burst(x, y, r, c, n, w):
    s = ''
    for i in range(n):
        a = math.pi * i / n
        dx, dy = r * math.cos(a), r * math.sin(a)
        s += f'<line x1="{x - dx:.1f}" y1="{y - dy:.1f}" x2="{x + dx:.1f}" y2="{y + dy:.1f}" stroke="{c}" stroke-width="{w}" stroke-linecap="round"/>'
        s += f'<circle cx="{x + dx:.1f}" cy="{y + dy:.1f}" r="{w * 1.3:.1f}" fill="{c}"/><circle cx="{x - dx:.1f}" cy="{y - dy:.1f}" r="{w * 1.3:.1f}" fill="{c}"/>'
    return s


def bg_boomerang(W, H, o, rnd, uid):
    """Mid-century boomerang shapes (a bent, rounded triangle)."""
    out = ''
    for c in o.get('list', []):
        x, y, s, col, rot = c[0] * W, c[1] * H, c[2] * min(W, H), c[3], c[4] if len(c) > 4 else 0
        d = f'M {-s:.1f} {s * 0.2:.1f} Q 0 {-s * 0.9:.1f} {s:.1f} {s * 0.2:.1f} Q 0 {-s * 0.3:.1f} {-s:.1f} {s * 0.2:.1f} Z'
        out += f'<path d="{d}" fill="{col}" transform="translate({x:.1f} {y:.1f}) rotate({rot})"/>'
    return out


def bg_carpet(W, H, o, rnd, uid):
    """
    A woven folk rug (raanu / ryijy): horizontal bands of stripes, zigzags, diamonds and crosses,
    mirrored top and bottom, and an optional plain diamond medallion for the hero.
    """
    cols = o.get('colors', ['#f5ead0', '#b3261e', '#2f6b4f', '#1c1a17'])
    bg, c1, c2, c3 = (cols + cols)[:4]
    out = f'<rect width="{W}" height="{H}" fill="{bg}"/>'
    bands = o.get('bands', ['stripe', 'zigzag', 'diamonds', 'stripe', 'crosses', 'stripe', 'zigzag'])
    bh = H / (2 * len(bands)) if o.get('mirror', True) else H / len(bands)
    order = bands + bands[::-1] if o.get('mirror', True) else bands
    pal = [c1, c2, c3]
    for i, kind in enumerate(order):
        y0, col = i * bh, pal[(i // 1) % 3] if kind != 'stripe' else pal[i % 2]
        alt = pal[(i + 1) % 3]
        if kind == 'stripe':
            out += f'<rect x="0" y="{y0 + bh * 0.3:.1f}" width="{W}" height="{bh * 0.4:.1f}" fill="{col}"/>'
        elif kind == 'zigzag':
            n = max(4, int(W / bh))
            pts = ' '.join(f'{k * W / n:.1f},{y0 + (bh * 0.15 if k % 2 else bh * 0.85):.1f}' for k in range(n + 1))
            out += f'<polyline points="{pts}" fill="none" stroke="{col}" stroke-width="{bh * 0.22:.1f}" stroke-linejoin="miter"/>'
        elif kind == 'diamonds':
            n = max(3, int(W / bh))
            for k in range(n):
                cx, cy, r = (k + 0.5) * W / n, y0 + bh / 2, bh * 0.45
                out += f'<path d="M{cx - r:.1f} {cy:.1f}L{cx:.1f} {cy - r:.1f}L{cx + r:.1f} {cy:.1f}L{cx:.1f} {cy + r:.1f}Z" fill="{col}"/>'
                rr = r * 0.4
                out += f'<path d="M{cx - rr:.1f} {cy:.1f}L{cx:.1f} {cy - rr:.1f}L{cx + rr:.1f} {cy:.1f}L{cx:.1f} {cy + rr:.1f}Z" fill="{alt if alt != col else bg}"/>'
        elif kind == 'crosses':
            n = max(3, int(W / bh))
            for k in range(n):
                cx, cy, r, t = (k + 0.5) * W / n, y0 + bh / 2, bh * 0.38, bh * 0.14
                out += f'<rect x="{cx - r:.1f}" y="{cy - t / 2:.1f}" width="{2 * r:.1f}" height="{t:.1f}" fill="{col}"/>'
                out += f'<rect x="{cx - t / 2:.1f}" y="{cy - r:.1f}" width="{t:.1f}" height="{2 * r:.1f}" fill="{col}"/>'
    m = o.get('medallion')
    if m:
        cx, cy, r = m.get('x', 0.5) * W, m.get('y', 0.5) * H, m.get('r', 0.42) * min(W, H)
        for k, (f, c) in enumerate([(1.0, m.get('border', c1)), (0.9, bg), (0.82, m.get('ring', c2)), (0.76, m.get('fill', bg))]):
            rr = r * f
            out += f'<path d="M{cx - rr * 1.25:.1f} {cy:.1f}L{cx:.1f} {cy - rr:.1f}L{cx + rr * 1.25:.1f} {cy:.1f}L{cx:.1f} {cy + rr:.1f}Z" fill="{c}"/>'
    return out


def bg_nebula(W, H, o, rnd, uid):
    """Soft glows (a nebula): radial blobs of colour fading to nothing. list: [x, y, r, colour, opacity]."""
    out = ''
    for k, c in enumerate(o['list']):
        x, y, r, col = c[0] * W, c[1] * H, c[2] * min(W, H), c[3]
        op = c[4] if len(c) > 4 else 0.7
        out += (f'<defs><radialGradient id="n{uid}_{k}"><stop offset="0" stop-color="{col}" stop-opacity="{op}"/>'
                f'<stop offset="1" stop-color="{col}" stop-opacity="0"/></radialGradient></defs>'
                f'<ellipse cx="{x:.1f}" cy="{y:.1f}" rx="{r * c[5] if len(c) > 5 else r:.1f}" ry="{r:.1f}" fill="url(#n{uid}_{k})"/>')
    return out


def bg_sparkle(W, H, o, rnd, uid):
    """Four-point sparkles at given places: list [x, y, size, colour]. A concave star, the classic glint."""
    out = ''
    for c in o['list']:
        x, y, r, col = c[0] * W, c[1] * H, c[2] * min(W, H), c[3]
        q = r * o.get('waist', 0.18)
        out += (f'<path d="M{x:.1f} {y - r:.1f} Q{x + q:.1f} {y - q:.1f} {x + r:.1f} {y:.1f} Q{x + q:.1f} {y + q:.1f} {x:.1f} {y + r:.1f} '
                f'Q{x - q:.1f} {y + q:.1f} {x - r:.1f} {y:.1f} Q{x - q:.1f} {y - q:.1f} {x:.1f} {y - r:.1f}Z" fill="{col}"/>')
    return out


def bg_discoball(W, H, o, rnd, uid):
    """
    A mirror ball: rows of tiles by latitude (fewer, narrower towards the poles), each tile's shade
    from a fixed light direction plus an iridescent hue that cycles with (row + column), so the
    pattern is regular, not noise. A bright glint at the light.
    """
    cx, cy, r = o.get('x', 0.5) * W, o.get('y', 0.5) * H, o.get('r', 0.3) * min(W, H)
    pal = o.get('colors', ['#f9a8d4', '#c4b5fd', '#67e8f9', '#f0abfc', '#e0e7ff'])
    rows = o.get('rows', 12)
    lx, ly = o.get('light', [-0.45, -0.55])
    out = f'<defs><clipPath id="b{uid}"><circle cx="{cx:.1f}" cy="{cy:.1f}" r="{r:.1f}"/></clipPath></defs>'
    out += f'<circle cx="{cx:.1f}" cy="{cy:.1f}" r="{r:.1f}" fill="{o.get("dark", "#1e1033")}"/><g clip-path="url(#b{uid})">'
    for i in range(rows):
        lat0, lat1 = -math.pi / 2 + math.pi * i / rows, -math.pi / 2 + math.pi * (i + 1) / rows
        y0, y1 = cy + r * math.sin(lat0), cy + r * math.sin(lat1)
        mid = (lat0 + lat1) / 2
        half = r * math.cos(mid)
        n = max(3, int(rows * 2 * math.cos(mid)))
        for j in range(n):
            u0, u1 = -1 + 2 * j / n, -1 + 2 * (j + 1) / n
            x0, x1 = cx + half * math.sin(u0 * math.pi / 2), cx + half * math.sin(u1 * math.pi / 2)
            nx, ny = math.sin((u0 + u1) / 2 * math.pi / 2) * math.cos(mid), math.sin(mid)
            light = max(0.0, 1 - math.hypot(nx - lx, ny - ly) / 1.6)
            col = pal[(i + j) % len(pal)]
            gap = r * 0.012
            out += (f'<rect x="{x0 + gap:.1f}" y="{y0 + gap:.1f}" width="{max(0.5, x1 - x0 - 2 * gap):.1f}" height="{max(0.5, y1 - y0 - 2 * gap):.1f}" '
                    f'fill="{col}" opacity="{0.7 + 0.3 * light:.2f}"/>')
    out += '</g>'
    gx, gy = cx + lx * r * 0.75, cy + ly * r * 0.75
    out += bg_sparkle(W, H, {'list': [[gx / W, gy / H, r * 0.5 / min(W, H), '#ffffff']]}, rnd, uid)
    return out


def bg_planet(W, H, o, rnd, uid):
    """A ringed planet: a banded disc, its ring tilted, the ring's back half behind the disc."""
    cx, cy, r = o.get('x', 0.5) * W, o.get('y', 0.5) * H, o.get('r', 0.2) * min(W, H)
    cols = o.get('colors', ['#f472b6', '#c084fc', '#818cf8'])
    ring, tilt = o.get('ring', '#fbcfe8'), o.get('tilt', -18)
    rx, ry, rw = r * 1.9, r * 0.45, r * o.get('ring_width', 0.22)
    def half(top):
        return (f'<defs><clipPath id="p{uid}{int(top)}"><rect x="{cx - 3 * r:.1f}" y="{cy - 3 * r if top else cy:.1f}" width="{6 * r:.1f}" height="{3 * r:.1f}"/></clipPath></defs>'
                f'<g clip-path="url(#p{uid}{int(top)})"><ellipse cx="{cx:.1f}" cy="{cy:.1f}" rx="{rx:.1f}" ry="{ry:.1f}" fill="none" stroke="{ring}" '
                f'stroke-width="{rw:.1f}" transform="rotate({tilt} {cx:.1f} {cy:.1f})"/></g>')
    disc = f'<defs><linearGradient id="pg{uid}" x1="0" y1="0" x2="0.3" y2="1">{_stops(cols)}</linearGradient></defs>'
    disc += f'<circle cx="{cx:.1f}" cy="{cy:.1f}" r="{r:.1f}" fill="url(#pg{uid})"/>'
    # Back half of the ring, the disc, then the front half: rotate the clip with the ring.
    back = half(True).replace('<g clip-path', f'<g transform="rotate({tilt} {cx:.1f} {cy:.1f})"><g clip-path').replace('</g>', '</g></g>', 1)
    front = half(False).replace('<g clip-path', f'<g transform="rotate({tilt} {cx:.1f} {cy:.1f})"><g clip-path').replace('</g>', '</g></g>', 1)
    back = back.replace(f' transform="rotate({tilt} {cx:.1f} {cy:.1f})"/>', '/>')
    front = front.replace(f' transform="rotate({tilt} {cx:.1f} {cy:.1f})"/>', '/>')
    return back + disc + front


BACKGROUNDS = {f.__name__[3:]: f for f in [bg_nebula, bg_sparkle, bg_discoball, bg_planet, bg_carpet, bg_atomic, bg_boomerang,bg_gradient, bg_radial, bg_sun, bg_grid, bg_rays, bg_stripes, bg_dots, bg_stars,
                                           bg_confetti, bg_waves, bg_hills, bg_skyline, bg_rect, bg_circles]}


# ---------------------------------------------------------------- the collage (SVG)

def poisson(W, H, r, rnd, k=30, avoid=(), margin=0.0):
    """Bridson's Poisson-disk sampling: points at least r apart, none inside the `avoid` circles."""
    cell = r / math.sqrt(2)
    gw, gh = int(W / cell) + 1, int(H / cell) + 1
    grid: dict[tuple[int, int], tuple[float, float]] = {}
    pts, active = [], []

    def ok(p):
        if not (-margin <= p[0] <= W + margin and -margin <= p[1] <= H + margin):
            return False
        if any(math.hypot(p[0] - a[0], p[1] - a[1]) < a[2] for a in avoid):
            return False
        gx, gy = int(p[0] / cell), int(p[1] / cell)
        for i in range(max(gx - 2, 0), min(gx + 3, gw)):
            for j in range(max(gy - 2, 0), min(gy + 3, gh)):
                q = grid.get((i, j))
                if q and math.hypot(p[0] - q[0], p[1] - q[1]) < r:
                    return False
        return True

    for _ in range(200):
        p = (rnd.random() * W, rnd.random() * H)
        if ok(p):
            break
    else:
        return []
    pts.append(p); active.append(p); grid[(int(p[0] / cell), int(p[1] / cell))] = p
    while active:
        a = rnd.choice(active)
        for _ in range(k):
            ang, d = rnd.random() * 2 * math.pi, r * (1 + rnd.random())
            p = (a[0] + d * math.cos(ang), a[1] + d * math.sin(ang))
            if ok(p):
                pts.append(p); active.append(p); grid[(int(p[0] / cell), int(p[1] / cell))] = p
                break
        else:
            active.remove(a)
    return pts


def sticker(ic: Icon, x, y, size, rot, color, st: dict, fill=None) -> str:
    """An icon as a sticker: a shadow, a thick outline, the icon."""
    w = st.get('width', 0.08) * size if ic.stroked else 0
    out = ''
    sh = st.get('shadow')
    if sh:
        d = sh.get('offset', 0.04) * size
        out += ic.group(x + d, y + d, size, rot, sh.get('color', '#000'), w + st.get('outline_width', 0.06) * size, fill=sh.get('color', '#000') if fill or not ic.stroked else None)
    ol = st.get('outline')
    if ol:
        out += ic.group(x, y, size, rot, ol, w + st.get('outline_width', 0.06) * size, fill=ol if fill or not ic.stroked else None)
    return out + ic.group(x, y, size, rot, color, w, fill=fill)


def layer_items(W, H, spec, rnd) -> str:
    st = spec.get('item_style', {})
    cols = st.get('colors', ['#ffffff'])
    out = ''
    avoid = []
    hero = spec.get('hero')
    hero_svg = ''
    if hero:
        size = hero.get('size', 0.5) * min(W, H)
        hx, hy = hero.get('x', 0.5) * W, hero.get('y', 0.45) * H
        hst = {**st, **hero.get('style', {})}
        hero_svg = sticker(icon(hero['icon']), hx, hy, size, hero.get('rotate', 0), hero.get('color', cols[0]), hst, hero.get('fill'))
        avoid.append((hx, hy, size * hero.get('clear', 0.62)))
    sc = spec.get('scatter')
    if sc:
        lo, hi = sc.get('size', [0.07, 0.13])
        pts = poisson(W, H, sc.get('spacing', 0.16) * min(W, H), rnd, avoid=avoid, margin=0.03 * W)
        refs = sc['icons']
        for i, (x, y) in enumerate(pts):
            if rnd.random() > sc.get('density', 1.0):
                continue
            size = (lo + rnd.random() * (hi - lo)) * min(W, H)
            out += sticker(icon(refs[i % len(refs)]), x, y, size, rnd.uniform(-1, 1) * sc.get('rotate', 25),
                           cols[(i + 1) % len(cols)], st, sc.get('fill'))
    tp = spec.get('tapestry')
    if tp:
        cell = tp.get('cell', 0.16) * min(W, H)
        refs = tp['icons']
        k = 0
        for row, y in enumerate(np.arange(-cell / 2, H + cell, cell)):
            for x in np.arange(-cell / 2 + (cell / 2 if row % 2 else 0), W + cell, cell):
                if any(math.hypot(x - a[0], y - a[1]) < a[2] for a in avoid):
                    continue
                rot = (tp.get('rotate', 15) * (1 if (row + k) % 2 else -1))
                out += sticker(icon(refs[k % len(refs)]), x, y, cell * tp.get('scale', 0.62), rot, cols[k % len(cols)], st, tp.get('fill'))
                k += 1
    rg = spec.get('ring')
    if rg and hero:
        n, refs = rg.get('count', 8), rg['icons']
        R = rg.get('radius', 0.36) * min(W, H)
        hx, hy = hero.get('x', 0.5) * W, hero.get('y', 0.45) * H
        for i in range(n):
            a = 2 * math.pi * i / n + rg.get('phase', 0)
            out += sticker(icon(refs[i % len(refs)]), hx + R * math.cos(a), hy + R * math.sin(a), rg.get('size', 0.1) * min(W, H),
                           math.degrees(a) + 90 if rg.get('turn') else rnd.uniform(-15, 15), cols[(i + 1) % len(cols)], st, rg.get('fill'))
    return out + hero_svg


def compose_svg(spec: dict, W: int, H: int, rnd: random.Random) -> tuple[str, str]:
    """The background and the items, as two SVG documents (the items get their own glow)."""
    bg = ''.join(BACKGROUNDS[b['type']](W, H, b, rnd, i) for i, b in enumerate(spec.get('background', [])))
    items = layer_items(W, H, spec, rnd)
    head = f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}">'
    return head + bg + '</svg>', head + items + '</svg>'


def render(svg: str, W: int, H: int) -> Image.Image:
    return Image.open(io.BytesIO(cairosvg.svg2png(bytestring=svg.encode(), output_width=W, output_height=H))).convert('RGBA')


# ---------------------------------------------------------------- raster effects

def hexc(h: str) -> np.ndarray:
    h = h.lstrip('#')
    return np.array([int(h[i:i + 2], 16) for i in (0, 2, 4)], np.float32) / 255


def arr(img: Image.Image) -> np.ndarray:
    return np.asarray(img.convert('RGB'), np.float32) / 255


def img_of(a: np.ndarray) -> Image.Image:
    return Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8))


def lum(a: np.ndarray) -> np.ndarray:
    return a[..., 0] * 0.299 + a[..., 1] * 0.587 + a[..., 2] * 0.114


def fx_gradient_map(a, o, rnd):
    cols = np.stack([hexc(c) for c in o['colors']])
    p = np.clip(lum(a), 0, 1) * (len(cols) - 1)
    i = np.clip(p.astype(int), 0, len(cols) - 2)
    f = (p - i)[..., None]
    m = cols[i] * (1 - f) + cols[i + 1] * f
    return a * (1 - o.get('mix', 1)) + m * o.get('mix', 1)


def fx_posterize(a, o, rnd):
    n = o.get('levels', 5) - 1
    return np.round(a * n) / n


def fx_pixelate(a, o, rnd):
    s = o.get('size', 6)
    im = img_of(a)
    small = im.resize((max(1, im.width // s), max(1, im.height // s)), Image.BILINEAR)
    return arr(small.resize(im.size, Image.NEAREST))


def fx_halftone(a, o, rnd):
    """Dots per cell, sized by darkness, in `ink` on `paper` (or the cell's own colour)."""
    cell = o.get('cell', 8)
    h, w = a.shape[:2]
    yy, xx = np.mgrid[0:h, 0:w]
    cy, cx = (yy // cell) * cell + cell / 2, (xx // cell) * cell + cell / 2
    small = arr(img_of(a).resize((max(1, w // cell + 1), max(1, h // cell + 1)), Image.BOX))
    cell_col = small[(yy // cell).clip(0, small.shape[0] - 1), (xx // cell).clip(0, small.shape[1] - 1)]
    r = (1 - lum(cell_col)) ** o.get('power', 0.8) * cell * 0.72
    inside = (np.hypot(yy - cy, xx - cx) < r)[..., None]
    paper = hexc(o.get('paper', '#f6efe0'))
    ink = cell_col if o.get('color') else hexc(o.get('ink', '#111111'))
    dots = np.where(inside, ink, paper)
    return a * (1 - o.get('mix', 1)) + dots * o.get('mix', 1)


def fx_riso(a, o, rnd):
    """Two spot inks from the image's darkness, grainy and misregistered, overprinted on paper."""
    L = lum(a)
    rng = np.random.default_rng(rnd.randint(0, 10 ** 6))
    paper = hexc(o.get('paper', '#f6efe0'))
    out = np.ones_like(a) * paper
    for k, ink in enumerate(o.get('inks', ['#ff48b0', '#0078bf'])):
        lo, hi = o.get('bands', [[0.0, 0.85], [0.0, 0.55]])[k]
        cov = np.clip((hi - L) / max(hi - lo, 1e-3), 0, 1)
        dots = (rng.random(L.shape) < cov).astype(np.float32)
        dots = arr(img_of(np.repeat(dots[..., None], 3, -1)).filter(ImageFilter.GaussianBlur(0.6)))[..., 0]
        dx, dy = o.get('offset', [[0, 0], [4, -3]])[k]
        dots = np.roll(dots, (dy, dx), (0, 1))
        out = out * (1 - dots[..., None] * (1 - hexc(ink)) * 0.95)
    return out


def fx_cartoon(a, o, rnd):
    """Cartoonize: smooth, flatten the colours into a few bands, then bold dark outlines on the edges."""
    im = img_of(a)
    for _ in range(o.get('smooth', 2)):
        im = im.filter(ImageFilter.ModeFilter(o.get('mode', 5)))
    flat = im.quantize(colors=o.get('colors', 10), method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).convert('RGB')
    L = img_of(a).convert('L').filter(ImageFilter.GaussianBlur(o.get('blur', 1.2)))
    edges = np.asarray(L.filter(ImageFilter.FIND_EDGES), np.float32) / 255
    line = (edges > o.get('threshold', 0.08)).astype(np.float32)
    line = arr(img_of(np.repeat(line[..., None], 3, -1)).filter(ImageFilter.MaxFilter(o.get('width', 3) | 1)))[..., 0]  # the filter needs an odd size
    ink = hexc(o.get('ink', '#0b1020'))
    f = arr(flat)
    return f * (1 - line[..., None] * o.get('strength', 0.9)) + ink * line[..., None] * o.get('strength', 0.9)


def fx_pixel_grid(a, o, rnd):
    """Pixelate and draw the pixel seams faintly, like a low-res screen."""
    s = o.get('size', 6)
    p = fx_pixelate(a, {'size': s}, rnd)
    h, w = p.shape[:2]
    yy, xx = np.mgrid[0:h, 0:w]
    seam = ((yy % s) == 0) | ((xx % s) == 0)
    return np.where(seam[..., None], p * (1 - o.get('seam', 0.18)), p)


def bayer(order):
    """The 2^order square Bayer threshold matrix, values in [0, 1)."""
    m = np.zeros((1, 1))
    for _ in range(order):
        m = np.block([[4 * m, 4 * m + 2], [4 * m + 3, 4 * m + 1]])
    return (m + 0.5) / m.size


def _stitch(big, yy, xx, s, o):
    """
    Cross-stitch: every cell is an X of thread in its own colour over woven cloth. The cloth shows
    in the cell corners; a darker shade along one arm gives the thread a twist.
    """
    u, v = (xx % s) / s - 0.5, (yy % s) / s - 0.5
    t = o.get('thread', 0.16)
    arm1, arm2 = np.abs(u - v) < t, np.abs(u + v) < t
    cloth = hexc(o.get('cloth', '#efe3c8'))
    # The cloth's weave: a faint over-under checker of 2 px.
    weave = (((xx // 2) + (yy // 2)) % 2 == 0)[..., None]
    base = np.where(weave, cloth, cloth * 0.93)
    thread = np.where(arm2[..., None], big, big * o.get('shade', 0.82))
    out = np.where((arm1 | arm2)[..., None], thread, base * (1 - o.get('show', 0.45)) + big * o.get('show', 0.45))
    return out


def fx_lattice(a, o, rnd):
    """
    Ties a picture into a UI palette: pixel cells, each pulled towards its nearest palette colour
    (`tint`), cells dissolving into plain palette colours towards a point (`dissolve`: x, y as
    fractions, `radius`, `amount`, `power`), and mesh seams in the UI's light colours.
    """
    s = o.get('size', 12)
    h, w = a.shape[:2]
    pal = np.stack([hexc(c) for c in o.get('palette', ['#ffffff', '#f4f7fc', '#e2e8f0', '#3f7fe0', '#1e293b'])])
    gh, gw = (h + s - 1) // s, (w + s - 1) // s
    cells = arr(img_of(a).resize((gw, gh), Image.BOX))
    # The nearest palette colour per cell, and the cell pulled towards it.
    d = ((cells[:, :, None, :] - pal[None, None, :, :]) ** 2).sum(-1)
    near = pal[d.argmin(-1)]
    t = o.get('tint', 0.25)
    cells = cells * (1 - t) + near * t
    dv = o.get('dissolve')
    if dv:
        yy, xx = np.mgrid[0:gh, 0:gw]
        dx, dy = xx / gw - dv.get('x', 1.0), (yy / gh - dv.get('y', 0.0)) * gh / gw
        # 'diamond' (L1) gives stepped pixel-art edges; 'circle' (L2) a round fade.
        dist = np.abs(dx) + np.abs(dy) if dv.get('shape', 'diamond') == 'diamond' else np.hypot(dx, dy)
        p = dv.get('amount', 0.9) * np.clip(1 - dist / dv.get('radius', 0.6), 0, 1) ** dv.get('power', 1.5)
        ui = np.stack([hexc(c) for c in dv.get('colors', ['#ffffff', '#f4f7fc', '#e2e8f0', '#3f7fe0'])])
        if dv.get('pattern', 'bayer') == 'bayer':
            # Ordered dithering: a cell turns when the coverage passes its Bayer threshold, so the
            # fade is a regular lattice pattern. The colour follows the threshold band too.
            th = bayer(dv.get('order', 3))
            n = th.shape[0]
            t = th[yy % n, xx % n]
            hit = t < p
            pick = ui[np.minimum((t / np.maximum(p, 1e-6) * len(ui)).astype(int), len(ui) - 1)]
        else:
            rng = np.random.default_rng(rnd.randint(0, 10 ** 6))
            hit = rng.random((gh, gw)) < p
            pick = ui[rng.integers(0, len(ui), (gh, gw))]
        # A dissolved cell keeps a little of the picture, so the edge reads as a mesh, not a hole.
        cells = np.where(hit[..., None], pick * 0.85 + cells * 0.15, cells)
    big = np.asarray(img_of(cells).resize((gw * s, gh * s), Image.NEAREST), np.float32)[:h, :w] / 255
    yy, xx = np.mgrid[0:h, 0:w]
    if o.get('style') == 'stitch':
        return _stitch(big, yy, xx, s, o)
    wdt = o.get('width', 1)
    seam = ((yy % s) < wdt) | ((xx % s) < wdt)
    sc = hexc(o.get('seam', '#ffffff'))
    op = o.get('seam_opacity', 0.35)
    # Every fourth seam a little stronger, in the light grey: a lattice, not just a grid.
    major = ((yy % (s * 4)) < wdt) | ((xx % (s * 4)) < wdt)
    out = np.where(seam[..., None], big * (1 - op) + sc * op, big)
    mc = hexc(o.get('major', '#e2e8f0'))
    mo = o.get('major_opacity', 0.55)
    return np.where(major[..., None], big * (1 - mo) + mc * mo, out)


def fx_cartoon_grid(a, o, rnd):
    """A thin grid over everything (a comic / graph-paper overlay)."""
    s, wdt, c, op = o.get('size', 24), o.get('width', 1), hexc(o.get('color', '#000000')), o.get('opacity', 0.15)
    h, w = a.shape[:2]
    yy, xx = np.mgrid[0:h, 0:w]
    line = ((yy % s) < wdt) | ((xx % s) < wdt)
    return np.where(line[..., None], a * (1 - op) + c * op, a)


def fx_scanlines(a, o, rnd):
    every, k = o.get('every', 4), o.get('strength', 0.2)
    rows = (np.arange(a.shape[0]) % every == 0)[:, None, None]
    return np.where(rows, a * (1 - k), a)


def fx_glow(a, o, rnd):
    """Bloom: the bright parts blurred and screened back."""
    b = arr(img_of(np.clip((a - o.get('threshold', 0.55)) / (1 - o.get('threshold', 0.55)), 0, 1)).filter(ImageFilter.GaussianBlur(o.get('radius', 12))))
    return 1 - (1 - a) * (1 - b * o.get('strength', 0.8))


def fx_grain(a, o, rnd):
    n = np.random.default_rng(rnd.randint(0, 10 ** 6)).normal(0, o.get('amount', 0.04), a.shape[:2]).astype(np.float32)
    return a + n[..., None]


def fx_paper(a, o, rnd):
    """Multiply by a fibrous paper texture."""
    rng = np.random.default_rng(rnd.randint(0, 10 ** 6))
    n = rng.random(a.shape[:2]).astype(np.float32)
    n = arr(img_of(np.repeat(n[..., None], 3, -1)).filter(ImageFilter.GaussianBlur(1.2)))[..., 0]
    t = 1 - o.get('amount', 0.12) * (n - 0.5) * 2
    return a * t[..., None]


def fx_vignette(a, o, rnd):
    h, w = a.shape[:2]
    yy, xx = np.mgrid[0:h, 0:w]
    d = ((xx / w - 0.5) ** 2 + (yy / h - 0.5) ** 2) * 2
    return a * (1 - o.get('strength', 0.4) * d)[..., None]


def fx_chroma(a, o, rnd):
    s = o.get('shift', 3)
    return np.stack([np.roll(a[..., 0], s, 1), a[..., 1], np.roll(a[..., 2], -s, 1)], -1)


def fx_fade(a, o, rnd):
    """Darken towards one edge, for a label over it (`side`: bottom or left)."""
    h, w = a.shape[:2]
    t = (np.arange(h) / h)[:, None] if o.get('side', 'bottom') == 'bottom' else 1 - (np.arange(w) / w)[None, :]
    k = np.clip((t - o.get('from', 0.55)) / (1 - o.get('from', 0.55)), 0, 1) * o.get('strength', 0.55)
    return a * (1 - k)[..., None]


EFFECTS = {f.__name__[3:]: f for f in [fx_cartoon, fx_pixel_grid, fx_lattice, fx_gradient_map, fx_posterize, fx_pixelate, fx_halftone, fx_riso, fx_cartoon_grid,
                                       fx_scanlines, fx_glow, fx_grain, fx_paper, fx_vignette, fx_chroma, fx_fade]}


# ---------------------------------------------------------------- pictures

def merge(base: dict, over: dict) -> dict:
    """`over` on top of `base`; lists and values replace, dicts merge."""
    out = deepcopy(base)
    for k, v in over.items():
        out[k] = merge(out[k], v) if isinstance(v, dict) and isinstance(out.get(k), dict) else deepcopy(v)
    return out


BLENDS = {
    'normal': lambda b, f: f,
    'multiply': lambda b, f: b * f,
    'screen': lambda b, f: 1 - (1 - b) * (1 - f),
    'overlay': lambda b, f: np.where(b < 0.5, 2 * b * f, 1 - 2 * (1 - b) * (1 - f)),
    'soft': lambda b, f: (1 - 2 * f) * b * b + 2 * f * b,
    'lighten': np.maximum,
    'darken': np.minimum,
}


def _pixelate_rgba(rgba: np.ndarray, s: int) -> np.ndarray:
    """Blocky cells of `s` px, the alpha too (each cell keeps its average cover)."""
    if s <= 1:
        return rgba
    h, w = rgba.shape[:2]
    im = Image.fromarray((np.clip(rgba, 0, 1) * 255).astype(np.uint8), 'RGBA')
    small = im.resize((max(1, w // s), max(1, h // s)), Image.BOX)
    return np.asarray(small.resize((w, h), Image.NEAREST), np.float32) / 255


def layered(bg: Image.Image, items: Image.Image, spec: dict, rnd: random.Random) -> np.ndarray:
    """
    Background and items treated apart, then melded (spec keys `bg_effects`, `item_effects`,
    `item_pixel`, `meld`):
    - the background gets its own effects (heavy pixelation, a mesh);
    - the items get theirs and a lighter pixelation, so the hero stays readable;
    - meld: a few soft patches (seeded), each with its own blend mode, strength and fade, where the
      items sink into the background. Like an artist who decided that this part of the figure
      should take the paper's colour and that part should glow: varied by place, not one global mix.
    """
    b = arr(bg)
    for e in spec.get('bg_effects', []):
        b = EFFECTS[e['type']](b, e, rnd)
    it = np.asarray(items, np.float32) / 255
    it = _pixelate_rgba(it, spec.get('item_pixel', 1))
    rgb, alpha = it[..., :3], it[..., 3]
    for e in spec.get('item_effects', []):
        rgb = EFFECTS[e['type']](rgb, e, rnd)
    m = spec.get('meld')
    if not m:
        return b * (1 - alpha[..., None]) + rgb * alpha[..., None]
    h, w = alpha.shape
    yy, xx = np.mgrid[0:h, 0:w]
    # Patches sit where the items are: centres drawn from the items' own pixels.
    ys, xs = np.nonzero(alpha > 0.5)
    modes = m.get('modes', ['multiply', 'screen', 'overlay', 'soft', 'lighten'])
    out_rgb, out_a = rgb.copy(), alpha.copy()
    # Where the meld may act: a band along the items' edges (`edge` px wide), the inside only by
    # `inner`. The figure's body keeps its contrast; its outline is what melts, unevenly.
    zone = np.ones_like(alpha)
    ew = m.get('edge')
    if ew:
        k = int(ew) | 1
        A = Image.fromarray((alpha * 255).astype(np.uint8), 'L')
        band = np.asarray(A.filter(ImageFilter.MaxFilter(k)), np.float32) - np.asarray(A.filter(ImageFilter.MinFilter(k)), np.float32)
        band = np.asarray(Image.fromarray(band.astype(np.uint8), 'L').filter(ImageFilter.GaussianBlur(k / 4)), np.float32) / 255
        inner = m.get('inner', 0.15)
        zone = inner + (1 - inner) * np.clip(band * 1.5, 0, 1)
    if len(ys):
        lo, hi = m.get('radius', [0.12, 0.3])
        for _ in range(m.get('patches', 4)):
            k = rnd.randrange(len(ys))
            cy, cx = ys[k], xs[k]
            r = (lo + rnd.random() * (hi - lo)) * min(w, h)
            # A soft blob, its edge a little uneven (two gaussians off-centre).
            g = np.exp(-(((xx - cx) ** 2 + (yy - cy) ** 2) / (2 * r * r)))
            ox, oy = (rnd.random() - 0.5) * r, (rnd.random() - 0.5) * r
            g = np.maximum(g, 0.7 * np.exp(-(((xx - cx - ox) ** 2 + (yy - cy - oy) ** 2) / (r * r))))
            g = (g * zone * (m.get('strength', 0.7) * (0.5 + rnd.random() * 0.5)))[..., None]
            mode = rnd.choice(modes)
            out_rgb = out_rgb * (1 - g) + BLENDS[mode](b, out_rgb) * g
            # Some patches also let the background through (the figure fades into it there).
            if rnd.random() < m.get('fade_chance', 0.5):
                out_a = out_a * (1 - g[..., 0] * m.get('fade', 0.5))
    # Background-coloured speckle: a few item cells take the background's colour, like a dry brush.
    sp = m.get('speckle', 0.0)
    if sp:
        s = max(1, spec.get('item_pixel', 1))
        rng = np.random.default_rng(rnd.randrange(10 ** 6))
        cells = rng.random(((h + s - 1) // s, (w + s - 1) // s)) < sp
        hit = np.kron(cells, np.ones((s, s), bool))[:h, :w]
        out_a = np.where(hit, out_a * 0.35, out_a)
    return b * (1 - out_a[..., None]) + np.clip(out_rgb, 0, 1) * out_a[..., None]


def picture(spec: dict, seed: int) -> Image.Image:
    W, H = spec.get('size', [960, 720])
    rnd = random.Random(seed)
    bg_svg, items_svg = compose_svg(spec, W, H, rnd)
    bg = render(bg_svg, W, H)
    items = render(items_svg, W, H)
    g = spec.get('item_glow')
    if g:
        halo = items.filter(ImageFilter.GaussianBlur(g.get('radius', 10)))
        bg = Image.alpha_composite(bg, halo.point(lambda v: v * g.get('strength', 1.0)))
    if 'bg_effects' in spec or 'item_effects' in spec or 'meld' in spec:
        a = layered(bg, items, spec, rnd)
    else:
        a = arr(Image.alpha_composite(bg, items))
    for e in spec.get('effects', []):
        a = EFFECTS[e['type']](a, e, rnd)
    return img_of(a)


def main() -> None:
    args = sys.argv[1:]
    if not args:
        print(__doc__)
        return
    spec_path = Path(args[0])
    sheet = None
    if '--sheet' in args:
        i = args.index('--sheet')
        sheet = args[i + 1]
        args = args[:i] + args[i + 2:]
    spec = json.loads(spec_path.read_text())
    presets = spec.get('presets', {})
    out_dir = (spec_path.parent / spec.get('out_dir', 'out')).resolve()
    out_dir.mkdir(parents=True, exist_ok=True)
    names = args[1:] or list(spec['pictures'])
    done = []
    for name in names:
        p = spec['pictures'][name]
        full = merge(merge(spec.get('defaults', {}), presets.get(p.get('preset', ''), {})), p)
        img = picture(full, full.get('seed', sum(map(ord, name))))
        out = full.get('out_size')
        if out:
            img = img.resize(tuple(out), Image.LANCZOS)
        path = out_dir / f'{name}.{full.get("format", "webp")}'
        img.save(path, quality=full.get('quality', 80))
        done.append((name, img))
        print('picture', path)
    if sheet and done:
        tw, th = 320, 240
        cols = 4
        s = Image.new('RGB', (tw * cols, th * ((len(done) + cols - 1) // cols)), 'white')
        for k, (_, im) in enumerate(done):
            s.paste(im.resize((tw, th)), ((k % cols) * tw, (k // cols) * th))
        s.save(sheet, quality=85)
        print('sheet', sheet)


if __name__ == '__main__':
    main()
