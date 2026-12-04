#!/usr/bin/env python3
"""Generate Weft's original short sounds in the Bar's 44.1 kHz PCM format."""
import math
import struct
from pathlib import Path

target = Path(__file__).resolve().parents[1] / "src" / "sounds"
target.mkdir(exist_ok=True)
for name, duration, frequencies, peak in [
    ("draw", .021, (610, 1330), .11),
    ("auto", .027, (640, 1410, 2820), .22),
    ("auto-accent", .033, (950, 2040, 3560), .20),
    ("thread", .024, (765, 1560, 2980), .25),
    ("motif-lock", .043, (560, 1340, 2170), .32),
    ("unwind", .018, (390, 1070, 1920), .14),
    ("colour", .057, (485, 729), .14),
    ("full", .112, (440, 660), .13),
]:
    count = round(44100 * duration)
    with (target / (name + ".snd")).open("wb") as stream:
        for i in range(count):
            t = i / 44100
            envelope = min(1.0, i / 80) * (1 - i / count) ** 2
            wave = sum(math.sin(2 * math.pi * f * t) for f in frequencies) / len(frequencies)
            if name.startswith("auto"):
                # A woody body with a short, bright contact transient. No tail or added chime.
                attack = min(1.0, i / 24)
                wave = (.62 * math.sin(2 * math.pi * frequencies[0] * t) * math.exp(-t / .0065)
                    + .48 * math.sin(2 * math.pi * frequencies[1] * t) * math.exp(-t / .0027)
                    + .35 * math.sin(2 * math.pi * frequencies[2] * t) * math.exp(-t / .0011))
                envelope = attack * (1 - i / count)
            elif name in ("thread", "motif-lock", "unwind"):
                # Short wood-and-thread transients. The completion cue sounds seated,
                # not like a second stitch or notification chime.
                decay = .009 if name == "motif-lock" else .0038
                attack = min(1.0, i / 18)
                body = .67 * math.sin(2 * math.pi * frequencies[0] * t) * math.exp(-t / decay)
                contact = (.49 * math.sin(2 * math.pi * frequencies[1] * t) * math.exp(-t / .003)
                    + .33 * math.sin(2 * math.pi * frequencies[2] * t) * math.exp(-t / .0011))
                wave = body + contact
                envelope = attack * (1 - i / count)
            stream.write(struct.pack("<h", round(wave * envelope * peak * 32767)))
