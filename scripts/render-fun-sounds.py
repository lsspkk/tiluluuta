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
  sample-crate/.venv/bin/python scripts/render-fun-sounds.py --acoustic   # only the M14 bands' sounds
  sample-crate/.venv/bin/python scripts/render-fun-sounds.py --xmas        # only the Christmas bells, pad, jingle, tambourine
  sample-crate/.venv/bin/python scripts/render-fun-sounds.py --xmas glockhall  # only the named Christmas sounds
  sample-crate/.venv/bin/python scripts/render-fun-sounds.py --classic    # only Task 100's tuba, accordion, nylon and drive guitars
  sample-crate/.venv/bin/python scripts/render-fun-sounds.py --hats       # only the dance hats
  sample-crate/.venv/bin/python scripts/render-fun-sounds.py --kits       # only the four labs' drum kits (Task 109)
  sample-crate/.venv/bin/python scripts/render-fun-sounds.py --kits pop   # only the named labs' kits
  sample-crate/.venv/bin/python scripts/render-fun-sounds.py --kits pop.kickRound   # only that piece
  sample-crate/.venv/bin/python scripts/render-fun-sounds.py --real       # recorded instruments (Task 120)
  sample-crate/.venv/bin/python scripts/render-fun-sounds.py --discobass  # only Disko's bass with a little synth
  sample-crate/.venv/bin/python scripts/render-fun-sounds.py --pads       # only the junopad and voxpad
  sample-crate/.venv/bin/python scripts/render-fun-sounds.py --rock       # only Rock's amped guitars (needs fsbs-direct)
  sample-crate/.venv/bin/python scripts/render-fun-sounds.py --real steelgtr   # only the named ones
