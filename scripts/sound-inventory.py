#!/usr/bin/env python3
"""
The sound bank measured (Task 148): one row per instrument and per kit in app/public/sounds/fun/:
notes sampled and their spacing, layers and takes, length, stereo width, how high the sound
reaches, size on disk and decoded in memory. Needs ffmpeg. Prints a markdown table;
docs/audio/quality-plan.md holds the copy it was planned from.

  sample-crate/.venv/bin/python scripts/sound-inventory.py
"""
import json
import subprocess
from pathlib import Path

import numpy as np

FUN = Path(__file__).resolve().parent.parent / 'app/public/sounds/fun'
SR = 44100


def decode(path: Path) -> np.ndarray:
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(path), '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32).reshape(-1, 2).T


def channels(path: Path) -> int:
    out = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'stream=channels', '-of', 'csv=p=0', str(path)], capture_output=True, text=True, check=True).stdout
    return int(out.strip().split(',')[0])


def measure(path: Path) -> dict:
    x = decode(path)
    mid, side = (x[0] + x[1]) / 2, (x[0] - x[1]) / 2
    spec = np.abs(np.fft.rfft(mid)) ** 2
    freq = np.fft.rfftfreq(mid.size, 1 / SR)
    total = np.cumsum(spec)
    return {
        'sec': mid.size / SR,
        'side': 10 * np.log10((np.sum(side**2) + 1e-12) / (np.sum(mid**2) + 1e-12)),
        # 99.9 % of the energy lies under this frequency.
        'top': freq[int(np.searchsorted(total, total[-1] * 0.999))] if total[-1] > 0 else 0,
        'bytes': path.stat().st_size,
        # A decoded AudioBuffer: 32-bit floats, a channel each.
        'ram': mid.size * 4 * channels(path),
    }


def row(name: str, what: str, files: list[Path]) -> str:
    m = [measure(f) for f in files]
    side = float(np.median([i['side'] for i in m]))
    return (f"| {name} | {what} | {np.median([i['sec'] for i in m]):.1f} | {'mono' if side < -50 else f'{side:.0f} dB'} "
            f"| {np.median([i['top'] for i in m]) / 1000:.1f} | {sum(i['bytes'] for i in m) / 1e6:.2f} | {sum(i['ram'] for i in m) / 1e6:.1f} |")


def main() -> None:
    manifest = json.loads((FUN / 'manifest.json').read_text())
    print('| Name | Samples | Length s | Side / mid | Top kHz | MB | MB decoded |\n| --- | --- | --- | --- | --- | --- | --- |')
    for name, notes in sorted(manifest['instruments'].items()):
        gaps = np.diff(sorted(notes))
        print(row(name, f"{len(notes)} notes {min(notes)}-{max(notes)}, every {int(np.median(gaps)) if gaps.size else 0}", [FUN / name / f'{n}.m4a' for n in notes]))
    kits: dict[str, list[str]] = {}
    for hit, path in manifest['drums'].items():
        kits.setdefault(hit.split('.')[0] if '.' in hit else 'shared', []).append(path)
    for kit, paths in sorted(kits.items()):
        print(row(f'kit {kit}', f'{len(paths)} pieces, 1 layer, 1 take', [FUN / p for p in paths]))


if __name__ == '__main__':
    main()
