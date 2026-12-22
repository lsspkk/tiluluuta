#!/usr/bin/env python3
"""
The studio bank (epic M20, docs/audio/quality-plan.md): better sounds under the same names as the
first bank's (scripts/render-fun-sounds.py), into app/public/sounds/studio/. The app plays these;
the listening room's Studio topic can switch back to the first bank to compare.

Unlike render-fun-sounds.py these are nearly dry: the room, the echo and the master are live
(lib/audio/studio.ts), so a sound is not washed twice. Drums and recorded instruments have layers
(soft to loud, chosen by velocity) and takes (played in turn).

Sources, all CC0 but the piano (docs/audio/sound-library.md § Studio bank):
  rusty  Karoryfer Big Rusty Drums     virt   Virtuosity Drums (Versilian Studios, Karoryfer)
  vsco   VSCO 2 Community Edition      bass   D. Smolken's double bass, pizzicato
  salam  Salamander Grand Piano, Alexander Holm (CC-BY 3.0)

and our own synths, made here.

  sample-crate/.venv/bin/python scripts/render-studio-sounds.py            # everything
  sample-crate/.venv/bin/python scripts/render-studio-sounds.py dance pop  # only these groups
Groups: dance, pop, strings, brass, piano, folk, flute, bass, jazz, chill. Downloads what it
lacks into sample-crate/studio/ (git-ignored).
"""
import json
import subprocess
import sys
import urllib.parse
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import numpy as np
from pedalboard import (
    Bitcrush, Chain, Compressor, Distortion, Gain, HighpassFilter, HighShelfFilter,
    LowpassFilter, LowShelfFilter, Mix, PeakFilter, Pedalboard, Resample, Reverb,
)

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / 'app/public/sounds/studio'
NOW = ROOT / 'app/public/sounds/fun'
CRATE = ROOT / 'sample-crate/studio'
SR = 44100
rng = np.random.default_rng(20)  # fixed: the same files on every run

RAW = {
    'rusty': 'sfzinstruments/karoryfer.big-rusty-drums/main/Samples/',
    'virt': 'sfzinstruments/virtuosity_drums/master/Samples/',
    'vsco': 'sgossner/VSCO-2-CE/master/',
    'salam': 'sfzinstruments/SalamanderGrandPiano/master/Samples/',
    'bass': 'sfzinstruments/dsmolken.double-bass/master/pizz/',
}


# ---------- files ----------

def fetch(src: str, path: str) -> Path:
    """A source file, downloaded once."""
    to = CRATE / src / path
    if not to.exists():
        to.parent.mkdir(parents=True, exist_ok=True)
        part = to.with_name(to.name + '.part')
        urllib.request.urlretrieve('https://raw.githubusercontent.com/' + RAW[src] + urllib.parse.quote(path), part)
        part.rename(to)
    return to


def load(path: Path) -> np.ndarray:
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(path), '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32).reshape(-1, 2).T.copy()


def write(x: np.ndarray, name: str, stereo: bool, kbps: int) -> str:
    path = OUT / name
    path.parent.mkdir(parents=True, exist_ok=True)
    x = x if stereo else x.mean(axis=0, keepdims=True)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', str(x.shape[0]), '-i', '-', '-c:a', 'aac', '-b:a', f'{kbps}k', '-movflags', '+faststart', str(path)],
                   input=np.clip(x.T, -1, 1).astype(np.float32).tobytes(), check=True)
    return name


# ---------- shaping ----------

def fx(chain: list, x: np.ndarray) -> np.ndarray:
    return Pedalboard(chain)(x.astype(np.float32), SR)


def both(x: np.ndarray) -> np.ndarray:
    return x if x.ndim == 2 else np.vstack([x, x])


def cut(x: np.ndarray, length: float, before: float = 0.002) -> np.ndarray:
    """From just before the hit (a tenth of the peak) to `length`, faded out."""
    level = np.abs(x).max(axis=0)
    start = max(0, int(np.argmax(level > level.max() * 0.1)) - int(before * SR))
    x = x[:, start:start + int(length * SR)].copy()
    fade = max(1, int(x.shape[1] * 0.25))
    x[:, -fade:] *= np.cos(np.linspace(0, np.pi / 2, fade)) ** 2
    ramp = int(0.0008 * SR)
    x[:, :ramp] *= np.linspace(0, 1, ramp)
    return x


def loudness(x: np.ndarray, seconds: float) -> float:
    head = x[:, :int(seconds * SR)]
    return 20 * np.log10(np.sqrt(np.mean(head ** 2)) + 1e-9)


def match(x: np.ndarray, ref: np.ndarray, seconds: float, peak_db: float = -1.0) -> np.ndarray:
    """As loud as the sound it stands in for, so old against new compares sound, not level."""
    x = x * 10 ** ((loudness(ref, seconds) - loudness(x, seconds)) / 20)
    top = 10 ** (peak_db / 20)
    return x if np.abs(x).max() <= top else np.tanh(x / top * 0.9) * top


