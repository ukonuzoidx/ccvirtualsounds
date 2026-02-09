# Web Music Studio

A browser-based music studio built with pure HTML, CSS, and JavaScript using the **Web Audio API** for real-time sound synthesis — no audio files needed.

## Instruments

- **Piano** — 5 octaves (C2–B6) with 4 sound engines: Rhodes, Grand Piano, Synth, Organ
- **Drums** — 9 pads: Kick, Snare, Hi-Hat, Open HH, Tom Hi/Mid/Low, Crash, Ride
- **Guitar** — 8 chord pads: C, D, Em, F, G, Am, Dm, E

## Keyboard Shortcuts

### Piano
| Row | Octave | Keys |
|-----|--------|------|
| Number row | C2 | 1–7 |
| QWERTY row | C3 | Q, W, E, R, T, Y, U, I, O, P, [, ] |
| Home row | C4 | A, S, D, F, G, H, J, K, L, ;, ', \ |
| Bottom row | C5 | Z, X, C, V, B, N, M, ,, ., / |

### Drums
Q, W, E, R, A, S, D, G, X

### Guitar
A, S, D, F, G, H, J, K

## How to Run

Just open `index.html` in any modern browser — no build step, no dependencies, no server required.

```bash
# Or use a simple local server:
npx serve .
# or
python -m http.server
```

## Tech

All sounds are synthesized in real-time using the [Web Audio API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API):
- **Rhodes**: FM synthesis with tine harmonics, hammer click, tremolo
- **Grand Piano**: Multi-harmonic with inharmonicity modeling, hammer noise
- **Synth**: Moog-style dual detuned sawtooth + sub oscillator + resonant filter
- **Organ**: Hammond B3 drawbar simulation with Leslie tremolo and overdrive
- **Drums**: Oscillator-based synthesis with noise layers for cymbals
- **Guitar**: Sawtooth chords with strum delay and lowpass filtering

## License

MIT
