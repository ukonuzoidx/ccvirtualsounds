// ============ WEB MUSIC STUDIO - Pure JS + Web Audio API ============

// ── AUDIO CONTEXT ──
let audioContext = null;

function getAudioContext() {
  if (!audioContext || audioContext.state === "closed") {
    audioContext = new AudioContext();
  }
  if (audioContext.state === "suspended") {
    audioContext.resume();
  }
  return audioContext;
}

// ── PIANO KEY DEFINITIONS (5 octaves: C2 → B6) ──
const PIANO_KEYS = [
  // C2-B2 (number row)
  { note: "C2", freq: 65.41, key: "1", type: "white" },
  { note: "C#2", freq: 69.30, key: "!", type: "black" },
  { note: "D2", freq: 73.42, key: "2", type: "white" },
  { note: "D#2", freq: 77.78, key: "@", type: "black" },
  { note: "E2", freq: 82.41, key: "3", type: "white" },
  { note: "F2", freq: 87.31, key: "4", type: "white" },
  { note: "F#2", freq: 92.50, key: "$", type: "black" },
  { note: "G2", freq: 98.00, key: "5", type: "white" },
  { note: "G#2", freq: 103.83, key: "%", type: "black" },
  { note: "A2", freq: 110.00, key: "6", type: "white" },
  { note: "A#2", freq: 116.54, key: "^", type: "black" },
  { note: "B2", freq: 123.47, key: "7", type: "white" },
  // C3-B3 (QWERTY row)
  { note: "C3", freq: 130.81, key: "q", type: "white" },
  { note: "C#3", freq: 138.59, key: "w", type: "black" },
  { note: "D3", freq: 146.83, key: "e", type: "white" },
  { note: "D#3", freq: 155.56, key: "r", type: "black" },
  { note: "E3", freq: 164.81, key: "t", type: "white" },
  { note: "F3", freq: 174.61, key: "y", type: "white" },
  { note: "F#3", freq: 185.00, key: "u", type: "black" },
  { note: "G3", freq: 196.00, key: "i", type: "white" },
  { note: "G#3", freq: 207.65, key: "o", type: "black" },
  { note: "A3", freq: 220.00, key: "p", type: "white" },
  { note: "A#3", freq: 233.08, key: "[", type: "black" },
  { note: "B3", freq: 246.94, key: "]", type: "white" },
  // C4-B4 (ASDF row — middle C)
  { note: "C4", freq: 261.63, key: "a", type: "white" },
  { note: "C#4", freq: 277.18, key: "s", type: "black" },
  { note: "D4", freq: 293.66, key: "d", type: "white" },
  { note: "D#4", freq: 311.13, key: "f", type: "black" },
  { note: "E4", freq: 329.63, key: "g", type: "white" },
  { note: "F4", freq: 349.23, key: "h", type: "white" },
  { note: "F#4", freq: 369.99, key: "j", type: "black" },
  { note: "G4", freq: 392.00, key: "k", type: "white" },
  { note: "G#4", freq: 415.30, key: "l", type: "black" },
  { note: "A4", freq: 440.00, key: ";", type: "white" },
  { note: "A#4", freq: 466.16, key: "'", type: "black" },
  { note: "B4", freq: 493.88, key: "\\", type: "white" },
  // C5-B5 (ZXCV row)
  { note: "C5", freq: 523.25, key: "z", type: "white" },
  { note: "C#5", freq: 554.37, key: "x", type: "black" },
  { note: "D5", freq: 587.33, key: "c", type: "white" },
  { note: "D#5", freq: 622.25, key: "v", type: "black" },
  { note: "E5", freq: 659.25, key: "b", type: "white" },
  { note: "F5", freq: 698.46, key: "n", type: "white" },
  { note: "F#5", freq: 739.99, key: "m", type: "black" },
  { note: "G5", freq: 783.99, key: ",", type: "white" },
  { note: "G#5", freq: 830.61, key: ".", type: "black" },
  { note: "A5", freq: 880.00, key: "/", type: "white" },
  { note: "A#5", freq: 932.33, key: "9", type: "black" },
  { note: "B5", freq: 987.77, key: "0", type: "white" },
  // C6-B6 (overflow, click only for most)
  { note: "C6", freq: 1046.50, key: "-", type: "white" },
  { note: "C#6", freq: 1108.73, key: "=", type: "black" },
  { note: "D6", freq: 1174.66, key: "", type: "white" },
  { note: "D#6", freq: 1244.51, key: "", type: "black" },
  { note: "E6", freq: 1318.51, key: "", type: "white" },
  { note: "F6", freq: 1396.91, key: "", type: "white" },
  { note: "F#6", freq: 1479.98, key: "", type: "black" },
  { note: "G6", freq: 1567.98, key: "", type: "white" },
  { note: "G#6", freq: 1661.22, key: "", type: "black" },
  { note: "A6", freq: 1760.00, key: "", type: "white" },
  { note: "A#6", freq: 1864.66, key: "", type: "black" },
  { note: "B6", freq: 1975.53, key: "", type: "white" },
];