Needs ffmpeg (AAC encoding). Writes <instrument>/<midi>.m4a, drums/<name>.m4a and manifest.json.
--real (Task 120) reads recorded multisamples from sample-crate/real/ (git-ignored; download them
as docs/audio/sound-library.md says): the Meta Open Sound steel-string guitar (CC0, its medium
layer: the patterns' velocities set the loudness), the FreePats Hohner button accordion (CC0) and
the VSCO 2 Community Edition clarinet (CC0, Versilian Studios: Woodwinds/Clarinet/susLong, the v2
layer, from github.com/sgossner/VSCO-2-CE into sample-crate/real/vsco-clarinet/).
"""
import json
import subprocess
import urllib.request
from pathlib import Path

import numpy as np
import tinysoundfont
from pedalboard import (
    Bitcrush, Chain, Chorus, Compressor, Delay, Distortion, Gain, HighpassFilter, HighShelfFilter, Limiter,
    LowpassFilter, LowShelfFilter, Mix, PeakFilter, Pedalboard, Resample, Reverb,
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


def render_sf(program: int, note: int, hold: float, tail: float, vel: int = 100, bank: int = 0, drums: bool = False) -> np.ndarray:
    synth.program_select(0, sfid, bank, program, drums)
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

# The acoustic bands of M14 (Tasks 60, 67, 68, 69): pop ballad, swing, folk, chillhop. All from
# GeneralUser GS. Mandolin is its bank 16 preset 25; the flute is the GM flute darkened toward a
# wooden flute (a first take: Task 67 lists the open questions).
SOFT_TAPE = [LowpassFilter(4200), Distortion(drive_db=3), LowShelfFilter(200, 2)]
INSTRUMENTS_ACOUSTIC = {
    'piano': (range(36, 88, 3), lambda m: render_sf(0, m, 1.6, 0.6, 90),
              [HighpassFilter(60), GLUE, ROOM], -3.0, True, 96),
    'upright': (range(28, 56, 3), lambda m: render_sf(32, m, 1.2, 0.3),
                [HighpassFilter(35), LowShelfFilter(120, 2), PeakFilter(700, 2, 1.0),
                 Compressor(threshold_db=-20, ratio=3, attack_ms=10, release_ms=100)], -3.0, False, 80),
    'steelgtr': (range(40, 79, 3), lambda m: render_sf(25, m, 0.9, 0.5),
                 [HighpassFilter(90), HighShelfFilter(4000, 2), GLUE, ROOM], -3.0, True, 96),
    'mandolin': (range(55, 86, 3), lambda m: render_sf(25, m, 0.25, 0.15, 100, bank=16),
                 [HighpassFilter(300), HighShelfFilter(5000, 2), GLUE, ROOM], -3.0, True, 80),
    'flute': (range(60, 94, 3), lambda m: render_sf(73, m, 1.0, 0.4, 90),
              [HighpassFilter(250), LowpassFilter(5000), PeakFilter(1200, 2, 1.0), HALL], -3.0, True, 80),
    'epwarm': (range(48, 86, 3), lambda m: render_sf(4, m, 1.4, 0.6, 85),
               [HighpassFilter(90)] + SOFT_TAPE + [Chorus(rate_hz=0.6, depth=0.25, mix=0.4), GLUE, ROOM], -3.0, True, 96),
}

# IndieTrip's Christmas styles (2026-12-13): bells for sparkle, a warm pad for the soft synth
# (docs/research/christmas-indie.md). GeneralUser GS programs: celesta 8, glockenspiel 9, Pad 2 warm 89.
INSTRUMENTS_XMAS = {
    'celesta': (range(60, 97, 3), lambda m: render_sf(8, m, 0.8, 1.2, 90),
                [HighpassFilter(250), HALL], -4.0, True, 80),
    'glock': (range(67, 100, 3), lambda m: render_sf(9, m, 0.5, 1.2, 85),
              [HighpassFilter(400), LowpassFilter(9000), HALL], -5.0, True, 80),
    # A general instrument: the glockenspiel in a big wet hall with a long tail, for bell chords that
    # ring on (first used in Maa on niin kaunis's intro and ending; the user 2026-12-13).
    'glockhall': (range(67, 100, 3), lambda m: render_sf(9, m, 0.5, 3.0, 80),
                  [HighpassFilter(400), LowpassFilter(8000),
                   Reverb(room_size=0.88, damping=0.45, wet_level=0.5, dry_level=0.65, width=1.0)], -5.0, True, 80),
    'warmpad': (range(40, 85, 3), lambda m: render_sf(89, m, 2.4, 1.0, 85),
                [HighpassFilter(80), LowpassFilter(6000), Chorus(rate_hz=0.4, depth=0.3, mix=0.4), ROOM], -4.0, True, 96),
}
# The styles rewritten from MMA and the Nordic cards (Task 100, docs/theory-book/genres.yaml): the
# instruments a march, polka, Nordic dance, Dixieland, bossa and rock can't sound right without.
# GeneralUser GS programs: tuba 58, accordion 21, clarinet 71, nylon guitar 24, overdriven guitar 29.
# Effects as the mixing research says (docs/research/mixing.md): no reverb on the bass instruments,
# a room on the melodic ones.
INSTRUMENTS_CLASSIC = {
    'tuba': (range(28, 56, 3), lambda m: render_sf(58, m, 0.9, 0.3, 100),
             [HighpassFilter(30), LowShelfFilter(120, 2), Compressor(threshold_db=-18, ratio=3, attack_ms=10, release_ms=100)],
             -3.0, False, 80),
    'accordion': (range(48, 84, 3), lambda m: render_sf(21, m, 1.0, 0.3, 95),
                  [HighpassFilter(150), GLUE, ROOM], -3.0, True, 80),
    # The clarinet is a recording since 2026-12-20 (VSCO 2 CE, --real clarinet); GS 71 no longer.
    'nylon': (range(40, 79, 3), lambda m: render_sf(24, m, 1.0, 0.6, 95),
              [HighpassFilter(90), GLUE, ROOM], -3.0, True, 96),
    'drivegtr': (range(40, 72, 3), lambda m: render_sf(29, m, 0.6, 0.25, 100),
                 [HighpassFilter(100), LowpassFilter(6000), GLUE, ROOM], -3.0, True, 80),
}

# Sleigh bells (GS jingle bell, kit note 83) and tambourine (54).
KIT_XMAS = {
    'jingle': (0, 83, [HighpassFilter(1500), ROOM], -7.0, True),
    'tamb': (0, 54, [HighpassFilter(800), ROOM], -7.0, True),
}

def ambience(wet: float, highpass: float):
    """The near plane of one shared room (Task 100, docs/research/mixing.md): the dry hit plus a short
    room fed from above `highpass` only, so a kick's low end stays dry and clear (SOS: one reverb,
    the near plane mostly early reflections, high cut 10 kHz; Yamaha, reverb.com: no low-end wash)."""
    return Mix([Gain(0.0), Chain([HighpassFilter(highpass), Reverb(room_size=0.3, damping=0.6, wet_level=wet, dry_level=0.0, width=1.0), LowpassFilter(10000)])])


# Kit hits rendered from the GM kits: (bank 128 kit preset, MIDI note, effects, peak dB, stereo).
# The kick and hats were dry while every other instrument had a room; since Task 100 they sit in
# the same short room, lightly (the mixing research: a shared space glues the band).
KIT_ACOUSTIC = {
    'akick': (0, 36, [HighpassFilter(35), LowShelfFilter(80, 2), Compressor(threshold_db=-14, ratio=3), ambience(0.12, 400)], -2.0, True),
    'asnare': (0, 38, [HighpassFilter(120), ROOM], -4.0, True),
    'ahat': (0, 42, [HighpassFilter(3000), ambience(0.16, 2000)], -7.0, True),
    'ahatOpen': (0, 46, [HighpassFilter(2500), ambience(0.16, 2000)], -7.0, True),
    'hatPedal': (0, 44, [HighpassFilter(2500), ambience(0.16, 2000)], -8.0, True),
    'ride': (32, 51, [HighpassFilter(400), ROOM], -6.0, True),
    'rim': (0, 37, [HighpassFilter(300), ROOM], -6.0, False),
    'brush': (40, 38, [HighpassFilter(200), ROOM], -5.0, True),
    'kickSoft': (32, 36, [HighpassFilter(35), LowpassFilter(3000), ambience(0.12, 400)], -3.0, True),
    'acrash': (0, 49, [HighpassFilter(400), HALL], -5.0, True),
    # Lo-fi (chillhop): dark, a little saturated, as if from a tape.
    'lkick': (8, 36, [HighpassFilter(40)] + SOFT_TAPE + [Compressor(threshold_db=-16, ratio=4)], -2.0, False),
    'lsnare': (8, 38, [HighpassFilter(180)] + SOFT_TAPE + [ROOM], -4.0, True),
    'lhat': (8, 42, [HighpassFilter(2500), LowpassFilter(7000), Distortion(drive_db=2)], -8.0, False),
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
    'shaker': ('808_Shaker.m4a', [HighpassFilter(3000), HighShelfFilter(9000, 2)], -9.0),
    'crash': ('808_Cymbal.m4a', [HighpassFilter(500), HALL], -4.0),
}


# The dance hats from GeneralUser GS's TR-808 kit (program 25): Hydrogen's 808 hats had 97 % of
# their energy above 10 kHz, which phone and laptop speakers hardly play (2026-12-12: not heard
# even alone). These sit at 6-14 kHz. (kit, note, chain, peak dB)
HATS = {
    'hat': (25, 42, [HighpassFilter(2500)], -6.0),
    'hatOpen': (25, 46, [HighpassFilter(2500)], -6.0),
}


def render_hats(manifest: dict) -> int:
    total = 0
    for name, (kit, note, chain, peak) in HATS.items():
        raw = render_sf(kit, note, 0.8 if name == 'hatOpen' else 0.2, 0.8, 110, bank=128, drums=True)
        x = normalize(trim(fx(chain + [Limiter(threshold_db=-1)], raw)), peak)
        total += write(x, OUT / 'drums' / f'{name}.m4a', False, 96)
        manifest['drums'][name] = f'drums/{name}.m4a'
        print(f'kit {name}')
    return total


def decode(path: Path) -> np.ndarray:
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(path), '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32).reshape(-1, 2).T.copy()


# ---------- pads that are not the warm pad (2026-12-21) ----------
# The user, after Pop's after-as-it-was: "it uses the same pad sound that all our styles use. need an
# alternative for that sound for the pad chords". Two, from the synth-pop and modern pop pages:
# - junopad: the Roland Juno-60's pad, "an archetypal '80s synth" behind Blinding Lights's synths
#   (docs/web/fun-musicradar-blinding-lights.txt): our own synth, a saw and a slowly
#   pulse-width-modulated square through a low-pass, a soft attack, and the Juno's stereo chorus;
# - voxpad: a vocal "ooh" pad (Blinding Lights's later choruses: "vocal pads filling up space in the
#   background", fun-notetracks-blinding-lights.txt), GeneralUser GS Voice Oohs (program 53), a
#   chorus and a hall.
def juno_pad(note: int, hold: float = 2.4, tail: float = 1.0) -> np.ndarray:
    n = int((hold + tail) * SR)
    f = 440 * 2 ** ((note - 69) / 12)
    t = np.arange(n) / SR
    width = 0.5 + 0.3 * np.sin(2 * np.pi * 0.45 * t)  # PWM, as the Juno's LFO
    phase = (f * t) % 1.0
    pulse = np.where(phase < width, 1.0, -1.0)
    x = 0.55 * saw(f, n) + 0.45 * pulse
    return stereo(x * env(n, 0.35, 0.6, 0.85, hold, tail))


INSTRUMENTS_PADS = {
    'junopad': (range(40, 85, 3), juno_pad,
                [HighpassFilter(120), LowpassFilter(2600), LowpassFilter(5200), PeakFilter(900, 1.5, 0.8),
                 Chorus(rate_hz=0.5, depth=0.35, centre_delay_ms=7, feedback=0.0, mix=0.55), ROOM], -5.0, True, 96),
    'voxpad': (range(48, 85, 3), lambda m: render_sf(53, m, 2.4, 1.0, 85),
               [HighpassFilter(180), LowpassFilter(7000), Chorus(rate_hz=0.3, depth=0.2, mix=0.3), HALL], -5.0, True, 96),
}


def render_acoustic(manifest: dict, instruments: dict | None = None, kit: dict | None = None) -> int:
    """The M14 bands' instruments and kit hits (or the given ones), added to the manifest (`--acoustic`, `--xmas`)."""
    total = 0
    instruments = INSTRUMENTS_ACOUSTIC if instruments is None else instruments
    kit = KIT_ACOUSTIC if kit is None else kit
    for name, (notes, make, chain, peak, st, kbps) in instruments.items():
        for old in (OUT / name).glob('*.m4a'):
            old.unlink()
        files = []
        for m in notes:
            x = normalize(trim(fx(chain + [Limiter(threshold_db=-1)], stereo(make(m)))), peak)
            total += write(x, OUT / name / f'{m}.m4a', st, kbps)
            files.append(m)
        manifest['instruments'][name] = files
        print(f'{name}: {len(files)} notes')
    for name, (bank_kit, note, chain, peak, st) in kit.items():
        raw = render_sf(bank_kit, note, 0.8, 1.2, 110, bank=128, drums=True)
        x = normalize(trim(fx(chain + [Limiter(threshold_db=-1)], raw)), peak)
        total += write(x, OUT / 'drums' / f'{name}.m4a', st, 96)
        manifest['drums'][name] = f'drums/{name}.m4a'
        print(f'kit {name}')
    return total