def today(name: str) -> np.ndarray:
    return load(NOW / f'{name}.m4a')


def repitch(x: np.ndarray, semitones: float) -> np.ndarray:
    ratio = 2 ** (semitones / 12)
    t = np.arange(int(x.shape[1] / ratio)) * ratio
    return np.vstack([np.interp(t, np.arange(x.shape[1]), ch) for ch in x])


def cents_off(x: np.ndarray, midi: float) -> float:
    """How far a held note is from `midi`, in cents, by autocorrelation (within a semitone and a half)."""
    f = 440 * 2 ** ((midi - 69) / 12)
    mono = x.mean(axis=0)
    a = mono[int(0.25 * SR):int(0.25 * SR) + 16384]
    if a.size < 16384:
        return 0.0
    spec = np.fft.rfft(a * np.hanning(a.size), 65536)
    ac = np.fft.irfft(np.abs(spec) ** 2)
    lo, hi = int(SR / (f * 2 ** (1.5 / 12))), int(SR / (f * 2 ** (-1.5 / 12))) + 1
    k = lo + int(np.argmax(ac[lo:hi + 1]))
    y0, y1, y2 = ac[k - 1], ac[k], ac[k + 1]
    lag = k + 0.5 * (y0 - y2) / (y0 - 2 * y1 + y2 + 1e-12)
    return float(1200 * np.log2(SR / lag / f))


def partial_off(x: np.ndarray, midi: float) -> float:
    """The same by the strongest of the first four partials: a low string's ear-pitch is in its overtones."""
    f = 440 * 2 ** ((midi - 69) / 12)
    a = x.mean(axis=0)[int(0.2 * SR):int(0.2 * SR) + 32768]
    spec, freq = np.abs(np.fft.rfft(a * np.hanning(a.size), 1 << 18)), np.fft.rfftfreq(1 << 18, 1 / SR)
    best = (0.0, 0.0)
    for k in (1, 2, 3, 4):
        near = np.where((freq > f * k * 2 ** (-1 / 12)) & (freq < f * k * 2 ** (1 / 12)), spec, 0)
        i = int(np.argmax(near))
        best = max(best, (float(near[i]), 1200 * np.log2(freq[i] / (f * k))))
    return best[1]


# ---------- the bank ----------

class Bank:
    """drums: hit -> layers (soft to loud) -> takes; instruments: name -> note -> layers -> takes."""

    def __init__(self) -> None:
        f = OUT / 'manifest.json'
        self.data = json.loads(f.read_text()) if f.exists() else {'drums': {}, 'instruments': {}}

    def drum(self, hit: str, layers: list[list[np.ndarray]], stereo: bool = True, kbps: int = 112, as_loud_as: str | None = None) -> None:
        ref = today('drums/' + (as_loud_as or hit).replace('.', '/'))
        out = [[write(match(x, ref, 0.15), f"drums/{hit.replace('.', '/')}/{i}-{j}.m4a", stereo, kbps) for j, x in enumerate(takes)] for i, takes in enumerate(layers)]
        self.data['drums'][hit] = out
        print(f'{hit}: {len(layers)} layers, {sum(map(len, layers))} files', flush=True)

    def instrument(self, name: str, notes: dict[int, list[list[np.ndarray]]], stereo: bool = True, kbps: int = 112) -> None:
        old = json.loads((NOW / 'manifest.json').read_text())['instruments'][name]
        out = {}
        for midi, layers in notes.items():
            ref = today(f'{name}/{min(old, key=lambda n: abs(n - midi))}')
            out[str(midi)] = [[write(match(x, ref, 0.6), f'{name}/{midi}-{i}-{j}.m4a', stereo, kbps) for j, x in enumerate(takes)] for i, takes in enumerate(layers)]
        self.data['instruments'][name] = out
        print(f'{name}: {len(notes)} notes', flush=True)

    def save(self) -> None:
        (OUT / 'manifest.json').write_text(json.dumps(self.data, indent=1) + '\n')


# ---------- our synths ----------

def hz(midi: float) -> float:
    return 440 * 2 ** ((midi - 69) / 12)


def saw(freq: float, n: int, phase: float) -> np.ndarray:
    """A saw with its full top (the old one stopped at 60 harmonics, 8 kHz on C3): PolyBLEP, 2x."""
    dt = freq / (2 * SR)
    p = (phase + np.arange(2 * n) * dt) % 1.0
    y = 2 * p - 1
    a, b = p < dt, p > 1 - dt
    y[a] -= 2 * (p[a] / dt) - (p[a] / dt) ** 2 - 1
    y[b] -= ((p[b] - 1) / dt) ** 2 + 2 * ((p[b] - 1) / dt) + 1
    return (y[::2] + y[1::2]) / 2


def adsr(n: int, a: float, d: float, s: float, hold: float, r: float) -> np.ndarray:
    t = np.arange(n) / SR
    e = np.where(t < a, t / a, s + (1 - s) * np.exp(-(t - a) / (d / 3)))
    return np.where(t > hold, e * np.exp(-(t - hold) / (r / 4)), e)