// ── DRUM PAD DEFINITIONS ──
const DRUM_PADS = [
  { name: "Kick", key: "q", color: "#ef4444", freq: 60, decay: 0.3, wave: "sine" },
  { name: "Snare", key: "w", color: "#f97316", freq: 200, decay: 0.15, wave: "triangle" },
  { name: "Hi-Hat", key: "e", color: "#eab308", freq: 3000, decay: 0.06, wave: "square" },
  { name: "Open HH", key: "r", color: "#84cc16", freq: 1000, decay: 0.2, wave: "square" },
  { name: "Tom Hi", key: "a", color: "#22d3ee", freq: 220, decay: 0.2, wave: "sine" },
  { name: "Tom Mid", key: "s", color: "#6366f1", freq: 180, decay: 0.25, wave: "sine" },
  { name: "Tom Low", key: "d", color: "#a855f7", freq: 120, decay: 0.3, wave: "sine" },
  { name: "Crash", key: "g", color: "#ec4899", freq: 3000, decay: 1.5, wave: "triangle" },
  { name: "Ride", key: "x", color: "#14b8a6", freq: 3500, decay: 1.0, wave: "square" },
];

// ── GUITAR CHORD DEFINITIONS ──
const GUITAR_CHORDS = [
  { name: "C", key: "a", notes: [261.63, 329.63, 392.0], color: "#ef4444" },
  { name: "D", key: "s", notes: [293.66, 369.99, 440.0], color: "#f97316" },
  { name: "Em", key: "d", notes: [329.63, 392.0, 493.88], color: "#eab308" },
  { name: "F", key: "f", notes: [349.23, 440.0, 523.25], color: "#22c55e" },
  { name: "G", key: "g", notes: [392.0, 493.88, 587.33], color: "#3b82f6" },
  { name: "Am", key: "h", notes: [440.0, 523.25, 659.25], color: "#8b5cf6" },
  { name: "Dm", key: "j", notes: [293.66, 349.23, 440.0], color: "#ec4899" },
  { name: "E", key: "k", notes: [329.63, 415.3, 493.88], color: "#14b8a6" },
];

// ============ SOUND ENGINES ============

let currentPianoSound = "rhodes";

function playKeyboardNote(ctx, frequency, sound, velocity = 0.7) {
  switch (sound) {
    case "rhodes": return playRhodes(ctx, frequency, velocity);
    case "piano": return playGrandPiano(ctx, frequency, velocity);
    case "synth": return playSynth(ctx, frequency, velocity);
    case "organ": return playOrgan(ctx, frequency, velocity);
  }
}

