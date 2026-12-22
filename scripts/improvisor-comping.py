#!/usr/bin/env python3
"""
Measures the jazz pianists' comping rhythms in Impro-Visor's style files (research/repos/improvisor,
GPL-2.0-or-later, data only: read, never run) and writes docs/theory-book/jazz-comping.yaml (Task 141).

Each style's chord-pattern rules (X strike, R rest, durations 1 2 4 8 16, dots, + ties) are cut
into one-bar rhythms on the swung 8th grid (16 steps: an 8th is two steps), weighted by the rule's
weight. Per style: hits per bar, the share of long chords (a beat or more), the share on each 8th,
and the commonest bars. Usage: python3 scripts/improvisor-comping.py
"""
import collections, pathlib, re

ROOT = pathlib.Path(__file__).resolve().parent.parent
STYLES = ROOT / 'research/repos/improvisor/styles'
OUT = ROOT / 'docs/theory-book/jazz-comping.yaml'
PIANISTS = ['swing-RedGarland', 'swing-BarryHarris', 'swing-BobbyTimmons', 'swing-BudPowell',
            'swing-HoraceSilver', 'swing-SonnyClark', 'swing-TadDameron']


def beats(tok):
    total = 0.0
    for part in tok.split('+'):
        m = re.match(r'(\d+)(\.*)', part)
        if not m:
            continue
        v = d = 4 / int(m.group(1))
        for _ in m.group(2):
            d /= 2
            v += d
        total += v
    return total


def measure(name):
    text = (STYLES / f'{name}.sty').read_text(errors='replace')
    rules = re.findall(r'\(chord-pattern \(name[^)]*\)\(rules ([^)]*)\)\(weight ([\d.]+)\)', text)
    slots, bars_c = collections.Counter(), collections.Counter()
    hits = longs = bar_w = 0.0
    for rule, w in rules:
        w = float(w)
        pos, onsets = 0.0, []
        for tok in rule.split():
            d = beats(tok[1:])
            if tok[0] == 'X':
                onsets.append(pos)
                slots[round(pos * 2) % 8] += w
                hits += w
                longs += w if d >= 1 else 0
            pos += d
        nbars = max(1, round(pos / 4))
        for b in range(nbars):
            steps = ['.'] * 16
            for o in onsets:
                if b * 4 <= o < b * 4 + 4:
                    steps[round((o - b * 4) * 4) % 16] = 'x'
            bars_c[''.join(steps)] += w
            bar_w += w
    return {
        'hits-per-bar': round(hits / bar_w, 2),
        'long': round(longs / hits * 100),
        'on-8ths': {k: round(v / hits * 100) for k, v in sorted(slots.items())},
        'off-beat': round(sum(v for k, v in slots.items() if k % 2) / hits * 100),
        'bars': [(s, round(v / bar_w * 100)) for s, v in bars_c.most_common(4)],
    }


def main():
    lines = [
        '# Jazz comping rhythms measured: the pianist styles in Impro-Visor (GPL-2.0-or-later, Robert',
        "# Keller's group), one-bar rhythms of the chord rules on the swung 8th grid, by",
        '# scripts/improvisor-comping.py (Task 141). steps: 16 characters, x a chord struck, an 8th = 2 steps.',
        '# on-8ths: % of the strikes on each 8th of the bar (0 = beat 1, 1 = the and of 1, ... 7 = the and of 4,',
        "# the anticipation of the next bar's chord). long: % of strikes held a beat or more. off-beat: % on an and.",
        '# Do not edit by hand: rerun the script.',
        'source: repo:improvisor',
        'swing: 0.67',
        'pianists:',
    ]
    for name in PIANISTS:
        m = measure(name)
        lines.append(f"  {name.removeprefix('swing-')}:")
        lines.append(f"    hits-per-bar: {m['hits-per-bar']}")
        lines.append(f"    long: {m['long']}")
        lines.append(f"    off-beat: {m['off-beat']}")
        lines.append('    on-8ths: { ' + ', '.join(f'{k}: {v}' for k, v in m['on-8ths'].items()) + ' }')
        lines.append('    bars:')
        for s, share in m['bars']:
            lines.append(f"      - {{ steps: '{s}', share: {share} }}")
    OUT.write_text('\n'.join(lines) + '\n')
    print(f'wrote {OUT.relative_to(ROOT)}')


if __name__ == '__main__':
    main()
