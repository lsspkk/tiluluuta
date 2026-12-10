"""
Processes the old band's samples (Task 65): the Splendid Grand piano, the Smolken pizzicato double
bass and the Hydrogen GMRockKit drums get the same kind of offline treatment as the dance band
(docs/audio/fun-sounds.md), so the phone plays finished sounds and spends no CPU on effects.

  Drums: light saturation (not on cymbals and hats), compression that lets the hit through, a
         short room.
  Bass:  compression, a lift around 800 Hz so a phone speaker hears the notes.
  Piano: high-pass and a small cut of the low-mid mud, light compression, a little room (short: a
         long tail on every note smears quick chord changes).

Loudness: each file gets its own make-up gain, so its loudness (the loudest 400 ms) matches its
original. So the piano's soft and loud layers, the bass dynamics and the kit's balance stay as
they were, the measured mix (docs/audio/mix.md) stays valid, and the A/B page compares sound, not
volume (a whole-instrument gain was tried first: compression and saturation moved single hits by
up to 8 dB). A file whose peak would pass -1 dBFS, or its original's peak if that is higher, is
turned down to it (reported per instrument).

The unprocessed files are kept in sample-crate/band-raw/ (copied from app/public/sounds/ on the
first run, git-ignored), so a run always starts from the originals.

Setup: the venv of scripts/render-fun-sounds.py (numpy, pedalboard) and ffmpeg.
Run:
  sample-crate/.venv/bin/python scripts/render-band-sounds.py           # A/B set for /demo/band.html
  sample-crate/.venv/bin/python scripts/render-band-sounds.py --apply   # processed files into the app
The A/B set goes to app/demo/band-sounds/{raw,processed}/ (dev server only, git-ignored). --apply
writes the processed files over app/public/sounds/{piano,bass,drums} and updates files.json, so a
phone downloads just those files once (Task 54).
"""
import shutil
import subprocess
import sys
from pathlib import Path

import numpy as np
from pedalboard import (
    Compressor, Distortion, HighpassFilter, PeakFilter, Pedalboard, Reverb,
)

ROOT = Path(__file__).resolve().parent.parent
SOUNDS = ROOT / 'app/public/sounds'
RAW = ROOT / 'sample-crate/band-raw'
AB = ROOT / 'app/demo/band-sounds'
SR = 44100
FOLDERS = ['piano', 'bass', 'drums']
CEILING_DB = -1.0


def room(size: float, wet: float, width: float) -> Reverb:
    return Reverb(room_size=size, damping=0.6, wet_level=wet, dry_level=1.0 - wet / 2, width=width)


PIANO = [
    HighpassFilter(70),
    PeakFilter(280, -2.5, 0.9),  # the boxy low-mid of a close-miked grand
    Compressor(threshold_db=-22, ratio=2.5, attack_ms=15, release_ms=180),
    room(0.22, 0.12, 1.0),
]
BASS = [
    HighpassFilter(35),
    Compressor(threshold_db=-22, ratio=4, attack_ms=8, release_ms=100),
    PeakFilter(800, 3.5, 1.0),
]
# Drums: saturation on the skins only; the attack (6 ms) lets each hit's transient through.
SKINS = [
    Distortion(drive_db=4),
    Compressor(threshold_db=-20, ratio=3, attack_ms=6, release_ms=90),
    room(0.16, 0.1, 0.0),
]
METAL = [
    Compressor(threshold_db=-20, ratio=2, attack_ms=4, release_ms=120),
    room(0.16, 0.08, 0.0),
]
KICK = [Distortion(drive_db=4), PeakFilter(3200, 2.5, 1.2),
        Compressor(threshold_db=-18, ratio=3, attack_ms=8, release_ms=70), room(0.12, 0.06, 0.0)]


def chain_for(rel: Path) -> list:
    folder = rel.parts[0]
    if folder == 'piano':
        return PIANO
    if folder == 'bass':
        return BASS
    name = rel.name.lower()
    if 'kick' in name:
        return KICK
    if rel.parts[1] in ('h2ogmhh', 'h2ogmcy') or 'shaker' in name:
        return METAL
    return SKINS


def decode(path: Path, channels: int) -> np.ndarray:
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(path), '-f', 'f32le', '-ac', str(channels), '-ar', str(SR), '-'],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32).reshape(-1, channels).T.copy()


def probe(path: Path) -> tuple[int, int]:
    """Channels and bit rate (kbps, rounded to 8) of the original, so the new file matches."""
    out = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'stream=channels,bit_rate', '-of', 'csv=p=0', str(path)],
                         capture_output=True, text=True, check=True).stdout.strip().split(',')
    return int(out[0]), max(48, round(int(out[1]) / 8000) * 8)