// ── RHODES ──
function playRhodes(ctx, frequency, velocity) {
  const now = ctx.currentTime;
  const master = ctx.createGain();
  master.gain.value = 1.0;

  // Tine
  const tine = ctx.createOscillator();
  const tineGain = ctx.createGain();
  tine.type = "sine";
  tine.frequency.value = frequency;
  tineGain.gain.setValueAtTime(0, now);
  tineGain.gain.linearRampToValueAtTime(velocity * 0.4, now + 0.003);
  tineGain.gain.exponentialRampToValueAtTime(velocity * 0.15, now + 0.4);
  tineGain.gain.exponentialRampToValueAtTime(0.001, now + 3.0);
  tine.connect(tineGain);
  tineGain.connect(master);
  tine.start(now);
  tine.stop(now + 3.2);

  // 2nd harmonic
  const h2 = ctx.createOscillator();
  const h2g = ctx.createGain();
  h2.type = "sine";
  h2.frequency.value = frequency * 2;
  h2g.gain.setValueAtTime(0, now);
  h2g.gain.linearRampToValueAtTime(velocity * 0.2, now + 0.003);
  h2g.gain.exponentialRampToValueAtTime(velocity * 0.06, now + 0.3);
  h2g.gain.exponentialRampToValueAtTime(0.001, now + 2.0);
  h2.connect(h2g);
  h2g.connect(master);
  h2.start(now);
  h2.stop(now + 2.2);

  // 3rd harmonic
  const h3 = ctx.createOscillator();
  const h3g = ctx.createGain();
  h3.type = "sine";
  h3.frequency.value = frequency * 3;
  h3g.gain.setValueAtTime(0, now);
  h3g.gain.linearRampToValueAtTime(velocity * 0.08, now + 0.002);
  h3g.gain.exponentialRampToValueAtTime(0.001, now + 0.8);
  h3.connect(h3g);
  h3g.connect(master);
  h3.start(now);
  h3.stop(now + 1.0);

  // FM modulation (the "bark")
  const mod = ctx.createOscillator();
  const modG = ctx.createGain();
  mod.type = "sine";
  mod.frequency.value = frequency;
  const modDepth = Math.max(40, 120 - frequency / 20);
  modG.gain.setValueAtTime(modDepth * velocity, now);
  modG.gain.exponentialRampToValueAtTime(modDepth * 0.15, now + 0.15);
  modG.gain.exponentialRampToValueAtTime(1, now + 2.5);
  mod.connect(modG);
  modG.connect(tine.frequency);
  mod.start(now);
  mod.stop(now + 3.2);

  // Hammer click
  const clickLen = 0.008;
  const clickBuf = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * clickLen), ctx.sampleRate);
  const clickData = clickBuf.getChannelData(0);
  for (let i = 0; i < clickData.length; i++) {
    clickData[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.001));
  }
  const clickSrc = ctx.createBufferSource();
  clickSrc.buffer = clickBuf;
  const clickFilt = ctx.createBiquadFilter();
  clickFilt.type = "bandpass";
  clickFilt.frequency.value = Math.min(frequency * 6, 8000);
  clickFilt.Q.value = 1.5;
  const clickG = ctx.createGain();
  clickG.gain.setValueAtTime(velocity * 0.15, now);
  clickG.gain.exponentialRampToValueAtTime(0.001, now + clickLen);
  clickSrc.connect(clickFilt);
  clickFilt.connect(clickG);
  clickG.connect(master);
  clickSrc.start(now);

  // Tremolo
  const trem = ctx.createOscillator();
  const tremG = ctx.createGain();
  trem.type = "sine";
  trem.frequency.value = 4.5;
  tremG.gain.value = 0.06;
  trem.connect(tremG);
  tremG.connect(master.gain);
  trem.start(now);
  trem.stop(now + 3.5);

  // Output EQ
  const eq = ctx.createBiquadFilter();
  eq.type = "lowpass";
  eq.frequency.value = Math.min(3000 + frequency * 2, 8000);
  eq.Q.value = 0.7;
  master.connect(eq);
  eq.connect(ctx.destination);
}