# ---------- the labs' drum kits (Task 109, docs/theory-book/drum-sound.yaml) ----------
# One kit per lab family (lib/styles/families.ts): pop = HitStudio, jazz = VintageWorld (swing,
# bossa), folk = EtnoJourney, chill = IndieTrip. Each is a GeneralUser GS kit (bank 128) rendered
# hit by hit, then a hit chain and the lab's own bus chain (a drum bus can't run across separate
# one-shots, so every hit goes through the same bus settings). DanceLaboratory keeps its 808 kit.
# GM notes: 36 kick, 38 snare, 37 side stick, 42/44/46 hats, 49 crash, 51 ride, 43/47/50 toms.

def parallel(threshold: float, ratio: float, blend_db: float):
    """Parallel ("New York") compression: the dry hit plus a crushed copy under it (LANDR, Sonarworks)."""
    return Mix([Gain(0.0), Chain([Compressor(threshold_db=threshold, ratio=ratio, attack_ms=1, release_ms=60), Gain(blend_db)])])


def room(size: float, wet: float, width: float = 1.0, highpass: float = 300, highcut: float = 9000):
    """A room fed from above `highpass` (the kick's lows stay dry), its top cut (Mix Online: room mics dark)."""
    return Mix([Gain(0.0), Chain([HighpassFilter(highpass), Reverb(room_size=size, damping=0.6, wet_level=wet, dry_level=0.0, width=width), LowpassFilter(highcut)])])


def damped(seconds: float):
    """A cymbal with tape under it (Produce Like A Pro): the decay shortened to about `seconds`."""
    def apply(x: np.ndarray) -> np.ndarray:
        t = np.arange(x.shape[1]) / SR
        return x * np.exp(-t / seconds)
    return apply


# Pop: tight and punchy. Kick: high-pass 40 Hz, the box (400 Hz) down, the click (3.5 kHz) up
# (Splice); 4:1, 25 ms attack (Bonedo via the search, Sonarworks: 3-6 dB in your face); parallel
# crush under it (LANDR). Bus: a little saturation (LANDR) and 2:1 glue; a short bright room.
POP_BUS = [Distortion(drive_db=2), Compressor(threshold_db=-14, ratio=2, attack_ms=20, release_ms=120)]
# Jazz: the room is the sound (eMastered: "replicate the feel of being in the room"), compression
# gentle (eMastered: "go easy"); vintage: a slight tape colour, the top rolled off, a narrow image.
JAZZ_BUS = [Distortion(drive_db=1.5), LowpassFilter(9500), Compressor(threshold_db=-20, ratio=1.6, attack_ms=15, release_ms=150)]
# Folk: natural, more room than close sound (Sounds Heavy), warm and controlled with a short
# room, cymbals damped (Produce Like A Pro).
FOLK_BUS = [LowpassFilter(11000), Compressor(threshold_db=-20, ratio=2, attack_ms=20, release_ms=150)]
# Chill: lo-fi. Tape saturation, a 12-bit crush mixed in, the sample rate down near 13 kHz, a
# gentle low-pass (Yamaha, MusicRadar 9 ways, the lo-fi search); compressed so it sits.
LOFI = [Distortion(drive_db=4), Mix([Gain(-3.0), Chain([Bitcrush(bit_depth=12), Gain(-6.0)])]), Resample(target_sample_rate=13000),
        LowpassFilter(6500), Compressor(threshold_db=-18, ratio=4, attack_ms=10, release_ms=100)]
WARM_TAPE = [Distortion(drive_db=2.5), LowpassFilter(8000), LowShelfFilter(200, 1.5)]