def sweep(x: np.ndarray, cutoff: np.ndarray, poles: int = 2) -> np.ndarray:
    """A low-pass whose cutoff moves (one-poles in a row)."""
    a = 1 - np.exp(-2 * np.pi * np.minimum(cutoff, 18000) / SR)
    for _ in range(poles):
        y, out = 0.0, np.empty(x.size)
        for i, (v, k) in enumerate(zip(x.tolist(), a.tolist())):
            y += k * (v - y)
            out[i] = y
        x = out
    return x


def supersaw(m: int) -> np.ndarray:
    """Seven saws a side with their own phases, so left and right differ (wide), a quiet octave
    above for the shine; the centre saw stays in the middle (docs/web/syn-plap-supersaw.txt)."""
    n = int(3.4 * SR)
    sides = []
    for _ in range(2):
        v = sum(saw(hz(m) * 2 ** (c / 1200), n, rng.random()) for c in (-19, -11.5, -5, 5, 11.5, 19)) * 0.55
        v = v + 0.16 * sum(saw(hz(m + 12) * 2 ** (c / 1200), n, rng.random()) for c in (-12, 12))
        sides.append(v)
    x = np.vstack(sides) + saw(hz(m), n, 0.0)
    return x * adsr(n, 0.006, 0.5, 0.8, 2.8, 0.6)


def pluck(m: int) -> np.ndarray:
    n = int(1.1 * SR)
    t = np.arange(n) / SR
    filt = 9000 * np.exp(-t / 0.07) + 700
    side = [sweep(saw(hz(m) * 2 ** (c / 1200), n, rng.random()) + 0.5 * saw(hz(m) * 2 ** (-c / 1200), n, rng.random()) + 0.3 * saw(hz(m + 12), n, rng.random()), filt) for c in (-8, 8)]
    return np.vstack(side) * adsr(n, 0.0015, 0.3, 0.0, 0.05, 0.9)


def synth_bass(m: int) -> np.ndarray:
    n = int(1.3 * SR)
    t = np.arange(n) / SR
    top = sweep(saw(hz(m) * 1.003, n, 0.1) + saw(hz(m) * 0.997, n, 0.6), 3200 * np.exp(-t / 0.10) + 550 * 2 ** ((m - 40) / 24), 3)
    sub = np.sin(2 * np.pi * hz(m) * t)
    return both((0.8 * top + 0.75 * sub) * adsr(n, 0.003, 0.3, 0.75, 1.0, 0.2))


def bass_808(m: int) -> np.ndarray:
    n = int(1.8 * SR)
    t = np.arange(n) / SR
    pitch = hz(m) * (1 + 1.2 * np.exp(-t / 0.014))
    return both(np.sin(2 * np.pi * np.cumsum(pitch) / SR) * np.exp(-t / 0.75) * np.minimum(1, t / 0.001))


def kick(length: float, body: float) -> np.ndarray:
    """A dance-pop kick in three parts (docs/web/drum-attack-layering.txt: one sound owns the lows,
    another the click): a sine falling to 50 Hz, a knock at 180 Hz, a click of noise."""
    n = int(length * SR)
    t = np.arange(n) / SR
    pitch = 49 + 230 * np.exp(-t / 0.016) + 55 * np.exp(-t / 0.06)
    low = np.sin(2 * np.pi * np.cumsum(pitch) / SR) * np.exp(-t / body)
    knock = np.sin(2 * np.pi * 182 * t) * np.exp(-t / 0.02) * 0.25
    click = np.diff(rng.standard_normal(n + 1)) * np.exp(-t / 0.0022) * 0.16
    return both(np.tanh(1.7 * (low + knock)) + click)


def clap(take: int) -> np.ndarray:
    """Hands: four short bursts and a tail, each side its own noise, so it is wide."""
    n = int(0.55 * SR)
    t = np.arange(n) / SR
    out = np.zeros((2, n))
    for start in np.array([0, 0.0095, 0.0185, 0.0285]) + rng.uniform(-0.001, 0.001, 4):
        on = np.maximum(0, t - max(0, start))
        out += rng.standard_normal((2, n)) * np.where(t >= start, np.exp(-on / 0.0045), 0) * rng.uniform(0.75, 1)
    out += rng.standard_normal((2, n)) * np.where(t > 0.029, np.exp(-(t - 0.029) / 0.075), 0) * 0.5
    return fx([HighpassFilter(700), PeakFilter(1500 + 120 * take, 7, 1.1), HighShelfFilter(7000, 2), LowpassFilter(14000)], out)


# ---------- recorded drums ----------

def mics(parts: list[tuple[str, str, float]], length: float) -> np.ndarray:
    """One hit from several microphones: (source, path, gain), lined up as recorded."""
    xs = [load(fetch(s, p)) * g for s, p, g in parts]
    n = max(x.shape[1] for x in xs)
    return cut(sum(np.pad(x, ((0, 0), (0, n - x.shape[1]))) for x in xs), length)


