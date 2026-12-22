# /// script
# dependencies = ["fonttools", "brotli"]
# ///
"""The chord symbols' font (docs/design/chord-symbols.md): small, only the letters chords use.

    uv run scripts/make-chord-font.py

Downloads two OFL fonts from npm (Fontsource) into sample-crate/fonts/ (git-ignored) and writes
  app/src/assets/fonts/chord-letters.woff2  Open Sans, weights 500-700, widths 75-100 %
  app/src/assets/fonts/chord-signs.woff2    sharp and flat of Noto Sans Symbols, 600, narrowed
  app/src/lib/sheet/chordWidths.ts          each letter's width, for lib/sheet/fitBar.ts
"""
import io
import json
import tarfile
import urllib.request
from pathlib import Path

from fontTools.pens.transformPen import TransformPen
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.subset import Options, Subsetter
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

ROOT = Path(__file__).resolve().parent.parent
CRATE = ROOT / 'sample-crate/fonts'
OUT = ROOT / 'app/src/assets/fonts'
TABLE = ROOT / 'app/src/lib/sheet/chordWidths.ts'
# Every printable ASCII letter: the keyboard grid shows what is being typed too. And the dot of an empty beat.
LETTERS = [*range(0x20, 0x7F), 0xB7, 0x2013, 0xC4, 0xD6, 0xE4, 0xF6]
IN_CHORDS = 'ABCDEFGHabdgijmsu0123456789/()'
SIGNS = {0x266F: '♯', 0x266D: '♭'}
# Drawn (x scale, y scale, raised by, in 1/1000 em): as tall as the capitals, standing on their line.
SIGN_SHAPE = {0x266F: (0.75, 0.95, 170), 0x266D: (0.95, 1.2, 30)}


def fetch(package: str, file: str) -> TTFont:
    path = CRATE / file
    if not path.exists():
        CRATE.mkdir(parents=True, exist_ok=True)
        meta = json.load(urllib.request.urlopen(f'https://registry.npmjs.org/{package}/latest'))
        tar = tarfile.open(fileobj=io.BytesIO(urllib.request.urlopen(meta['dist']['tarball']).read()))
        path.write_bytes(tar.extractfile(f'package/files/{file}').read())
        (OUT / f'LICENSE-{package.split("/")[1]}.txt').write_bytes(tar.extractfile('package/LICENSE').read())
    return TTFont(path)


def subset(font: TTFont, unicodes) -> TTFont:
    options = Options()
    options.layout_features = ['kern']
    s = Subsetter(options)
    s.populate(unicodes=list(unicodes))
    s.subset(font)
    return font


def save(font: TTFont, name: str) -> None:
    font.flavor = 'woff2'
    font.save(OUT / name)
    print(name, (OUT / name).stat().st_size, 'bytes')


def advances(font: TTFont, chars) -> dict[str, float]:
    cmap, upem = font.getBestCmap(), font['head'].unitsPerEm
    return {c: round(font['hmtx'][cmap[ord(c)]][0] / upem, 3) for c in chars}


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    TABLE.parent.mkdir(parents=True, exist_ok=True)
    source = lambda: subset(fetch('@fontsource-variable/open-sans', 'open-sans-latin-wdth-normal.woff2'), LETTERS)
    save(instantiateVariableFont(source(), {'wght': (500, 500, 700)}), 'chord-letters.woff2')
    wide, narrow = (advances(instantiateVariableFont(source(), {'wght': 600, 'wdth': w}), IN_CHORDS) for w in (100, 75))

    signs = subset(fetch('@fontsource-variable/noto-sans-symbols', 'noto-sans-symbols-symbols-wght-normal.woff2'), SIGNS)
    signs = instantiateVariableFont(signs, {'wght': 600})
    glyphs, cmap = signs.getGlyphSet(), signs.getBestCmap()
    drawn = {}
    for code, (sx, sy, up) in SIGN_SHAPE.items():
        pen = TTGlyphPen(glyphs)
        glyphs[cmap[code]].draw(TransformPen(pen, (sx, 0, 0, sy, 0, up)))
        drawn[cmap[code]] = (pen.glyph(), sx)
    for name, (glyph, sx) in drawn.items():
        signs['glyf'][name] = glyph
        glyph.recalcBounds(signs['glyf'])
        signs['hmtx'][name] = (round(signs['hmtx'][name][0] * sx), glyph.xMin)
    save(signs, 'chord-signs.woff2')
    sign_widths = advances(signs, SIGNS.values())

    full, small = {**wide, **sign_widths}, {**narrow, **sign_widths}
    rows = '\n'.join(f"  '{c}': [{full[c]}, {small[c]}]," for c in full)
    TABLE.write_text(
        '/**\n * Written by scripts/make-chord-font.py, not by hand: how wide each letter of the chord font is, in\n'
        ' * ems, at its full width and at its narrowest (75 %). The sharp and the flat have one width.\n */\n'
        f'export const CHORD_WIDTHS: Record<string, readonly [full: number, narrow: number]> = {{\n{rows}\n}}\n')


main()
