"""
Renders the fun band's samples (Task 50, second round) into app/public/sounds/fun/.

Three kinds of sources, all processed offline with effects (pedalboard), so the phone plays
finished sounds and spends no CPU on effects:
  1. GeneralUser GS SoundFont (S. Christian Collins, free licence, may be modified and shipped in
     software: docs/web/lic-generaluser-gs.txt): finger bass, tine e-piano, muted guitar, strings,
     brass, rendered note by note with TinySoundFont (its SF2 envelopes and filters applied).
  2. Our own synths, rendered here with numpy: 7-voice supersaw, pluck, synth bass, 808 bass.
  3. Hydrogen's TR-808 kit (GPL-2.0): kick, clap, snare, hats, shaker, cymbal, processed.

Setup (once; tinysoundfont is installed without its pyaudio dependency, which only plays live):
  uv venv sample-crate/.venv
  uv pip install --python sample-crate/.venv/bin/python --no-deps tinysoundfont
  uv pip install --python sample-crate/.venv/bin/python numpy pedalboard
  curl -L -o sample-crate/generaluser/GeneralUser-GS.sf2 \
    https://raw.githubusercontent.com/mrbumpy409/GeneralUser-GS/main/GeneralUser-GS.sf2
Run:
  sample-crate/.venv/bin/python scripts/render-fun-sounds.py
Needs ffmpeg (AAC encoding). Writes <instrument>/<midi>.m4a, drums/<name>.m4a and manifest.json.
"""
import json
import subprocess
import urllib.request
from pathlib import Path

import numpy as np
import tinysoundfont
from pedalboard import (
    Chorus, Compressor, Distortion, Gain, HighpassFilter, HighShelfFilter, Limiter,
    LowpassFilter, LowShelfFilter, PeakFilter, Pedalboard, Reverb,
)

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / 'app/public/sounds/fun'
CRATE = ROOT / 'sample-crate'
SF2 = CRATE / 'generaluser/GeneralUser-GS.sf2'
KIT_URL = 'https://smpldsnds.github.io/hydrogen-drum-samples/h2o808/'
SR = 44100
rng = np.random.default_rng(7)  # fixed: the same files on every run


# ---------- helpers ----------

def trim(x: np.ndarray, floor_db: float = -60.0) -> np.ndarray:
    """Cut the silent tail (all channels under floor_db), with a 20 ms fade."""
    level = np.abs(x).max(axis=0)
    above = np.nonzero(level > 10 ** (floor_db / 20))[0]
    end = min(x.shape[1], (above[-1] + 1 if len(above) else 1) + int(0.02 * SR))
    x = x[:, :end].copy()
    fade = min(int(0.02 * SR), end)
    x[:, -fade:] *= np.linspace(1, 0, fade)
    return x


def normalize(x: np.ndarray, peak_db: float) -> np.ndarray:
    """Peak target leaves room for AAC's overshoot (measured up to +4 dB on the 808 bass)."""
    peak = np.abs(x).max()
    return x if peak == 0 else x * (10 ** (peak_db / 20) / peak)


def write(x: np.ndarray, path: Path, stereo: bool, kbps: int) -> int:
    """float (channels, n) → m4a (AAC) through ffmpeg. Returns the file size."""
    x = x if stereo else x.mean(axis=0, keepdims=True)
    path.parent.mkdir(parents=True, exist_ok=True)
    pcm = np.clip(x.T, -1, 1).astype(np.float32).tobytes()
    subprocess.run(
        ['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', str(x.shape[0]), '-i', '-',
         '-c:a', 'aac', '-b:a', f'{kbps}k', '-movflags', '+faststart', str(path)],
        input=pcm, check=True,
    )
    return path.stat().st_size


def fx(chain: list, x: np.ndarray) -> np.ndarray:
    return Pedalboard(chain)(x.astype(np.float32), SR)


def stereo(x: np.ndarray) -> np.ndarray:
    return x if x.ndim == 2 and x.shape[0] == 2 else np.vstack([x, x])


# ---------- 1. GeneralUser GS through TinySoundFont ----------

synth = tinysoundfont.Synth(samplerate=SR, gain=-6)
sfid = synth.sfload(str(SF2))