def rusty(folder: str, file: str, close: list[tuple[str, float]], oh: float):
    return lambda v, r: [('rusty', f'{folder}/{m}/{file}_vl{v}_rr{r}.flac', g) for m, g in close] + [('rusty', f'{folder}/oh/{file}_vl{v}_rr{r}.flac', oh)]


def virt(folder: str, name: str, close: str | None, close_gain: float, room: float = 0.0, single: bool = False):
    """`single`: many velocities and one take each, so neighbours serve as takes."""
    def paths(v, r):
        end = f'vl{v + r - 1}' if single else f'vl{v}_rr{r}'
        m = [('oh', 1.0)] + ([(close, close_gain)] if close else []) + ([('room', room)] if room else [])
        return [('virt', f'{mic}/{folder}/{mic}_{name}_{end}.flac', g) for mic, g in m]
    return paths


R_KICK = rusty('kick_24/kick', 'k', [('kick', 1.0)], 0.35)
R_SNARE = rusty('snare_14/center', 'sn_center', [('top', 0.8), ('btm', 0.35)], 0.6)
R_RIM = rusty('snare_14/sidestick', 'sn_ss', [('top', 0.8)], 0.7)
R_BRUSH = rusty('snare_14/brush', 'sn_b', [('top', 0.8)], 0.8)
R_HAT = rusty('hihat_14/tc', 'ht_tc', [('cl', 0.8)], 0.5)
R_OPEN = rusty('hihat_14/open', 'ht_open', [('cl', 0.7)], 0.6)
R_CRASH = rusty('crash_17/cr', 'cr', [('cl', 0.4)], 1.0)
R_TOMS = [rusty(f'tom_{s}/center', f't{s}', [('cl', 0.9)], 0.5) for s in (14, 15, 18)]
V_KICK = virt('kick', 'kick_snoff', 'kickmic', 0.8, 0.25)
V_SNARE = virt('snare', 'snare_center', 'snaremic', 0.5, 0.25, single=True)
V_RIM = virt('snare', 'snare_crossstick', 'snaremic', 0.5, 0.2, single=True)
V_HAT = virt('hh', 'hh_closed', None, 0, 0.1)
V_PEDAL = virt('hh', 'hh_pedal', None, 0, 0.1)
V_OPEN = virt('hh', 'hh_open', None, 0, 0.1)
V_RIDE = virt('ride', 'ride_ride', None, 0, 0.15)
V_CRASH = virt('crash', 'crash_crash', None, 0, 0.2)
V_HTOM = virt('htom', 'htom_center', None, 0, 0.25, single=True)
V_LTOM = virt('ltom', 'ltom_center', None, 0, 0.25, single=True)


def parallel(blend_db: float):
    return Mix([Gain(0.0), Chain([Compressor(threshold_db=-32, ratio=8, attack_ms=1, release_ms=60), Gain(blend_db)])])


LOFI = [Distortion(drive_db=4), Mix([Gain(-3.0), Chain([Bitcrush(bit_depth=12), Gain(-6.0)])]), Resample(target_sample_rate=15000), LowpassFilter(6500), Compressor(threshold_db=-18, ratio=4, attack_ms=10, release_ms=100)]
POP = [Distortion(drive_db=2), Compressor(threshold_db=-14, ratio=2, attack_ms=20, release_ms=120)]
P_KICK = [HighpassFilter(38), LowShelfFilter(75, 3), PeakFilter(380, -5, 0.9), PeakFilter(3500, 5, 1.1), Compressor(threshold_db=-18, ratio=4, attack_ms=25, release_ms=80), parallel(-8)] + POP
P_SNARE = [HighpassFilter(110), PeakFilter(210, 2.5, 1.0), PeakFilter(600, -3, 1.2), PeakFilter(4500, 3, 0.9), HighShelfFilter(9000, 2), Compressor(threshold_db=-18, ratio=4, attack_ms=15, release_ms=90), parallel(-9)] + POP
P_TOM = [HighpassFilter(60), PeakFilter(400, -4, 1.0), PeakFilter(4000, 2, 1.0), parallel(-10)] + POP
JAZZ = [LowpassFilter(14000), Compressor(threshold_db=-20, ratio=1.6, attack_ms=15, release_ms=150)]
FOLK = [LowpassFilter(12000), Compressor(threshold_db=-20, ratio=2, attack_ms=20, release_ms=150)]