// ── GRAND PIANO ──
function playGrandPiano(ctx, frequency, velocity) {
  const now = ctx.currentTime;
  const master = ctx.createGain();
  master.gain.value = 1.0;
  master.connect(ctx.destination);

  const harmonics = [
    { ratio: 1, gain: 1.0 },
    { ratio: 2.0, gain: 0.45 },
    { ratio: 3.0, gain: 0.2 },
    { ratio: 4.0, gain: 0.12 },
    { ratio: 5.0, gain: 0.06 },
    { ratio: 6.0, gain: 0.03 },
  ];

  const inharmonicity = 1 + (frequency / 4000) * 0.0005;

  harmonics.forEach(({ ratio, gain: hGain }) => {
    const osc = ctx.createOscillator();
    const env = ctx.createGain();
    osc.type = "sine";
    osc.frequency.value = frequency * ratio * Math.pow(inharmonicity, ratio * ratio);
    const attack = 0.005;
    const decayTime = 1.5 + 2.0 / ratio;
    env.gain.setValueAtTime(0, now);
    env.gain.linearRampToValueAtTime(hGain * velocity * 0.35, now + attack);
    env.gain.exponentialRampToValueAtTime(Math.max(hGain * velocity * 0.08, 0.001), now + attack + decayTime * 0.3);
    env.gain.exponentialRampToValueAtTime(0.001, now + attack + decayTime);
    osc.connect(env);
    env.connect(master);
    osc.start(now);
    osc.stop(now + attack + decayTime + 0.1);
  });

  // Hammer noise
  const nLen = 0.012;
  const nBuf = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * nLen), ctx.sampleRate);
  const nData = nBuf.getChannelData(0);
  for (let i = 0; i < nData.length; i++) nData[i] = (Math.random() * 2 - 1) * 0.3;
  const nSrc = ctx.createBufferSource();
  nSrc.buffer = nBuf;
  const nFilt = ctx.createBiquadFilter();
  nFilt.type = "bandpass";
  nFilt.frequency.value = frequency * 4;
  nFilt.Q.value = 2;
  const nGain = ctx.createGain();
  nGain.gain.setValueAtTime(velocity * 0.2, now);
  nGain.gain.exponentialRampToValueAtTime(0.001, now + nLen);
  nSrc.connect(nFilt);
  nFilt.connect(nGain);
  nGain.connect(master);
  nSrc.start(now);
}

// ── SYNTH (Moog-style) ──
function playSynth(ctx, frequency, velocity) {
  const now = ctx.currentTime;
  const master = ctx.createGain();
  master.gain.value = 1.0;

  const osc1 = ctx.createOscillator();
  const osc2 = ctx.createOscillator();
  osc1.type = "sawtooth";
  osc2.type = "sawtooth";
  osc1.frequency.value = frequency;
  osc2.frequency.value = frequency * 1.005;

  const sub = ctx.createOscillator();
  sub.type = "square";
  sub.frequency.value = frequency / 2;
  const subGain = ctx.createGain();
  subGain.gain.value = velocity * 0.12;
  sub.connect(subGain);
  subGain.connect(master);

  const osc1Gain = ctx.createGain();
  const osc2Gain = ctx.createGain();
  osc1Gain.gain.value = velocity * 0.18;
  osc2Gain.gain.value = velocity * 0.18;
  osc1.connect(osc1Gain);
  osc2.connect(osc2Gain);
  osc1Gain.connect(master);
  osc2Gain.connect(master);

  const filter = ctx.createBiquadFilter();
  filter.type = "lowpass";
  filter.Q.value = 6;
  filter.frequency.setValueAtTime(Math.min(frequency * 8, 12000), now);
  filter.frequency.exponentialRampToValueAtTime(Math.max(frequency * 1.5, 200), now + 0.6);

  const ampEnv = ctx.createGain();
  ampEnv.gain.setValueAtTime(0, now);
  ampEnv.gain.linearRampToValueAtTime(1, now + 0.01);
  ampEnv.gain.setValueAtTime(1, now + 0.01);
  ampEnv.gain.exponentialRampToValueAtTime(0.7, now + 0.3);
  ampEnv.gain.exponentialRampToValueAtTime(0.001, now + 2.5);

  master.connect(filter);
  filter.connect(ampEnv);
  ampEnv.connect(ctx.destination);

  osc1.start(now);
  osc2.start(now);
  sub.start(now);
  osc1.stop(now + 2.7);
  osc2.stop(now + 2.7);
  sub.stop(now + 2.7);
}