def write(x: np.ndarray, path: Path, kbps: int) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    # No clip at 1.0: AAC carries float peaks over full scale (the originals decode at up to
    # +1.7 dBFS), and Web Audio plays them in float.
    pcm = np.clip(x.T, -4, 4).astype(np.float32).tobytes()
    subprocess.run(
        ['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', str(x.shape[0]), '-i', '-',
         '-c:a', 'aac', '-b:a', f'{kbps}k', '-movflags', '+faststart', str(path)],
        input=pcm, check=True,
    )


def loudest(x: np.ndarray) -> float:
    """dB RMS of the loudest 400 ms (100 ms hops): the plain-RMS cousin of EBU momentary max."""
    mono = x.mean(axis=0)
    win, hop = int(0.4 * SR), int(0.1 * SR)
    if len(mono) <= win:
        return 10 * np.log10(np.mean(mono ** 2) + 1e-12)
    return max(10 * np.log10(np.mean(mono[i:i + win] ** 2) + 1e-12) for i in range(0, len(mono) - win, hop))


def trim(x: np.ndarray, keep: int, floor_db: float = -70.0) -> np.ndarray:
    """Cut the reverb's silent tail, never shorter than the original (`keep` samples), 20 ms fade."""
    level = np.abs(x).max(axis=0)
    above = np.nonzero(level > 10 ** (floor_db / 20))[0]
    end = min(x.shape[1], max(keep, (above[-1] + 1 if len(above) else 1) + int(0.02 * SR)))
    x = x[:, :end].copy()
    fade = min(int(0.02 * SR), end)
    x[:, -fade:] *= np.linspace(1, 0, fade)
    return x


def peak_db(x: np.ndarray) -> float:
    return 20 * np.log10(np.abs(x).max() + 1e-12)


def main() -> None:
    apply = '--apply' in sys.argv
    if not RAW.exists():
        for folder in FOLDERS:
            shutil.copytree(SOUNDS / folder, RAW / folder)
        print(f'kept the originals in {RAW.relative_to(ROOT)}')

    files = sorted(p.relative_to(RAW) for p in RAW.rglob('*.m4a'))
    done: dict[Path, tuple[np.ndarray, int]] = {}
    report = []
    for folder in FOLDERS:
        group = [f for f in files if f.parts[0] == folder]
        gains, trimmed = [], 0
        for rel in group:
            channels, kbps = probe(RAW / rel)
            x = decode(RAW / rel, channels)
            # Reverb tail room: one second of silence after the note.
            padded = np.pad(x, ((0, 0), (0, SR)))
            y = Pedalboard(chain_for(rel))(padded.astype(np.float32), SR)
            y = trim(y, x.shape[1])
            gain_db = loudest(x) - loudest(y)
            gains.append(gain_db)
            y = y * 10 ** (gain_db / 20)
            # Over the ceiling (-1 dBFS, or the original's own peak if higher): the whole file a little softer (pedalboard's Limiter is JUCE's,
            # which compresses and adds its own make-up gain, so it is not used here).
            over = peak_db(y) - max(CEILING_DB, peak_db(x))
            if over > 0:
                y = y * 10 ** (-over / 20)
                trimmed += 1
            done[rel] = (y, kbps)
        report.append(f'{folder}: {len(group)} files, make-up {min(gains):+.1f} … {max(gains):+.1f} dB, {trimmed} turned down to the ceiling')

    targets = [SOUNDS] if apply else [AB / 'processed']
    if not apply:
        shutil.rmtree(AB, ignore_errors=True)
        for folder in FOLDERS:
            shutil.copytree(RAW / folder, AB / 'raw' / folder)
    for base in targets:
        for rel, (y, kbps) in done.items():
            write(y, base / rel, kbps)
    for line in report:
        print(line)

    def size(base: Path) -> float:
        return sum(p.stat().st_size for f in FOLDERS for p in (base / f).rglob('*.m4a')) / 1e6

    print(f'originals {size(RAW):.2f} MB, processed {size(targets[0]):.2f} MB')
    if apply:
        # The app's per-file list (path, size, sha1): the device downloads only what changed.
        subprocess.run(['node', str(ROOT / 'scripts' / 'sound-files.mjs')], check=True)
    else:
        print(f'A/B set in {AB.relative_to(ROOT)}: open /demo/band.html on the dev server')


if __name__ == '__main__':
    main()