# hit: (paths, velocities soft to loud, takes a layer, chain, seconds)
KITS = {
    'pop': {
        'akick': (R_KICK, (5, 9, 13), 2, P_KICK, 0.5),
        'kickRound': (R_KICK, (4, 7, 10), 2, [HighpassFilter(35), LowShelfFilter(70, 4), PeakFilter(350, -4, 1.0), LowpassFilter(5000), Compressor(threshold_db=-20, ratio=2, attack_ms=30)], 0.5),
        'kickSoft': (R_KICK, (2, 4, 6), 2, [HighpassFilter(40), LowpassFilter(3500), Compressor(threshold_db=-20, ratio=3, attack_ms=25)], 0.5),
        'asnare': (R_SNARE, (2, 5, 9), 3, P_SNARE, 0.6),
        'rim': (R_RIM, (1, 2, 4), 2, [HighpassFilter(250), PeakFilter(1800, 2, 1.2)] + POP, 0.35),
        'brush': (R_BRUSH, (2, 4, 7), 3, [HighpassFilter(180), HighShelfFilter(6000, 2)], 0.5),
        'ahat': (R_HAT, (2, 4, 7), 4, [HighpassFilter(500), HighShelfFilter(8000, 2)], 0.22),
        'ahatOpen': (R_OPEN, (2, 5), 2, [HighpassFilter(500), HighShelfFilter(8000, 2)], 0.9),
        'ride': (V_RIDE, (1, 2, 3), 3, [HighpassFilter(300)], 2.0),
        'acrash': (R_CRASH, (2, 5), 2, [HighpassFilter(300), HighShelfFilter(8000, 2)], 2.6),
        'tomHi': (R_TOMS[0], (2, 5), 2, P_TOM, 0.8), 'tomMid': (R_TOMS[1], (2, 6), 2, P_TOM, 0.9), 'tomLow': (R_TOMS[2], (2, 7), 2, P_TOM, 1.0),
    },
    'jazz': {
        'akick': (V_KICK, (1, 2, 4), 3, [HighpassFilter(45)] + JAZZ, 0.6),
        'kickSoft': (V_KICK, (1, 2), 3, [HighpassFilter(45), LowpassFilter(3500)] + JAZZ, 0.6),
        'asnare': (V_SNARE, (5, 15, 28), 4, [HighpassFilter(110)] + JAZZ, 0.6),
        'rim': (V_RIM, (3, 8, 13), 3, [HighpassFilter(200)] + JAZZ, 0.4),
        'brush': (R_BRUSH, (2, 4, 7), 4, [HighpassFilter(150)] + JAZZ, 0.55),
        'ahat': (V_HAT, (1, 2, 4), 4, [HighpassFilter(300)] + JAZZ, 0.25),
        'hatPedal': (V_PEDAL, (1, 2, 3), 4, [HighpassFilter(300)] + JAZZ, 0.3),
        'ride': (V_RIDE, (1, 2, 3), 4, [HighpassFilter(200)] + JAZZ, 2.6),
        'acrash': (V_CRASH, (1, 3), 2, [HighpassFilter(250)] + JAZZ, 2.6),
        'tomHi': (V_HTOM, (3, 10), 2, [HighpassFilter(70)] + JAZZ, 0.9), 'tomMid': (V_HTOM, (3, 10), 2, [HighpassFilter(60)] + JAZZ, 1.0), 'tomLow': (V_LTOM, (3, 10), 2, [HighpassFilter(45)] + JAZZ, 1.1),
    },
    'folk': {
        'akick': (V_KICK, (1, 2, 4), 3, [HighpassFilter(45), LowShelfFilter(110, 2)] + FOLK, 0.6),
        'kickSoft': (V_KICK, (1, 2), 3, [HighpassFilter(45), LowShelfFilter(110, 2), LowpassFilter(3000)] + FOLK, 0.6),
        'asnare': (V_SNARE, (5, 14, 24), 4, [HighpassFilter(100), PeakFilter(220, 2, 1.0), PeakFilter(3500, -2, 1.0)] + FOLK, 0.6),
        'rim': (V_RIM, (3, 7, 11), 3, [HighpassFilter(200)] + FOLK, 0.4),
        'brush': (R_BRUSH, (2, 4, 6), 4, [HighpassFilter(150), PeakFilter(3500, 1.5, 1.0)] + FOLK, 0.55),
        'ahat': (V_HAT, (1, 2, 3), 4, [HighpassFilter(300)] + FOLK, 0.25),
        'hatPedal': (V_PEDAL, (1, 2, 3), 4, [HighpassFilter(300)] + FOLK, 0.3),
        'acrash': (V_CRASH, (1, 2), 2, [HighpassFilter(250)] + FOLK, 1.6),
        'tomHi': (V_HTOM, (3, 9), 2, [HighpassFilter(70)] + FOLK, 0.9), 'tomMid': (V_HTOM, (3, 9), 2, [HighpassFilter(60)] + FOLK, 1.0), 'tomLow': (V_LTOM, (3, 9), 2, [HighpassFilter(45)] + FOLK, 1.1),
    },
    'chill': {
        'lkick': (R_KICK, (4, 8), 2, [HighpassFilter(42), LowShelfFilter(85, 3), PeakFilter(380, -4, 1.0)] + LOFI, 0.45),
        'kickSoft': (R_KICK, (2, 5), 2, [HighpassFilter(42), Distortion(drive_db=2.5), LowpassFilter(3500)], 0.5),
        'lsnare': (R_SNARE, (2, 5, 8), 3, [HighpassFilter(140), PeakFilter(210, 2, 1.0)] + LOFI, 0.5),
        'lhat': (R_HAT, (2, 4, 6), 4, [HighpassFilter(1200)] + LOFI, 0.18),
        'rim': (R_RIM, (1, 3), 2, [HighpassFilter(250), Distortion(drive_db=2.5), LowpassFilter(8000)], 0.35),
        'brush': (R_BRUSH, (2, 5), 3, [HighpassFilter(150), Distortion(drive_db=2.5), LowpassFilter(8000)], 0.5),
        'acrash': (R_CRASH, (2, 4), 1, [HighpassFilter(300)] + LOFI, 1.5),
        'tomHi': (R_TOMS[0], (2, 5), 2, [HighpassFilter(80)] + LOFI, 0.7), 'tomMid': (R_TOMS[1], (2, 5), 2, [HighpassFilter(70)] + LOFI, 0.8), 'tomLow': (R_TOMS[2], (2, 6), 2, [HighpassFilter(55)] + LOFI, 0.9),
    },
}
TUNED = {('jazz', 'tomMid'): -3, ('folk', 'tomMid'): -3}