// ── ORGAN (Hammond B3) ──
function playOrgan(ctx, frequency, velocity) {
  const now = ctx.currentTime;
  const master = ctx.createGain();
  master.gain.value = 1.0;

  const drawbars = [
    { ratio: 0.5, level: 0.7 },
    { ratio: 1.0, level: 0.9 },
    { ratio: 1.5, level: 0.6 },
    { ratio: 2.0, level: 0.8 },
    { ratio: 3.0, level: 0.5 },
    { ratio: 4.0, level: 0.6 },
    { ratio: 5.0, level: 0.3 },
    { ratio: 6.0, level: 0.3 },
    { ratio: 8.0, level: 0.2 },
  ];

  drawbars.forEach(({ ratio, level }) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.value = frequency * ratio;
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(level * velocity * 0.15, now + 0.008);
    gain.gain.setValueAtTime(level * velocity * 0.13, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(level * velocity * 0.10, now + 1.5);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 3.5);
    osc.connect(gain);
    gain.connect(master);
    osc.start(now);
    osc.stop(now + 3.7);
  });

  // Key click
  const clickBuf = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * 0.004), ctx.sampleRate);
  const clickData = clickBuf.getChannelData(0);
  for (let i = 0; i < clickData.length; i++) {
    clickData[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.001));
  }
  const clickSrc = ctx.createBufferSource();
  clickSrc.buffer = clickBuf;
  const clickGain = ctx.createGain();
  clickGain.gain.setValueAtTime(velocity * 0.12, now);
  clickGain.gain.exponentialRampToValueAtTime(0.001, now + 0.004);
  clickSrc.connect(clickGain);
  clickGain.connect(master);
  clickSrc.start(now);

  // Leslie tremolo
  const leslieOsc = ctx.createOscillator();
  const leslieGain = ctx.createGain();
  leslieOsc.type = "sine";
  leslieOsc.frequency.value = 6.0;
  leslieGain.gain.value = 0.08;
  leslieOsc.connect(leslieGain);
  leslieGain.connect(master.gain);
  leslieOsc.start(now);
  leslieOsc.stop(now + 3.7);

  // Overdrive
  const overdrive = ctx.createWaveShaper();
  const samples = 256;
  const curve = new Float32Array(samples);
  for (let i = 0; i < samples; i++) {
    const x = (i * 2) / samples - 1;
    curve[i] = Math.tanh(x * 1.5);
  }
  overdrive.curve = curve;
  overdrive.oversample = "2x";
  master.connect(overdrive);
  overdrive.connect(ctx.destination);
}

// ── DRUM SOUND ──
function playDrumSound(pad) {
  const ctx = getAudioContext();
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = pad.wave;
  osc.frequency.setValueAtTime(pad.freq, ctx.currentTime);

  if (pad.name === "Kick") {
    osc.frequency.exponentialRampToValueAtTime(30, ctx.currentTime + 0.1);
  }

  if (["Hi-Hat", "Open HH", "Crash", "Ride"].includes(pad.name)) {
    const noise = ctx.createOscillator();
    const noiseGain = ctx.createGain();
    noise.type = "sawtooth";
    noise.frequency.setValueAtTime(pad.freq * 2.5, ctx.currentTime);
    noise.frequency.exponentialRampToValueAtTime(pad.freq * 0.5, ctx.currentTime + pad.decay);
    noiseGain.gain.setValueAtTime(0.08, ctx.currentTime);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + pad.decay);
    noise.connect(noiseGain);
    noiseGain.connect(ctx.destination);
    noise.start();
    noise.stop(ctx.currentTime + pad.decay);
  }

  gain.gain.setValueAtTime(0.5, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + pad.decay);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start();
  osc.stop(ctx.currentTime + pad.decay);
}

// ── GUITAR CHORD SOUND ──
function playGuitarChord(chord) {
  const ctx = getAudioContext();
  chord.notes.forEach((freq, i) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const filter = ctx.createBiquadFilter();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(1500, ctx.currentTime);
    filter.Q.setValueAtTime(0.7, ctx.currentTime);
    const startTime = ctx.currentTime + i * 0.025;
    gain.gain.setValueAtTime(0, startTime);
    gain.gain.linearRampToValueAtTime(0.18, startTime + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.06, startTime + 0.8);
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + 2.0);
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    osc.start(startTime);
    osc.stop(startTime + 2.0);
  });
}

// ============ UI BUILDING ============

const activeKeys = new Set();
const soundColors = {
  rhodes: "#f59e0b",
  piano: "#6366f1",
  synth: "#06b6d4",
  organ: "#ef4444",
};