# piece: (GS kit program, note, velocity, hit chain, peak dB, stereo, length s or None, post)
KITS = {
    'pop': {
        'akick': (16, 36, 112, [HighpassFilter(40), PeakFilter(400, -3, 1.0), PeakFilter(3500, 3, 1.2), Compressor(threshold_db=-18, ratio=4, attack_ms=25, release_ms=80), parallel(-32, 8, -8), room(0.2, 0.08, 1.0, 500)], -1.5, True, 0.6, None),
        'asnare': (16, 38, 112, [HighpassFilter(100), PeakFilter(200, 2, 1.0), PeakFilter(5000, 2, 1.0), Compressor(threshold_db=-18, ratio=4, attack_ms=20, release_ms=90), parallel(-32, 8, -9), room(0.3, 0.14)], -3.0, True, 0.8, None),
        'ahat': (0, 42, 100, [HighpassFilter(400), HighShelfFilter(7000, 2), room(0.2, 0.06, 1.0, 2000)], -7.0, True, 0.3, None),
        'ahatOpen': (0, 46, 100, [HighpassFilter(400), HighShelfFilter(7000, 2), room(0.2, 0.06, 1.0, 2000)], -7.0, True, 1.0, None),
        'acrash': (16, 49, 105, [HighpassFilter(300), room(0.4, 0.12)], -5.0, True, 2.2, None),
        'ride': (0, 51, 100, [HighpassFilter(300), room(0.3, 0.1)], -6.0, True, 1.8, None),
        'rim': (16, 37, 105, [HighpassFilter(250), PeakFilter(1800, 2, 1.2), room(0.3, 0.12)], -6.0, False, 0.4, None),
        'brush': (40, 38, 105, [HighpassFilter(200), room(0.3, 0.12)], -5.0, True, 0.6, None),
        'kickSoft': (16, 36, 80, [HighpassFilter(40), LowpassFilter(4000), Compressor(threshold_db=-20, ratio=3, attack_ms=25)], -3.0, True, 0.6, None),
        # Pop's soft-pop kick (Task 117, the user: "make soft pop kick"): the Standard kit's rounder
        # kick hit a little softer; weight at 60-80 Hz, the box (300 Hz) a touch down, the beater
        # click (1-4 kHz) cut and the top shelved down 4 dB, gentle 2:1 compression with a slow
        # attack (docs/web/mix-gear4music-kick-eq.txt, docs/web/mix-ni-kick-eq.txt).
        'kickRound': (0, 36, 96, [HighpassFilter(35), LowShelfFilter(70, 2), PeakFilter(300, -2, 1.0), PeakFilter(3000, -4, 1.0), HighShelfFilter(8000, -4), Compressor(threshold_db=-20, ratio=2, attack_ms=30, release_ms=120), room(0.2, 0.08, 1.0, 500)], -1.5, True, 0.6, None),
        'tomHi': (16, 50, 105, [HighpassFilter(80), Compressor(threshold_db=-18, ratio=3, attack_ms=20), parallel(-32, 8, -10), room(0.3, 0.14)], -4.0, True, 0.9, None),
        'tomMid': (16, 47, 105, [HighpassFilter(70), Compressor(threshold_db=-18, ratio=3, attack_ms=20), parallel(-32, 8, -10), room(0.3, 0.14)], -4.0, True, 1.0, None),
        'tomLow': (16, 43, 105, [HighpassFilter(55), Compressor(threshold_db=-18, ratio=3, attack_ms=20), parallel(-32, 8, -10), room(0.3, 0.14)], -4.0, True, 1.1, None),
    },
    'jazz': {
        'akick': (32, 36, 95, [HighpassFilter(50), room(0.45, 0.18, 0.5, 250)], -3.0, True, 0.7, None),
        'kickSoft': (32, 36, 70, [HighpassFilter(50), LowpassFilter(3500), room(0.45, 0.18, 0.5, 250)], -4.0, True, 0.6, None),
        'asnare': (32, 38, 100, [HighpassFilter(120), room(0.45, 0.22, 0.5)], -4.0, True, 0.8, None),
        'ahat': (32, 42, 95, [HighpassFilter(500), room(0.45, 0.15, 0.5, 2000)], -8.0, True, 0.3, None),
        'hatPedal': (32, 44, 95, [HighpassFilter(500), room(0.45, 0.15, 0.5, 2000)], -8.0, True, 0.3, None),
        'ride': (32, 51, 100, [HighpassFilter(250), room(0.45, 0.16, 0.5)], -5.0, True, 2.4, None),
        'acrash': (32, 49, 95, [HighpassFilter(300), room(0.5, 0.2, 0.5)], -6.0, True, 2.4, None),
        'rim': (32, 37, 100, [HighpassFilter(250), room(0.45, 0.2, 0.5)], -6.0, False, 0.4, None),
        'brush': (40, 38, 105, [HighpassFilter(150), PeakFilter(3500, 2, 1.0), room(0.45, 0.2, 0.5)], -5.0, True, 0.7, None),
        'tomHi': (32, 50, 95, [HighpassFilter(80), room(0.45, 0.22, 0.5)], -5.0, True, 1.0, None),
        'tomMid': (32, 47, 95, [HighpassFilter(70), room(0.45, 0.22, 0.5)], -5.0, True, 1.1, None),
        'tomLow': (32, 43, 95, [HighpassFilter(55), room(0.45, 0.22, 0.5)], -5.0, True, 1.2, None),
    },
    'folk': {
        'akick': (8, 36, 95, [HighpassFilter(45), LowShelfFilter(120, 1.5), room(0.55, 0.22, 0.8, 250)], -3.0, True, 0.7, None),
        'kickSoft': (8, 36, 75, [HighpassFilter(45), LowpassFilter(3500), room(0.55, 0.22, 0.8, 250)], -4.0, True, 0.7, None),
        'asnare': (8, 38, 95, [HighpassFilter(110), PeakFilter(220, 2, 1.0), PeakFilter(3500, -2, 1.0), room(0.55, 0.26, 0.8)], -4.0, True, 0.9, None),
        'ahat': (8, 42, 90, [HighpassFilter(500), room(0.55, 0.16, 0.8, 2000)], -8.0, True, 0.3, None),
        'hatPedal': (8, 44, 90, [HighpassFilter(500), room(0.55, 0.16, 0.8, 2000)], -8.0, True, 0.3, None),
        'acrash': (8, 49, 90, [HighpassFilter(300), room(0.55, 0.2, 0.8)], -7.0, True, 1.4, damped(0.55)),
        'rim': (8, 37, 100, [HighpassFilter(250), room(0.55, 0.24, 0.8)], -6.0, False, 0.5, None),
        'brush': (40, 38, 105, [HighpassFilter(150), PeakFilter(3500, 2, 1.0), room(0.55, 0.24, 0.8)], -5.0, True, 0.8, None),
        'tomHi': (8, 50, 95, [HighpassFilter(80), room(0.55, 0.24, 0.8)], -5.0, True, 1.0, None),
        'tomMid': (8, 47, 95, [HighpassFilter(70), room(0.55, 0.24, 0.8)], -5.0, True, 1.1, None),
        'tomLow': (8, 43, 95, [HighpassFilter(55), room(0.55, 0.24, 0.8)], -5.0, True, 1.2, None),
    },
    'chill': {
        'lkick': (0, 36, 105, [HighpassFilter(45), LowShelfFilter(90, 2)] + LOFI + [room(0.25, 0.08, 0.6, 400)], -2.0, False, 0.6, None),
        'lsnare': (0, 38, 100, [HighpassFilter(150)] + LOFI + [room(0.3, 0.16, 0.6)], -4.0, True, 0.7, None),
        'lhat': (0, 42, 90, [HighpassFilter(1500)] + LOFI + [], -9.0, False, 0.25, None),
        'kickSoft': (8, 36, 75, [HighpassFilter(45)] + WARM_TAPE + [room(0.35, 0.16, 0.7, 250)], -4.0, True, 0.7, None),
        'rim': (8, 37, 100, [HighpassFilter(250)] + WARM_TAPE + [room(0.35, 0.18, 0.7)], -6.0, False, 0.5, None),
        'brush': (40, 38, 100, [HighpassFilter(150)] + WARM_TAPE + [room(0.35, 0.2, 0.7)], -5.0, True, 0.7, None),
        'acrash': (8, 49, 85, [HighpassFilter(300)] + LOFI + [room(0.4, 0.15, 0.7)], -8.0, True, 1.4, damped(0.6)),
        'tomHi': (8, 50, 95, [HighpassFilter(90)] + LOFI + [room(0.3, 0.14, 0.6)], -5.0, True, 0.9, None),
        'tomMid': (8, 47, 95, [HighpassFilter(80)] + LOFI + [room(0.3, 0.14, 0.6)], -5.0, True, 1.0, None),
        'tomLow': (8, 43, 95, [HighpassFilter(60)] + LOFI + [room(0.3, 0.14, 0.6)], -5.0, True, 1.1, None),
    },
}
BUS = {'pop': POP_BUS, 'jazz': JAZZ_BUS, 'folk': FOLK_BUS, 'chill': []}


LOUD_AS = {'tomHi': 'asnare', 'tomMid': 'asnare', 'tomLow': 'asnare', 'kickRound': 'akick'}


def hit_loudness(x: np.ndarray) -> float:
    """A hit's loudness: the RMS (dB) of its first 150 ms, where the ear judges a drum hit."""
    head = x[:, : int(0.15 * SR)]
    return 20 * np.log10(np.sqrt(np.mean(head ** 2)) + 1e-9)


def render_kits(manifest: dict, labs: list[str]) -> int:
    """The labs' kits (`--kits`): drums/<lab>/<piece>.m4a, manifest key `<lab>.<piece>`.
    `pop.kickRound` renders only that piece and leaves the kit's other files as they are."""
    total = 0
    only = {}
    for a in labs:
        if '.' in a:
            lab, piece = a.split('.', 1)
            only.setdefault(lab, []).append(piece)
    for lab in dict.fromkeys(a.split('.', 1)[0] for a in labs):
        if lab not in only:
            for old in (OUT / 'drums' / lab).glob('*.m4a'):
                old.unlink()
        for piece, (prog, note, vel, chain, peak, st, length, post) in KITS[lab].items():
            if lab in only and piece not in only[lab]:
                continue
            raw = render_sf(prog, note, 0.8, max(1.2, length), vel, bank=128, drums=True)
            x = fx(chain + BUS[lab] + [Limiter(threshold_db=-1)], raw)
            if post:
                x = post(x)
            x = x[:, : int(length * SR)]
            x = trim(x)
            # Loud as the shared hit it replaces (lib/audio/funBand.ts DRUM_LEVEL is tuned for those),
            # toms 3 dB under the snare; the peak never over `peak` dB.
            ref = OUT / 'drums' / f"{LOUD_AS.get(piece, piece)}.m4a"
            x = x * (10 ** ((hit_loudness(decode(ref)) - hit_loudness(x) - (3 if piece.startswith('tom') else 0)) / 20))
            if np.abs(x).max() > 10 ** (peak / 20):
                x = normalize(x, peak)
            total += write(x, OUT / 'drums' / lab / f'{piece}.m4a', st, 96)
            manifest['drums'][f'{lab}.{piece}'] = f'drums/{lab}/{piece}.m4a'
        print(f'kit {lab}: {len(KITS[lab])} hits')
    return total


# ---------- 4. recorded instruments (Task 120) ----------
#
# Recorded instruments instead of General MIDI presets: a real guitar and a real accordion. One
# layer per note, the guitar's medium one (the user: loudness comes from the patterns' velocities,
# not from a sample per strength); the samples play unmodified (the Meta readme) and we mix both
# instruments lightly, as the engineers say for acoustic folk: a high-pass under the fundamental,
# a little less boom, a touch of air, polite slow-attack compression, a small room, less reverb
# rather than more (docs/web/snd-sos-mix-eastern-folk.txt, snd-izotope-mix-acoustic-guitar.txt).