def render_kit(bank: Bank, lab: str) -> None:
    kit = KITS[lab]
    want = {(s, p) for paths, vels, takes, *_ in kit.values() for v in vels for r in range(1, takes + 1) for s, p, _ in paths(v, r)}
    with ThreadPoolExecutor(8) as pool:
        list(pool.map(lambda a: fetch(*a), want))
    for piece, (paths, vels, takes, chain, length) in kit.items():
        def hit(v: int, r: int) -> np.ndarray:
            x = mics(paths(v, r), length)
            # Full scale before the chain, so its compressors act the same on every layer.
            x = x / np.abs(x).max() * 0.7
            return fx(chain, repitch(x, TUNED.get((lab, piece), 0)))
        bank.drum(f'{lab}.{piece}', [[hit(v, r) for r in range(1, takes + 1)] for v in vels])


def render_dance(bank: Bank) -> None:
    for name, x in {
        'kick': fx([PeakFilter(3500, 3, 1.0), Compressor(threshold_db=-12, ratio=3, attack_ms=15, release_ms=60)], kick(0.42, 0.13)),
        'kickLong': fx([PeakFilter(3000, 3, 1.0), Compressor(threshold_db=-12, ratio=3, attack_ms=15, release_ms=90)], kick(0.75, 0.24)),
    }.items():
        bank.drum(name, [[cut(x, 1.0, 0.0)]], stereo=False)
    # The snare: a recorded hit's crack over a tuned body, the clap on top for width.
    snares, claps = [], []
    for r in (1, 2, 3):
        real = mics(R_SNARE(8, r), 0.35)
        t = np.arange(real.shape[1]) / SR
        body = both(np.sin(2 * np.pi * (185 * t + 1.6 * (1 - np.exp(-t / 0.01)))) * np.exp(-t / 0.055))
        air = clap(r)[:, :real.shape[1]]
        x = 0.8 * real / np.abs(real).max() + 0.4 * body + 0.22 * air / np.abs(air).max()
        snares.append(fx([HighpassFilter(140), PeakFilter(480, -2, 1.0), PeakFilter(5000, 3, 0.9), Distortion(drive_db=4), Compressor(threshold_db=-14, ratio=3, attack_ms=10)], x))
        claps.append(fx([Distortion(drive_db=3), Compressor(threshold_db=-14, ratio=3, attack_ms=8, release_ms=80)], clap(r)))
    bank.drum('snare', [snares])
    bank.drum('clap', [claps])
    with ThreadPoolExecutor(8) as pool:
        list(pool.map(lambda a: fetch(*a), {(s, p) for v in (3, 5, 8) for r in (1, 2, 3, 4) for s, p, _ in R_HAT(v, r)}))
    bright = [HighpassFilter(3000), PeakFilter(7000, 2, 0.8), HighShelfFilter(10000, 3), Compressor(threshold_db=-16, ratio=3, attack_ms=2)]
    bank.drum('hat', [[fx(bright, mics(R_HAT(v, r), 0.13)) for r in (1, 2, 3, 4)] for v in (3, 5, 8)])
    bank.drum('hatOpen', [[fx(bright, mics(R_OPEN(5, r), 0.42)) for r in (1, 2, 3)]])
    bank.drum('crash', [[fx([HighpassFilter(450), HighShelfFilter(9000, 3), Reverb(room_size=0.6, wet_level=0.15, dry_level=0.9)], mics(R_CRASH(5, r), 3.0)) for r in (1, 2)]])
    out = Chain([HighpassFilter(140), Compressor(threshold_db=-16, ratio=2, attack_ms=15)])
    bank.instrument('supersaw', {m: [[fx([out, HighShelfFilter(9000, 1.5), LowpassFilter(15000)], supersaw(m) * 0.12)]] for m in range(48, 86, 3)}, kbps=128)
    bank.instrument('pluck', {m: [[fx([HighpassFilter(180), Distortion(drive_db=3)], pluck(m) * 0.25)]] for m in range(48, 86, 3)})
    bank.instrument('synthbass', {m: [[fx([HighpassFilter(28), Distortion(drive_db=8), PeakFilter(900, 2, 1.0), LowpassFilter(6000), Compressor(threshold_db=-16, ratio=3)], synth_bass(m) * 0.35)]] for m in range(28, 56, 3)}, stereo=False, kbps=96)
    bank.instrument('bass808', {m: [[fx([Distortion(drive_db=12), PeakFilter(700, 3, 0.8), LowpassFilter(4500), Compressor(threshold_db=-14, ratio=3)], bass_808(m) * 0.6)]] for m in range(28, 50, 3)}, stereo=False, kbps=96)