def render_sf(program: int, note: int, hold: float, tail: float, vel: int = 100) -> np.ndarray:
    synth.program_select(0, sfid, 0, program)
    synth.noteon(0, note, vel)
    a = np.frombuffer(synth.generate(int(hold * SR)), dtype=np.float32)
    synth.noteoff(0, note)
    b = np.frombuffer(synth.generate(int(tail * SR)), dtype=np.float32)
    synth.notes_off()
    synth.generate(SR // 2)  # flush any tail before the next note
    return np.concatenate([a, b]).reshape(-1, 2).T.copy()


# ---------- 2. our synths ----------

def saw(freq: float, n: int, phase: float = 0.0) -> np.ndarray:
    """Band-limited-ish saw: additive up to 16 kHz (no aliasing on the phone's DAC)."""
    t = np.arange(n) / SR
    out = np.zeros(n)
    k = 1
    while k * freq < 16000 and k <= 60:
        out += np.sin(2 * np.pi * k * freq * t + k * phase) / k
        k += 1
    return out * (2 / np.pi)


def env(n: int, a: float, d: float, s: float, hold: float, r: float) -> np.ndarray:
    t = np.arange(n) / SR
    e = np.where(t < a, t / max(a, 1e-4), s + (1 - s) * np.exp(-(t - a) / max(d / 3, 1e-4)))
    rel = t > hold
    e[rel] = e[rel] * np.exp(-(t[rel] - hold) / max(r / 4, 1e-4))
    return e


def supersaw(note: int, hold: float, tail: float, attack: float) -> np.ndarray:
    """JP-8000 style: 7 saws, the centre one in tune, the others spread ±~18 cents, free phases,
    left/right spread (docs/audio/fun-sounds.md § 3)."""
    n = int((hold + tail) * SR)
    f = 440 * 2 ** ((note - 69) / 12)
    detune = [0, -18, 18, -11, 11, -5, 5]
    pan = [0, -0.8, 0.8, -0.5, 0.5, -0.25, 0.25]
    lr = np.zeros((2, n))
    for c, p in zip(detune, pan):
        v = saw(f * 2 ** (c / 1200), n, rng.uniform(0, 2 * np.pi)) * (1.0 if c == 0 else 0.6)
        lr[0] += v * (1 - p) / 2
        lr[1] += v * (1 + p) / 2
    return lr * env(n, attack, 0.4, 0.8, hold, tail)


def pluck(note: int) -> np.ndarray:
    n = int(1.2 * SR)
    f = 440 * 2 ** ((note - 69) / 12)
    x = saw(f * 2 ** (-7 / 1200), n, 0.3) + saw(f * 2 ** (7 / 1200), n, 1.9) + 0.5 * saw(f * 2, n, 0.7)
    # A moving low-pass: brightness dies with the note (filter envelope, Avid trance pluck).
    out = np.zeros(n)
    cut = 6500 * np.exp(-np.arange(n) / (0.09 * SR)) + 500
    y = 0.0
    for i in range(n):  # one-pole low-pass, coefficient per sample
        a = 1 - np.exp(-2 * np.pi * cut[i] / SR)
        y += a * (x[i] - y)
        out[i] = y
    return stereo(out * env(n, 0.002, 0.25, 0.0, 0.05, 0.3))


def synth_bass(note: int) -> np.ndarray:
    n = int(1.0 * SR)
    f = 440 * 2 ** ((note - 69) / 12)
    t = np.arange(n) / SR
    x = 0.6 * saw(f, n) + 0.5 * np.sign(np.sin(2 * np.pi * f / 2 * t))  # saw + square sub
    out = np.zeros(n)
    cut = 2200 * np.exp(-t / 0.12) + 420 * 2 ** ((note - 40) / 24)
    y1 = y2 = 0.0
    for i in range(n):  # two one-poles = 12 dB/oct
        a = 1 - np.exp(-2 * np.pi * cut[i] / SR)
        y1 += a * (x[i] - y1)
        y2 += a * (y1 - y2)
        out[i] = y2
    return stereo(out * env(n, 0.003, 0.2, 0.7, 0.6, 0.15))


def bass808(note: int) -> np.ndarray:
    """Sine with a short pitch drop and a click; saturated later so a phone hears its harmonics."""
    n = int(1.6 * SR)
    f = 440 * 2 ** ((note - 69) / 12)
    t = np.arange(n) / SR
    pitch = f * (1 + 1.5 * np.exp(-t / 0.018))
    x = np.sin(2 * np.pi * np.cumsum(pitch) / SR)
    return stereo(x * env(n, 0.001, 1.2, 0.0, 1.6, 0.1) ** 0.7)


# ---------- the instruments ----------

GLUE = Compressor(threshold_db=-18, ratio=3, attack_ms=10, release_ms=120)
ROOM = Reverb(room_size=0.35, damping=0.6, wet_level=0.16, dry_level=0.9, width=1.0)
HALL = Reverb(room_size=0.7, damping=0.5, wet_level=0.22, dry_level=0.85, width=1.0)

# name: (notes, make(note) -> stereo float, effects, peak dB, stereo file, kbps)
INSTRUMENTS = {
    # Disko-pop's sampled band
    'bass': (range(28, 56, 3), lambda m: render_sf(33, m, 1.1, 0.25),
             [HighpassFilter(30), Distortion(drive_db=8), LowpassFilter(5000),
              PeakFilter(800, 3, 1.0), Compressor(threshold_db=-20, ratio=4, attack_ms=5, release_ms=80)],
             -3.0, False, 80),
    'epiano': (range(48, 86, 3), lambda m: render_sf(4, m, 1.2, 0.5),
               [HighpassFilter(140), Chorus(rate_hz=0.8, depth=0.2, mix=0.35), GLUE, ROOM], -3.0, True, 96),
    'guitar': (range(48, 76, 3), lambda m: render_sf(28, m, 0.35, 0.2),
               [HighpassFilter(220), HighShelfFilter(3000, 3), GLUE, Chorus(rate_hz=1.1, depth=0.15, mix=0.3)],
               -3.0, True, 80),
    'strings': (range(48, 86, 3), lambda m: render_sf(48, m, 2.6, 0.6),
                [HighpassFilter(180), HighShelfFilter(5000, 2), GLUE, HALL], -3.0, True, 80),
    'brass': (range(48, 80, 3), lambda m: render_sf(61, m, 0.7, 0.3),
              [HighpassFilter(150), Compressor(threshold_db=-16, ratio=4, attack_ms=3, release_ms=100), ROOM],
              -3.0, True, 80),
    # Our synths (Euroviisu, K-pop)
    'supersaw': (range(48, 86, 3), lambda m: supersaw(m, 2.6, 0.5, 0.012),
                 [HighpassFilter(160), LowpassFilter(7000), Chorus(rate_hz=0.5, depth=0.25, mix=0.3), GLUE, HALL],
                 -3.0, True, 96),
    'pluck': (range(48, 86, 3), pluck,
              [HighpassFilter(200), Distortion(drive_db=4), ROOM], -6.0, True, 80),
    'synthbass': (range(28, 56, 3), synth_bass,
                  [Distortion(drive_db=10), LowpassFilter(3500), PeakFilter(900, 3, 1.0), GLUE],
                  -3.0, False, 80),
    'bass808': (range(28, 50, 3), bass808,
                [Distortion(drive_db=14), LowpassFilter(2500), Compressor(threshold_db=-14, ratio=3)],
                -5.0, False, 80),
}

DRUMS = {
    # name: (source file, effects, peak dB)
    'kick': ('808_Kick_Short.m4a', [Distortion(drive_db=6), LowShelfFilter(70, 4), PeakFilter(3500, 4, 1.2),
                                    Compressor(threshold_db=-14, ratio=4, attack_ms=8, release_ms=60)], -1.0),
    'kickLong': ('808_Kick_Long.m4a', [Distortion(drive_db=9), LowShelfFilter(60, 3), PeakFilter(3000, 4, 1.2),
                                       Compressor(threshold_db=-14, ratio=4, attack_ms=8, release_ms=90)], -1.0),
    # Clap: brightened and widened with a room (Future Music via the drum-bus search; Attack eurodisco).
    'clap': ('808_Clap.m4a', [HighpassFilter(250), HighShelfFilter(6000, 4), Compressor(threshold_db=-16, ratio=3),
                              Reverb(room_size=0.45, damping=0.4, wet_level=0.35, dry_level=0.8, width=1.0)], -4.0),
    'snare': ('808_Snare_1.m4a', [HighpassFilter(150), Distortion(drive_db=5), HighShelfFilter(5000, 3),
                                  Reverb(room_size=0.3, damping=0.5, wet_level=0.18, dry_level=0.9)], -4.0),
    'hat': ('808_Hat_Closed.m4a', [HighpassFilter(5000), HighShelfFilter(9000, 3)], -6.0),
    'hatOpen': ('808_Hat_Open.m4a', [HighpassFilter(4000), HighShelfFilter(9000, 3)], -6.0),
    'shaker': ('808_Shaker.m4a', [HighpassFilter(3000), HighShelfFilter(9000, 2)], -9.0),
    'crash': ('808_Cymbal.m4a', [HighpassFilter(500), HALL], -4.0),
}


def decode(path: Path) -> np.ndarray:
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(path), '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32).reshape(-1, 2).T.copy()


def main() -> None:
    # Only the rendered audio goes; README.md and the LICENSE files in the folder stay.
    for old in OUT.rglob('*.m4a'):
        old.unlink()
    manifest: dict = {'instruments': {}, 'drums': {}, 'bytes': 0}
    total = 0
    for name, (notes, make, chain, peak, st, kbps) in INSTRUMENTS.items():
        files = []
        for m in notes:
            x = normalize(trim(fx(chain + [Limiter(threshold_db=-1)], stereo(make(m)))), peak)
            total += write(x, OUT / name / f'{m}.m4a', st, kbps)
            files.append(m)
        manifest['instruments'][name] = files
        print(f'{name}: {len(files)} notes')
    raw_dir = CRATE / 'h2o808'
    raw_dir.mkdir(parents=True, exist_ok=True)
    for name, (src, chain, peak) in DRUMS.items():
        raw = raw_dir / src
        if not raw.exists():
            urllib.request.urlretrieve(KIT_URL + src, raw)
        x = normalize(trim(fx(chain + [Limiter(threshold_db=-1)], decode(raw))), peak)
        total += write(x, OUT / 'drums' / f'{name}.m4a', name in ('clap', 'snare', 'crash'), 96)
        manifest['drums'][name] = f'drums/{name}.m4a'
    manifest['bytes'] = total
    (OUT / 'manifest.json').write_text(json.dumps(manifest, indent=1) + '\n')
    print(f'{total / 1e6:.2f} MB in {OUT.relative_to(ROOT)}')
    # The app's per-file list (path, size, sha1): the device downloads only what changed (Task 54).
    subprocess.run(['node', str(ROOT / 'scripts' / 'sound-files.mjs')], check=True)


if __name__ == '__main__':
    main()