// ── Build Piano UI ──
function buildPiano() {
  const whiteKeysContainer = document.getElementById("white-keys");
  const blackKeysContainer = document.getElementById("black-keys");
  const octaveMarkers = document.getElementById("octave-markers");

  const whiteKeys = PIANO_KEYS.filter((k) => k.type === "white");
  const blackKeys = PIANO_KEYS.filter((k) => k.type === "black");
  const totalWhite = whiteKeys.length;

  // Octave markers
  whiteKeys.forEach((k, i) => {
    if (k.note.startsWith("C") && !k.note.includes("#")) {
      const marker = document.createElement("span");
      marker.className = "octave-marker";
      marker.textContent = k.note;
      marker.style.left = `${(i / totalWhite) * 100}%`;
      octaveMarkers.appendChild(marker);
    }
  });

  // White keys
  whiteKeys.forEach((k) => {
    const btn = document.createElement("button");
    btn.className = "white-key" + (k.note === "C4" ? " middle-c" : "");
    btn.dataset.note = k.note;
    btn.style.width = `${100 / totalWhite}%`;
    if (k.key) {
      const label = document.createElement("span");
      label.className = "key-label";
      label.textContent = k.key;
      btn.appendChild(label);
    }
    btn.addEventListener("mousedown", () => pressKey(k));
    btn.addEventListener("mouseup", () => releaseKey(k));
    btn.addEventListener("mouseleave", () => { if (activeKeys.has(k.note)) releaseKey(k); });
    whiteKeysContainer.appendChild(btn);
  });

  // Black keys
  blackKeys.forEach((bk) => {
    const fullIndex = PIANO_KEYS.indexOf(bk);
    const whitesBefore = PIANO_KEYS.slice(0, fullIndex).filter((k) => k.type === "white").length;
    const widthPct = (0.65 / totalWhite) * 100;
    const leftPct = (whitesBefore / totalWhite) * 100;

    const btn = document.createElement("button");
    btn.className = "black-key";
    btn.dataset.note = bk.note;
    btn.style.left = `${leftPct - widthPct / 2}%`;
    btn.style.width = `${widthPct}%`;
    if (bk.key) {
      const label = document.createElement("span");
      label.className = "key-label";
      label.textContent = bk.key;
      btn.appendChild(label);
    }
    btn.addEventListener("mousedown", (e) => { e.stopPropagation(); pressKey(bk); });
    btn.addEventListener("mouseup", (e) => { e.stopPropagation(); releaseKey(bk); });
    btn.addEventListener("mouseleave", () => { if (activeKeys.has(bk.note)) releaseKey(bk); });
    blackKeysContainer.appendChild(btn);
  });
}

function pressKey(k) {
  activeKeys.add(k.note);
  const ctx = getAudioContext();
  playKeyboardNote(ctx, k.freq, currentPianoSound, 0.7);
  updatePianoVisuals();
}

function releaseKey(k) {
  activeKeys.delete(k.note);
  updatePianoVisuals();
}

function updatePianoVisuals() {
  const color = soundColors[currentPianoSound];
  document.querySelectorAll(".white-key, .black-key").forEach((el) => {
    const note = el.dataset.note;
    if (activeKeys.has(note)) {
      el.classList.add("active");
      el.style.setProperty("--active-light", color + "40");
      el.style.setProperty("--active-dark", color + "70");
    } else {
      el.classList.remove("active");
    }
  });
}

// ── Build Drums UI ──
function buildDrums() {
  const grid = document.getElementById("drum-grid");
  DRUM_PADS.forEach((pad) => {
    const btn = document.createElement("button");
    btn.className = "drum-pad";
    btn.dataset.key = pad.key;
    btn.style.backgroundColor = pad.color;
    btn.style.boxShadow = `0 4px 12px ${pad.color}40`;
    btn.innerHTML = `
      <span class="pad-name">${pad.name}</span>
      <span class="pad-key">${pad.key}</span>
    `;
    btn.addEventListener("mousedown", () => triggerDrum(pad));
    grid.appendChild(btn);
  });
}

function triggerDrum(pad) {
  playDrumSound(pad);
  const el = document.querySelector(`.drum-pad[data-key="${pad.key}"]`);
  if (el) {
    el.classList.add("active");
    el.style.boxShadow = `0 0 24px ${pad.color}80, inset 0 0 20px rgba(255,255,255,0.15)`;
    setTimeout(() => {
      el.classList.remove("active");
      el.style.boxShadow = `0 4px 12px ${pad.color}40`;
    }, 150);
  }
}