# ---------- recorded instruments ----------

NAMES = {'C': 0, 'C#': 1, 'D': 2, 'D#': 3, 'E': 4, 'F': 5, 'F#': 6, 'G': 7, 'G#': 8, 'A': 9, 'A#': 10, 'B': 11}
VSCO = json.loads('{}')


def vsco_list(folder: str) -> dict[tuple[int, int], str]:
    """(midi, layer) -> path in a VSCO folder. Its names count middle C as C3, an octave under ours."""
    global VSCO
    f = CRATE / 'vsco-tree.json'
    if not VSCO:
        if not f.exists():
            f.parent.mkdir(parents=True, exist_ok=True)
            urllib.request.urlretrieve('https://api.github.com/repos/sgossner/VSCO-2-CE/git/trees/master?recursive=1', f)
        VSCO = json.loads(f.read_text())
    out = {}
    for t in VSCO['tree']:
        head, _, file = t['path'].rpartition('/')
        if head != folder or not file.endswith('.wav'):
            continue
        parts = file[:-4].split('_')
        note = next(p for p in parts if p[:-1] in NAMES and p[-1].isdigit())
        layer = next((int(p[1:]) for p in parts if p[0] == 'v' and p[1:].isdigit()), 1)
        out.setdefault((NAMES[note[:-1]] + 12 * (int(note[-1]) + 2), layer), t['path'])
    return out


def held(folder: str, midi: int, layer: int, seconds: float) -> tuple[int, np.ndarray]:
    """The nearest recorded note of a VSCO instrument, tuned to `midi`; also how far it was moved."""
    files = vsco_list(folder)
    src = min((m for m, v in files if v == layer), key=lambda m: abs(m - midi))
    x = cut(load(fetch('vsco', files[(src, layer)])), seconds + 1.5, 0.01)
    return abs(src - midi), repitch(x, midi - src - cents_off(x, src) / 100)[:, :int(seconds * SR)]


def fade(x: np.ndarray, seconds: float) -> np.ndarray:
    n = min(x.shape[1], int(seconds * SR))
    x = x.copy()
    x[:, -n:] *= np.cos(np.linspace(0, np.pi / 2, n)) ** 2
    return x


def pan(x: np.ndarray, p: float) -> np.ndarray:
    return np.vstack([x[0] * np.cos((p + 1) * np.pi / 4), x[1] * np.sin((p + 1) * np.pi / 4)]) * 1.414


def strings(m: int) -> np.ndarray:
    """A string section as seated: violins left, violas in the middle, cellos right, each within reach."""
    parts = [('Strings/Violin Section/susVib', 55, 100, -0.45), ('Strings/Viola Section/susvib', 48, 79, 0.1), ('Strings/Cello Section/susvib', 36, 69, 0.5)]
    layers = {'Strings/Violin Section/susVib': 2, 'Strings/Viola Section/susvib': 1, 'Strings/Cello Section/susvib': 1}
    xs = []
    for folder, low, high, where in parts:
        if low <= m <= high:
            moved, x = held(folder, m, layers[folder], 3.6)
            if moved <= 4:
                xs.append(pan(x / (np.sqrt(np.mean(x ** 2)) + 1e-9), where))
    n = min(x.shape[1] for x in xs)
    return fade(sum(x[:, :n] for x in xs) * 0.1, 0.6)


def render_strings(bank: Bank) -> None:
    chain = [HighpassFilter(170), PeakFilter(400, -1.5, 1.0), HighShelfFilter(6000, 3), Compressor(threshold_db=-20, ratio=2, attack_ms=20, release_ms=200)]
    bank.instrument('strings', {m: [[fx(chain, strings(m))]] for m in range(48, 86, 3)})


def brass(m: int) -> np.ndarray:
    """A small horn section: two trumpets left and right (one a copy a little late and flat, as a
    second player is), a trombone in the middle under them."""
    parts = []
    if m >= 54:
        x = held('Brass/Trumpet/sus', m, 3, 1.5)[1]
        x = x / (np.sqrt(np.mean(x ** 2)) + 1e-9)
        second = np.pad(repitch(x, -0.09), ((0, 0), (int(0.011 * SR), 0)))
        parts += [pan(x, -0.5), pan(second, 0.5)]
    if m <= 69:
        x = held('Brass/Tenor Trombone/sus', m, 2, 1.5)[1]
        parts.append(1.1 * x / (np.sqrt(np.mean(x ** 2)) + 1e-9))
    n = min(x.shape[1] for x in parts)
    return fade(sum(x[:, :n] for x in parts) * 0.1, 0.25)