REAL = CRATE / 'real'
NOTE_NAMES = ['C', 'Cs', 'D', 'Ds', 'E', 'F', 'Fs', 'G', 'Gs', 'A', 'As', 'B']
STEEL_STRINGS = [('LowE', 40), ('A', 45), ('D', 50), ('G', 55), ('B', 59), ('HighE', 64)]


def load_audio(path: Path) -> np.ndarray:
    """Any audio file → float stereo (2, n) at SR, through ffmpeg."""
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(path), '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32).reshape(-1, 2).T.copy()


def repitch(x: np.ndarray, cents: float) -> np.ndarray:
    """Shift by `cents` (resampling: shorter when higher)."""
    if abs(cents) < 0.5:
        return x
    ratio = 2 ** (cents / 1200)
    n = int(x.shape[1] / ratio)
    t = np.arange(n) * ratio
    return np.vstack([np.interp(t, np.arange(x.shape[1]), ch) for ch in x])


def steel_sample(midi: int, layer: int) -> np.ndarray:
    """The note on the string a player would use: the thinnest string that reaches it within the
    first seven frets, as the open chord shapes do, else the nearest (the Meta readme: choose the
    string a player would use)."""
    note = f'{NOTE_NAMES[midi % 12]}{midi // 12 - 1}'
    file = lambda name: REAL / 'meta-steel' / f'INSGuitarSteel_String{name}_Vel0{layer}_{note}_01.ogg'
    # Not every pitch is on every string (the readme): the existing ones, the low frets first.
    choices = [(name, midi - open_) for name, open_ in STEEL_STRINGS if 0 <= midi - open_ <= 20 and file(name).exists()]
    # The thinnest string within seven frets (Task 129): the open chord shapes play the high
    # notes on the thin strings (B3 the open B, E4 the open high E); a high note fretted on a
    # thicker string measured half as bright (attack centroid B3: G string 930 Hz, open B 1902 Hz).
    near = [c for c in choices if c[1] <= 7]
    name, _ = near[-1] if near else min(choices, key=lambda c: c[1])
    return load_audio(file(name))


STEEL_CHAIN = [HighpassFilter(80), PeakFilter(220, -2, 1.0), HighShelfFilter(10000, 1.5),
               Compressor(threshold_db=-20, ratio=2, attack_ms=25, release_ms=150),
               Reverb(room_size=0.25, damping=0.6, wet_level=0.1, dry_level=0.95, width=0.8)]
ACCORDION_CHAIN = [HighpassFilter(120), PeakFilter(300, -1.5, 1.0),
                   Compressor(threshold_db=-20, ratio=2, attack_ms=30, release_ms=150),
                   Reverb(room_size=0.25, damping=0.6, wet_level=0.1, dry_level=0.95, width=0.8)]


def accordion_regions() -> list[tuple[int, Path, float, int, int]]:
    """(key, file, tune cents, loop start, loop end) from the FreePats SFZ's sustain regions."""
    import re
    base = next((REAL / 'accordion-hn').glob('Button Accordion HN SFZ+WAV-*'))
    sfz = next(base.glob('*.sfz')).read_text()
    sustain = sfz.split('trigger=release')[0]
    out = []
    for m in re.finditer(r'sample=(.+?\.wav) pitch_keycenter=(\d+).*?tune=(-?\d+)\s+loop_start=(\d+) loop_end=(\d+)', sustain, re.S):
        out.append((int(m[2]), base / m[1], float(m[3]), int(m[4]), int(m[5])))
    return out