// ── Build Guitar UI ──
function buildGuitar() {
  // Position strings
  for (let i = 0; i < 6; i++) {
    const str = document.getElementById(`g-string-${i}`);
    str.style.top = `${20 + i * 16}%`;
  }

  const grid = document.getElementById("chord-grid");
  GUITAR_CHORDS.forEach((chord) => {
    const btn = document.createElement("button");
    btn.className = "chord-btn";
    btn.dataset.key = chord.key;
    btn.style.backgroundColor = chord.color;
    btn.style.boxShadow = `0 4px 12px ${chord.color}30`;
    btn.innerHTML = `
      <span class="chord-name">${chord.name}</span>
      <span class="chord-key">${chord.key}</span>
    `;
    btn.addEventListener("mousedown", () => triggerChord(chord));
    grid.appendChild(btn);
  });
}

let chordTimeout = null;
function triggerChord(chord) {
  playGuitarChord(chord);

  // Vibrate strings
  for (let i = 0; i < 6; i++) {
    document.getElementById(`g-string-${i}`).classList.add("vibrating");
  }

  // Highlight chord button
  document.querySelectorAll(".chord-btn").forEach((el) => {
    if (el.dataset.key === chord.key) {
      el.classList.add("active");
      el.style.boxShadow = `0 0 20px ${chord.color}80`;
    }
  });

  if (chordTimeout) clearTimeout(chordTimeout);
  chordTimeout = setTimeout(() => {
    for (let i = 0; i < 6; i++) {
      document.getElementById(`g-string-${i}`).classList.remove("vibrating");
    }
    document.querySelectorAll(".chord-btn").forEach((el) => {
      el.classList.remove("active");
      const c = GUITAR_CHORDS.find((ch) => ch.key === el.dataset.key);
      if (c) el.style.boxShadow = `0 4px 12px ${c.color}30`;
    });
  }, 400);
}

// ============ TAB SWITCHING ============

let currentInstrument = "piano";

function switchTab(instrument) {
  currentInstrument = instrument;
  document.querySelectorAll(".tab").forEach((t) => t.classList.toggle("active", t.dataset.instrument === instrument));
  document.getElementById("piano-panel").classList.toggle("hidden", instrument !== "piano");
  document.getElementById("drums-panel").classList.toggle("hidden", instrument !== "drums");
  document.getElementById("guitar-panel").classList.toggle("hidden", instrument !== "guitar");
}

// ============ KEYBOARD HANDLER ============

window.addEventListener("keydown", (e) => {
  if (e.repeat) return;

  if (currentInstrument === "piano") {
    const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    const pianoKey = PIANO_KEYS.find((k) => k.key === key && k.key !== "");
    if (pianoKey) {
      e.preventDefault();
      pressKey(pianoKey);
    }
  } else if (currentInstrument === "drums") {
    const key = e.key.toLowerCase();
    const pad = DRUM_PADS.find((p) => p.key === key);
    if (pad) {
      e.preventDefault();
      triggerDrum(pad);
    }
  } else if (currentInstrument === "guitar") {
    const key = e.key.toLowerCase();
    const chord = GUITAR_CHORDS.find((c) => c.key === key);
    if (chord) {
      e.preventDefault();
      triggerChord(chord);
    }
  }
});

window.addEventListener("keyup", (e) => {
  if (currentInstrument === "piano") {
    const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    const pianoKey = PIANO_KEYS.find((k) => k.key === key && k.key !== "");
    if (pianoKey) {
      e.preventDefault();
      releaseKey(pianoKey);
    }
  }
});

// ============ INIT ============

document.addEventListener("DOMContentLoaded", () => {
  buildPiano();
  buildDrums();
  buildGuitar();

  // Tab clicks
  document.querySelectorAll(".tab").forEach((tab) => {
    tab.addEventListener("click", () => switchTab(tab.dataset.instrument));
  });

  // Sound selector clicks
  document.querySelectorAll(".sound-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      currentPianoSound = btn.dataset.sound;
      document.querySelectorAll(".sound-btn").forEach((b) => b.classList.toggle("active", b.dataset.sound === currentPianoSound));
    });
  });
});