def render_brass(bank: Bank) -> None:
    chain = [HighpassFilter(150), PeakFilter(450, -2, 1.0), PeakFilter(2800, 2, 0.8), HighShelfFilter(7000, 3), Distortion(drive_db=3), Compressor(threshold_db=-18, ratio=4, attack_ms=8, release_ms=100)]
    bank.instrument('brass', {m: [[fx(chain, brass(m))]] for m in range(48, 80, 3)}, kbps=112)


def render_flute(bank: Bank) -> None:
    chain = [HighpassFilter(220), HighShelfFilter(7000, -1), Compressor(threshold_db=-20, ratio=2, attack_ms=20)]
    bank.instrument('flute', {m: [[fx(chain, fade(held('Woodwinds/Flute/susvib', m, 1, 3.0)[1], 0.3))]] for m in range(60, 94, 3)}, kbps=96)


def render_piano(bank: Bank) -> None:
    """Salamander, three of its 16 layers ("great for background piano parts",
    docs/web/snd-kvr-piano-shootout.txt); the low mids thinned so it sits in a band."""
    names = {0: 'C', 3: 'D#', 6: 'F#', 9: 'A'}
    notes = [m for m in range(36, 91, 3)]
    file = lambda m, v: f'{names[m % 12]}{m // 12 - 1}v{v}.flac'
    with ThreadPoolExecutor(8) as pool:
        list(pool.map(lambda a: fetch('salam', file(*a)), [(m, v) for m in notes for v in (5, 9, 13)]))
    chain = [HighpassFilter(70), PeakFilter(280, -2, 0.9), PeakFilter(3000, -1, 1.2), HighShelfFilter(9000, 1), Compressor(threshold_db=-18, ratio=2, attack_ms=20, release_ms=150)]
    bank.instrument('piano', {m: [[fx(chain, cut(load(fetch('salam', file(m, v))), 3.4))] for v in (5, 9, 13)] for m in notes}, kbps=96)


def render_bass(bank: Bank) -> None:
    """Smolken's double bass, medium and loud, two takes: the string and the finger under the note."""
    tree = json.loads(urllib.request.urlopen('https://api.github.com/repos/sfzinstruments/dsmolken.double-bass/git/trees/master?recursive=1').read())['tree']
    flat = {'c': 0, 'db': 1, 'd': 2, 'eb': 3, 'e': 4, 'f': 5, 'gb': 6, 'g': 7, 'ab': 8, 'a': 9, 'bb': 10, 'b': 11}
    files: dict[int, dict[str, list[str]]] = {}
    for t in tree:
        p = t['path'].split('/')
        bits = p[-1][:-4].split('_')
        if len(p) == 2 and p[0] == 'pizz' and len(bits) == 3 and bits[1][:-1] in flat and bits[2][0] in 'pmf' and len(bits[2]) == 2:
            files.setdefault(flat[bits[1][:-1]] + 12 * (int(bits[1][-1]) + 1), {}).setdefault(bits[2][0], []).append(p[-1])
    have = [m for m in files if files[m].get('m') and files[m].get('f')]
    chain = [HighpassFilter(35), PeakFilter(90, 1.5, 1.0), PeakFilter(300, -2, 1.0), PeakFilter(1100, 2.5, 1.0), Distortion(drive_db=3), Compressor(threshold_db=-18, ratio=3, attack_ms=20, release_ms=120)]
    notes = {}
    for m in range(28, 58, 3):
        src = min(have, key=lambda k: abs(k - m))
        def take(file: str) -> np.ndarray:
            x = cut(load(fetch('bass', file)), 2.4)
            x = x / np.abs(x).max() * 0.6
            return fx(chain, fade(repitch(x, m - src - partial_off(x, src) / 100), 0.3))
        notes[m] = [[take(f) for f in sorted(files[src][layer])[:2]] for layer in 'mf']
    bank.instrument('upright', notes, stereo=False, kbps=96)


GROUPS = {
    'dance': render_dance, 'pop': lambda b: render_kit(b, 'pop'), 'strings': render_strings, 'brass': render_brass, 'piano': render_piano,
    'folk': lambda b: render_kit(b, 'folk'), 'flute': render_flute, 'bass': render_bass,
    'jazz': lambda b: render_kit(b, 'jazz'), 'chill': lambda b: render_kit(b, 'chill'),
}


def main() -> None:
    bank = Bank()
    for group in sys.argv[1:] or GROUPS:
        GROUPS[group](bank)
        bank.save()
    size = sum(f.stat().st_size for f in OUT.rglob('*.m4a'))
    print(f'{size / 1e6:.1f} MB in {OUT.relative_to(ROOT)}')
    subprocess.run(['node', str(ROOT / 'scripts/sound-files.mjs')], check=True)


if __name__ == '__main__':
    main()