def accordion_note(path: Path, tune: float, loop_start: int, loop_end: int, seconds: float = 3.0) -> np.ndarray:
    """A held reed: the recording, then its loop (crossfaded) to `seconds`, a 40 ms bellows attack,
    tuned by the SFZ's correction."""
    x = load_audio(path)
    loop = x[:, loop_start:loop_end]
    fade = min(2000, loop.shape[1] // 4)
    out = x[:, :loop_end]
    while out.shape[1] < seconds * SR:
        ramp = np.linspace(0, 1, fade)
        out = np.concatenate([out[:, :-fade], out[:, -fade:] * (1 - ramp) + loop[:, :fade] * ramp, loop[:, fade:]], axis=1)
    out = out[:, :int(seconds * SR)]
    attack = int(0.04 * SR)
    out[:, :attack] *= np.linspace(0, 1, attack)
    release = int(0.15 * SR)
    out[:, -release:] *= np.linspace(1, 0, release)
    return repitch(out, tune)


CLARINET_CHAIN = [HighpassFilter(150), PeakFilter(400, -1.5, 1.0), HighShelfFilter(9000, 1.0),
                  Compressor(threshold_db=-20, ratio=2, attack_ms=30, release_ms=150),
                  Reverb(room_size=0.3, damping=0.6, wet_level=0.12, dry_level=0.95, width=0.8)]


def clarinet_regions() -> list[tuple[int, Path]]:
    """(midi, file) of the VSCO clarinet's sustained notes, medium layer. Its names count middle C
    as C3 (D2 is MIDI 50, measured); the file named F#5 sounds F5 (measured 89.0), so it maps there."""
    import re
    names = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']
    out = []
    for path in sorted((REAL / 'vsco-clarinet').glob('DCClar_susLong_*_v2_rr1_sum.wav')):
        m = re.search(r'susLong_([A-G]#?)(\d)_', path.name)
        midi = (int(m[2]) + 2) * 12 + names.index(m[1])
        out.append((89 if m[1] + m[2] == 'F#5' else midi, path))
    return out


def clarinet_note(path: Path, seconds: float = 4.0) -> np.ndarray:
    """A held note: the recording's start (its own attack) to `seconds`, a 0.2 s fade at the end."""
    x = load_audio(path)
    # The breath starts the note: cut the silence before it (5 ms before it passes -40 dB).
    start = max(0, int(np.argmax(np.abs(x).max(axis=0) > 10 ** (-40 / 20))) - int(0.005 * SR))
    x = trim(x[:, start:])[:, :int(seconds * SR)]
    # The swell lifted (Task 158, the user: "does not sound at all like a clarinet"): some notes take
    # 150–800 ms to reach their tone (measured), so a swung 8th (0.2 s at 176) was only breath. The
    # envelope after the first 15 ms is lifted toward the note's steady level (0.6–1.5 s), at most
    # +12 dB, smoothed over 30 ms: the tone is there within about 60 ms, the onset stays its own.
    level = np.abs(x).max(axis=0)
    win = int(0.03 * SR)
    env = np.convolve(level, np.ones(win) / win, mode='same') + 1e-6
    steady = float(np.median(env[int(0.6 * SR):int(1.5 * SR)]))
    lift = np.clip(steady / env, 1.0, 4.0)
    keep = int(0.015 * SR)
    lift[:keep] = np.linspace(1.0, lift[keep], keep)
    lift[int(0.6 * SR):] = 1.0
    lift = np.convolve(lift, np.ones(win) / win, mode='same')
    lift[int(0.6 * SR):] = 1.0
    x = x * lift
    # Every note to the same steady loudness, so a run does not jump from sample to sample.
    x = x * (0.12 / max(steady, 1e-4))
    release = int(0.2 * SR)
    x[:, -release:] *= np.linspace(1, 0, release)
    return x


# The clean electric guitar for Chillhop's hook (2026-12-21, the user: the hook is great, "just the
# soudn used there is not ... find some real producer sound that fits"): FreePats' FSBS Electric
# Guitar, jazz variant (a Fender sampled direct, then through an amp and rack, CC0), its soft layer,
# first take. Lo-fi producers' guitar: clean and warm, chorus for the nostalgic shimmer, tape delay,
# the highs rolled off (docs/web/chill-andertons-lofi-guitar-tone.txt, chill-gearnews-lofi-guitar.txt,
# gen-ujam-lofi-guide.txt "low pass filtering will be your best friend"). Baked in: a low-pass, a slow
# chorus, a soft echo on the 8th at 84 bpm (Chillhop's tempo), a small room.
# Round 2 (the user: "it still looses. i suspect cause it has no effects. the mellow pads just take
# control of the space"): the effects audible, the tone forward of the e-piano's held chords: a
# presence lift where the warm e-piano has little (2.5–3.5 kHz), the low-pass opened to 7.5 kHz, a
# deeper and wider chorus, the echo louder with more repeats, a wider room.
ELGTR_CHAIN = [HighpassFilter(160), LowShelfFilter(300, -3.0), PeakFilter(2800, 3.0, 0.9), LowpassFilter(7500),
               Chorus(rate_hz=0.5, depth=0.3, centre_delay_ms=9, feedback=0.1, mix=0.5),
               Compressor(threshold_db=-22, ratio=2.5, attack_ms=15, release_ms=150),
               Delay(delay_seconds=60 / 84 / 2, feedback=0.38, mix=0.24),
               Reverb(room_size=0.45, damping=0.6, wet_level=0.2, dry_level=0.9, width=1.0)]


def elgtr_regions() -> list[tuple[int, Path]]:
    """(key centre, file) of the soft layer's first takes, from the bank's SFZ."""
    import re
    base = next((REAL / 'fsbs-jazz').glob('EGuitarFSBS-jazz SFZ+FLAC-*'))
    sfz = next(base.glob('*.sfz')).read_text()
    out = []
    for group in sfz.split('<group>')[1:]:
        m = re.search(r'pitch_keycenter=(\d+)', group)
        sample = re.search(r'sample=(\S+_soft_01\.flac)', group)
        if m and sample:
            out.append((int(m[1]), base / sample[1]))
    return sorted(out)


def elgtr_note(midi: int, regions: list[tuple[int, Path]], seconds: float = 3.0) -> np.ndarray:
    """The nearest sample, repitched (at most a step and a half: the bank has one every 3 semitones)."""
    centre, path = min(regions, key=lambda r: abs(r[0] - midi))
    x = trim(load_audio(path))[:, :int(seconds * SR)]
    x = repitch(x, (midi - centre) * 100)
    release = int(0.15 * SR)
    x[:, -release:] *= np.linspace(1, 0, release)
    return x


def render_real(manifest: dict, only: list[str]) -> int:
    """The recorded instruments (`--real`): steelgtr, accordion, clarinet, elgtr."""
    total = 0
    if not only or 'steelgtr' in only:
        for old in (OUT / 'steelgtr').glob('*.m4a'):
            old.unlink()
        # Every semitone (Task 123): a repitched sample moves the body's resonance and sounds plastic.
        notes = list(range(40, 85))
        for m in notes:
            raw = steel_sample(m, 2)[:, :int(3.5 * SR)]
            x = normalize(trim(fx(STEEL_CHAIN + [Limiter(threshold_db=-1)], raw)), -3.0)
            total += write(x, OUT / 'steelgtr' / f'{m}.m4a', True, 96)
        manifest['instruments']['steelgtr'] = notes
        print(f'steelgtr: {len(notes)} notes')
    if not only or 'accordion' in only:
        for old in (OUT / 'accordion').glob('*.m4a'):
            old.unlink()
        notes = []
        for key, path, tune, a, b in accordion_regions():
            x = normalize(trim(fx(ACCORDION_CHAIN + [Limiter(threshold_db=-1)], accordion_note(path, tune, a, b))), -3.0)
            total += write(x, OUT / 'accordion' / f'{key}.m4a', True, 96)
            notes.append(key)
        manifest['instruments']['accordion'] = notes
        print(f'accordion: {len(notes)} notes')
    if not only or 'clarinet' in only:
        for old in (OUT / 'clarinet').glob('*.m4a'):
            old.unlink()
        notes = []
        for key, path in clarinet_regions():
            x = fx(CLARINET_CHAIN + [Limiter(threshold_db=-1)], clarinet_note(path))
            # No peak over -4 dBFS: room for AAC's overshoot (see normalize).
            x = x * min(1.0, 10 ** (-4 / 20) / max(float(np.abs(x).max()), 1e-6))
            total += write(x, OUT / 'clarinet' / f'{key}.m4a', True, 96)
            notes.append(key)
        manifest['instruments']['clarinet'] = notes
        print(f'clarinet: {len(notes)} notes')
    if not only or 'elgtr' in only:
        (OUT / 'elgtr').mkdir(exist_ok=True)
        for old in (OUT / 'elgtr').glob('*.m4a'):
            old.unlink()
        regions = elgtr_regions()
        notes = list(range(48, 85))
        for m in notes:
            # The echo and the room need room to ring: a second of silence after the note.
            raw = np.concatenate([elgtr_note(m, regions), np.zeros((2, 2 * SR), dtype=np.float32)], axis=1)
            x = normalize(trim(fx(ELGTR_CHAIN + [Limiter(threshold_db=-1)], raw)), -3.0)
            total += write(x, OUT / 'elgtr' / f'{m}.m4a', True, 96)
        manifest['instruments']['elgtr'] = notes
        print(f'elgtr: {len(notes)} notes')
    return total


# ---------- Rock's guitar through our own amp (Task 161, docs/audio/rock-guitar-tone.md) ----------
# A dry (DI) Fender, FreePats FSBS Electric Guitar Direct (CC0), played as a whole power chord (root,
# fifth, octave, a downstroke's 8 ms between strings) and only then through one amp, so the strings
# grind together as a chord does through a real amp. The amp: a screamer's low cut and mid push,
# three gain stages oversampled 4x (no aliasing fizz), a tone stack, a 4x12 cabinet as EQ
# resonances (no CC0 cabinet IR found), a compressor, a small room. Double tracked: two takes from
# different recordings of each string, a few cents apart, one hard left and one hard right.
# One sample per root key, E2–Eb3 (voicing `powerkey`): 12 open chords and 12 palm-muted ones.
OS = 4  # oversampling


def rock_regions(layer: str = '') -> list[tuple[int, list[Path]]]:
    """(key centre, takes) of the bridge pickup's normal-velocity layer, from the bank's SFZ."""
    import re
    base = next((REAL / 'fsbs-direct').glob('EGuitarFSBS-direct SFZ+FLAC-*'))
    sfz = next(base.glob('*.sfz')).read_text()
    out = []
    for group in sfz.split('<group>')[1:]:
        if 'lovel=93' not in group:
            continue
        m = re.search(r'pitch_keycenter=(\d+)', group)
        takes = [base / t for t in re.findall(r'sample=(\S+\.flac)', group)]
        if m and takes:
            out.append((int(m[1]), takes))
    return sorted(out)


def rock_string(midi: int, regions, take: int, cents: float, seconds: float) -> np.ndarray:
    centre, takes = min(regions, key=lambda r: abs(r[0] - midi))
    x = trim(load_audio(takes[take % len(takes)]))[:, :int(seconds * SR)]
    return repitch(x, (midi - centre) * 100 + cents)


def rock_chord(root: int, regions, take: int, cents: float, seconds: float, spread_ms: float) -> np.ndarray:
    notes = [root, root + 7, root + 12]
    parts = [rock_string(m, regions, take + k, cents, seconds) for k, m in enumerate(notes)]
    gap = int(spread_ms / 1000 * SR)
    n = max(p.shape[1] for p in parts) + gap * len(parts)
    out = np.zeros((2, n), dtype=np.float32)
    for k, p in enumerate(parts):
        out[:, k * gap:k * gap + p.shape[1]] += p * (1 - 0.06 * k)
    return out.mean(axis=0)  # a guitar is one mono source


def amp(x: np.ndarray, drive: float) -> np.ndarray:
    """Mono DI → mono amped signal."""
    x = Pedalboard([HighpassFilter(130), PeakFilter(720, 6.0, 0.8), LowpassFilter(6000)])(x.astype(np.float32)[None, :], SR)[0]
    x = x / max(float(np.abs(x).max()), 1e-6)
    up = np.interp(np.arange(len(x) * OS) / OS, np.arange(len(x)), x).astype(np.float32)
    sr = SR * OS
    smooth = Pedalboard([LowpassFilter(9000), LowpassFilter(9000)])
    up = smooth(up[None, :], sr)[0]
    # Preamp: asymmetric (tube-like, even harmonics), then a softer stage, then the power amp.
    up = np.tanh(drive * up + 0.15) - np.tanh(0.15)
    up = Pedalboard([HighpassFilter(90), LowpassFilter(7500)])(up[None, :].astype(np.float32), sr)[0]
    up = np.tanh(2.2 * up)
    up = Pedalboard([LowpassFilter(8000)])(up[None, :].astype(np.float32), sr)[0]
    up = up / (1 + np.abs(1.4 * up)) * 1.4
    up = smooth(up[None, :].astype(np.float32), sr)[0]
    y = up[::OS].astype(np.float32)
    tone_and_cab = Pedalboard([
        LowShelfFilter(120, 2.0), PeakFilter(500, -2.5, 1.0), HighShelfFilter(3200, 1.5),  # tone stack
        HighpassFilter(80), PeakFilter(110, 3.0, 1.2), PeakFilter(2400, 3.0, 1.4),          # the cabinet
        LowpassFilter(5500), LowpassFilter(5500), PeakFilter(4200, -4.0, 2.0),
        Compressor(threshold_db=-16, ratio=3, attack_ms=12, release_ms=140),
    ])
    return tone_and_cab(y[None, :], SR)[0]


def rock_note(root: int, regions, mute: bool, drive: float | None = None) -> np.ndarray:
    seconds = 0.45 if mute else 2.6
    takes = []
    for side, (take, cents, spread) in enumerate([(0, -4, 8), (1, 5, 11)]):
        di = rock_chord(root, regions, take, cents, seconds, spread)
        if mute:
            # Palm mute: the hand on the bridge damps the highs and the ring.
            di = Pedalboard([LowpassFilter(1100)])(di[None, :].astype(np.float32), SR)[0]
            n = len(di)
            di = di * np.exp(-np.arange(n) / (0.09 * SR))
        else:
            fade = int(0.25 * SR)
            di[-fade:] *= np.linspace(1, 0, fade)
        takes.append(amp(di, drive if drive is not None else (7.0 if mute else 9.0)))
    n = max(len(t) for t in takes)
    lr = np.vstack([np.pad(t, (0, n - len(t))) for t in takes])
    room = Reverb(room_size=0.2, damping=0.6, wet_level=0.07, dry_level=0.95, width=1.0)
    return room(lr.astype(np.float32), SR)


# Rock's bass (Task 161; the user: "bass line sounds cheap"): Karoryfer Growlybass (CC0), a Squier
# Jazz bass recorded direct, "to be used with an amp simulator" (docs/web/snd-sfzinstruments-basses.txt),
# its forte layer. A rock bass keeps its low end clean and puts the grit in the mids and highs
# (docs/web/rock-izotope-6-tips-rock-roll.txt); Novoselic's tone "crunchy and warm, with sufficient
# top to give it definition" (docs/web/grunge-guitarworld-5-nirvana-bass.txt): the lows under 220 Hz
# dry, a parallel band from 220 Hz driven through a soft clipper and a cabinet's low-pass, then a mid
# bump for definition and a compressor. The pack names notes an octave up (its e2 = our E1, MIDI 28).
def growly_regions() -> list[tuple[int, list[Path]]]:
    import re
    base = REAL / 'growlybass' / 'Growlybass'
    sfz = (base / 'growlybass_clean.sfz').read_text()
    out = {}
    for group in sfz.split('<group>')[1:]:
        m = re.search(r'pitch_keycenter=(\d+)', group)
        takes = [base / t.replace('\\', '/') for t in re.findall(r'sample=(sustain\\\S+_f_rr\d\.wav)', group)]
        if m and takes:
            out[int(m[1]) - 12] = takes
    return sorted(out.items())


def rock_bass(note: int, regions) -> np.ndarray:
    centre, takes = min(regions, key=lambda r: abs(r[0] - note))
    x = trim(load_audio(takes[0]))[:, :int(1.6 * SR)]
    x = repitch(x, (note - centre) * 100).mean(axis=0).astype(np.float32)
    fade = int(0.12 * SR)
    x[-fade:] *= np.linspace(1, 0, fade)
    x = x / max(float(np.abs(x).max()), 1e-6)
    low = Pedalboard([LowpassFilter(220), LowpassFilter(220)])(x[None, :], SR)[0]
    band = Pedalboard([HighpassFilter(220), HighpassFilter(220)])(x[None, :], SR)[0]
    band = np.tanh(4.0 * band / max(float(np.abs(band).max()), 1e-6)).astype(np.float32)
    band = Pedalboard([LowpassFilter(4500), PeakFilter(1200, 2.0, 1.0)])(band[None, :], SR)[0]
    y = low / max(float(np.abs(low).max()), 1e-6) + 0.45 * band
    y = Pedalboard([HighpassFilter(35), PeakFilter(800, 2.5, 1.0),
                    Compressor(threshold_db=-18, ratio=4, attack_ms=8, release_ms=90)])(y[None, :].astype(np.float32), SR)[0]
    return np.vstack([y, y])


def render_rock(manifest: dict) -> int:
    regions = rock_regions()
    total = 0
    (OUT / 'rockbass').mkdir(exist_ok=True)
    for old in (OUT / 'rockbass').glob('*.m4a'):
        old.unlink()
    growly = growly_regions()
    bass_notes = list(range(28, 56, 3))
    for m in bass_notes:
        x = normalize(trim(fx([Limiter(threshold_db=-1)], rock_bass(m, growly))), -3.0)
        total += write(x, OUT / 'rockbass' / f'{m}.m4a', False, 80)
    manifest['instruments']['rockbass'] = bass_notes
    print(f'rockbass: {len(bass_notes)} notes')
    for name, mute, drive in (('rockgtr', False, 9.0), ('rockmute', True, 7.0), ('rockcrunch', False, 2.5)):
        (OUT / name).mkdir(exist_ok=True)
        for old in (OUT / name).glob('*.m4a'):
            old.unlink()
        roots = list(range(40, 52))
        for r in roots:
            x = normalize(trim(fx([Limiter(threshold_db=-1)], rock_note(r, regions, mute, drive))), -3.0)
            total += write(x, OUT / name / f'{r}.m4a', True, 96)
        manifest['instruments'][name] = roots
        print(f'{name}: {len(roots)} chords')
    return total


# Disko's bass, a bit more synth (2026-12-21, the user: "make the bass sound a bit more like synth,
# just a bit"): the dance band's electric bass (GS 33) with our synth bass mixed under it at about
# -10 dB, before the bass's own chain, so they sound as one instrument: the plucked attack and the
# finger tone stay, a round saw-and-square body joins under them (layering a synth with the
# electric bass, docs/web/bass-premierguitar-layering.txt). One instrument, not two lanes, so the
# bass's every pattern and variation carries it.
def disco_bass(note: int) -> np.ndarray:
    electric = stereo(render_sf(33, note, 1.1, 0.25))
    synth = stereo(synth_bass(note))
    n = max(electric.shape[1], synth.shape[1])
    pad = lambda x: np.pad(x, ((0, 0), (0, n - x.shape[1])))
    e, sy = pad(electric), pad(synth)
    # The synth at -10 dB of the electric's peak level.
    sy = sy * (np.abs(e).max() / max(np.abs(sy).max(), 1e-6)) * 10 ** (-10 / 20)
    return e + sy


def render_disco_bass(manifest: dict) -> int:
    notes, _, chain, peak, st, kbps = INSTRUMENTS['bass']
    total, files = 0, []
    for m in notes:
        x = normalize(trim(fx(chain + [Limiter(threshold_db=-1)], disco_bass(m))), peak)
        total += write(x, OUT / 'discobass' / f'{m}.m4a', st, kbps)
        files.append(m)
    manifest['instruments']['discobass'] = files
    print(f'discobass: {len(files)} notes')
    return total


def main() -> None:
    import sys
    if '--rock' in sys.argv:
        # Only Rock's amped guitars (Task 161); every other file stays as it is.
        manifest = json.loads((OUT / 'manifest.json').read_text())
        render_rock(manifest)
        manifest['bytes'] = sum(f.stat().st_size for f in OUT.rglob('*.m4a'))
        (OUT / 'manifest.json').write_text(json.dumps(manifest, indent=1) + '\n')
        print(f"{manifest['bytes'] / 1e6:.2f} MB in {OUT.relative_to(ROOT)}")
        subprocess.run(['node', str(ROOT / 'scripts' / 'sound-files.mjs')], check=True)
        return
    if '--real' in sys.argv:
        # Only the recorded instruments; every other file stays as it is.
        manifest = json.loads((OUT / 'manifest.json').read_text())
        render_real(manifest, [a for a in sys.argv[1:] if not a.startswith('--')])
        manifest['bytes'] = sum(f.stat().st_size for f in OUT.rglob('*.m4a'))
        (OUT / 'manifest.json').write_text(json.dumps(manifest, indent=1) + '\n')
        print(f"{manifest['bytes'] / 1e6:.2f} MB in {OUT.relative_to(ROOT)}")
        subprocess.run(['node', str(ROOT / 'scripts' / 'sound-files.mjs')], check=True)
        return
    if '--discobass' in sys.argv:
        # Only Disko's blended bass; every other file stays as it is.
        manifest = json.loads((OUT / 'manifest.json').read_text())
        (OUT / 'discobass').mkdir(exist_ok=True)
        render_disco_bass(manifest)
        manifest['bytes'] = sum(f.stat().st_size for f in OUT.rglob('*.m4a'))
        (OUT / 'manifest.json').write_text(json.dumps(manifest, indent=1) + '\n')
        subprocess.run(['node', str(ROOT / 'scripts' / 'sound-files.mjs')], check=True)
        return
    if '--pads' in sys.argv:
        # Only the junopad and voxpad; every other file stays as it is.
        manifest = json.loads((OUT / 'manifest.json').read_text())
        for name in INSTRUMENTS_PADS:
            (OUT / name).mkdir(exist_ok=True)
        render_acoustic(manifest, INSTRUMENTS_PADS, {})
        manifest['bytes'] = sum(f.stat().st_size for f in OUT.rglob('*.m4a'))
        (OUT / 'manifest.json').write_text(json.dumps(manifest, indent=1) + '\n')
        subprocess.run(['node', str(ROOT / 'scripts' / 'sound-files.mjs')], check=True)
        return
    if '--hats' in sys.argv:
        # Only the dance hats; every other file stays as it is.
        manifest = json.loads((OUT / 'manifest.json').read_text())
        render_hats(manifest)
        manifest['bytes'] = sum(f.stat().st_size for f in OUT.rglob('*.m4a'))
        (OUT / 'manifest.json').write_text(json.dumps(manifest, indent=1) + '\n')
        subprocess.run(['node', str(ROOT / 'scripts' / 'sound-files.mjs')], check=True)
        return
    if '--kits' in sys.argv:
        # Only the labs' drum kits; every other file stays as it is.
        manifest = json.loads((OUT / 'manifest.json').read_text())
        render_kits(manifest, [a for a in sys.argv[1:] if not a.startswith('--')] or list(KITS))
        manifest['bytes'] = sum(f.stat().st_size for f in OUT.rglob('*.m4a'))
        (OUT / 'manifest.json').write_text(json.dumps(manifest, indent=1) + '\n')
        print(f"{manifest['bytes'] / 1e6:.2f} MB in {OUT.relative_to(ROOT)}")
        subprocess.run(['node', str(ROOT / 'scripts' / 'sound-files.mjs')], check=True)
        return
    if '--xmas' in sys.argv:
        # Only the Christmas bells, pad and kit hits; every other file stays as it is.
        manifest = json.loads((OUT / 'manifest.json').read_text())
        # `--xmas glockhall` renders only the named sounds.
        only = [a for a in sys.argv[1:] if not a.startswith('--')]
        if only:
            render_acoustic(manifest, {k: v for k, v in INSTRUMENTS_XMAS.items() if k in only}, {k: v for k, v in KIT_XMAS.items() if k in only})
        else:
            render_acoustic(manifest, INSTRUMENTS_XMAS, KIT_XMAS)
        manifest['bytes'] = sum(f.stat().st_size for f in OUT.rglob('*.m4a'))
        (OUT / 'manifest.json').write_text(json.dumps(manifest, indent=1) + '\n')
        subprocess.run(['node', str(ROOT / 'scripts' / 'sound-files.mjs')], check=True)
        return
    if '--classic' in sys.argv:
        # Only Task 100's instruments; every other file stays as it is.
        manifest = json.loads((OUT / 'manifest.json').read_text())
        render_acoustic(manifest, INSTRUMENTS_CLASSIC, {})
        manifest['bytes'] = sum(f.stat().st_size for f in OUT.rglob('*.m4a'))
        (OUT / 'manifest.json').write_text(json.dumps(manifest, indent=1) + '\n')
        print(f"{manifest['bytes'] / 1e6:.2f} MB in {OUT.relative_to(ROOT)}")
        subprocess.run(['node', str(ROOT / 'scripts' / 'sound-files.mjs')], check=True)
        return
    if '--acoustic' in sys.argv:
        # Only the acoustic bands' sounds; the dance band's files stay as they are.
        # `--acoustic akick ahat` renders only the named sounds.
        manifest = json.loads((OUT / 'manifest.json').read_text())
        only = [a for a in sys.argv[1:] if not a.startswith('--')]
        if only:
            render_acoustic(manifest, {k: v for k, v in INSTRUMENTS_ACOUSTIC.items() if k in only}, {k: v for k, v in KIT_ACOUSTIC.items() if k in only})
        else:
            render_acoustic(manifest)
        manifest['bytes'] = sum(f.stat().st_size for f in OUT.rglob('*.m4a'))
        (OUT / 'manifest.json').write_text(json.dumps(manifest, indent=1) + '\n')
        print(f"{manifest['bytes'] / 1e6:.2f} MB in {OUT.relative_to(ROOT)}")
        subprocess.run(['node', str(ROOT / 'scripts' / 'sound-files.mjs')], check=True)
        return
    # Only the rendered audio goes; README.md and the LICENSE files in the folder stay.
    for old in OUT.rglob('*.m4a'):
        old.unlink()
    manifest: dict = {'instruments': {}, 'drums': {}, 'bytes': 0}
    for name in INSTRUMENTS_PADS:
        (OUT / name).mkdir(exist_ok=True)
    total = render_acoustic(manifest) + render_acoustic(manifest, INSTRUMENTS_XMAS, KIT_XMAS) + render_acoustic(manifest, INSTRUMENTS_CLASSIC, {}) + render_acoustic(manifest, INSTRUMENTS_PADS, {})
    total += render_hats(manifest)
    for name, (notes, make, chain, peak, st, kbps) in INSTRUMENTS.items():
        files = []
        for m in notes:
            x = normalize(trim(fx(chain + [Limiter(threshold_db=-1)], stereo(make(m)))), peak)
            total += write(x, OUT / name / f'{m}.m4a', st, kbps)
            files.append(m)
        manifest['instruments'][name] = files
        print(f'{name}: {len(files)} notes')
    (OUT / 'discobass').mkdir(exist_ok=True)
    total += render_disco_bass(manifest)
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
