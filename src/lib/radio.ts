import { get, set } from "./store";

/**
 * Radio kecil yang musiknya dibuat langsung di browser: akor lembut, petikan acak, dan desis pelan.
 * Tidak ada berkas suara yang diunduh.
 */
const CHORDS = [[50, 57, 61, 64, 66], [47, 54, 57, 62, 66], [43, 50, 54, 59, 62], [45, 52, 57, 59, 64]];
const LEAD = [66, 69, 71, 74, 76, 78, 81];
const BAR = 5.2;
const hz = (n: number) => 440 * 2 ** ((n - 69) / 12);

let audio: AudioContext | null = null;
let master: GainNode;
let tone: BiquadFilterNode;
let echo: DelayNode;
let timer = 0;
let bar = 0;
let due = 0;

function setup() {
  audio = new AudioContext();
  master = new GainNode(audio, { gain: 0 });
  const squash = new DynamicsCompressorNode(audio, { threshold: -20, ratio: 3 });
  tone = new BiquadFilterNode(audio, { type: "lowpass", frequency: 1500, Q: 0.4 });
  echo = new DelayNode(audio, { delayTime: 0.39, maxDelayTime: 1 });
  const again = new GainNode(audio, { gain: 0.36 });
  const wet = new GainNode(audio, { gain: 0.3 });
  tone.connect(squash);
  tone.connect(echo);
  echo.connect(again).connect(echo);
  echo.connect(wet).connect(squash);
  squash.connect(master).connect(audio.destination);
  // Desis pita
  const noise = audio.createBuffer(1, audio.sampleRate * 2, audio.sampleRate);
  const data = noise.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (Math.random() < 0.0004 ? 1 : 0.055);
  const hiss = new AudioBufferSourceNode(audio, { buffer: noise, loop: true });
  hiss.connect(new BiquadFilterNode(audio, { type: "bandpass", frequency: 3200, Q: 0.5 })).connect(new GainNode(audio, { gain: 0.1 })).connect(squash);
  hiss.start();
}
function note(n: number, at: number, length: number, level: number, type: OscillatorType, detune = 0) {
  const o = new OscillatorNode(audio!, { type, frequency: hz(n), detune });
  const g = new GainNode(audio!, { gain: 0 });
  const rise = Math.min(1.4, length * 0.3);
  g.gain.setValueAtTime(0, at);
  g.gain.linearRampToValueAtTime(level, at + (type === "sine" ? 0.012 : rise));
  g.gain.exponentialRampToValueAtTime(0.0001, at + length);
  o.connect(g).connect(tone);
  o.start(at);
  o.stop(at + length + 0.05);
}
/** Menjadwalkan bar berikutnya sedikit lebih awal, jadi tidak ada jeda. */
function plan() {
  if (!audio) return;
  while (due < audio.currentTime + 1.5) {
    const chord = CHORDS[bar % CHORDS.length];
    chord.forEach((n, i) => { note(n, due + i * 0.05, BAR + 1.6, 0.034, "triangle", i % 2 ? 5 : -5); });
    note(chord[0] - 12, due, BAR, 0.075, "sine");
    for (let s = 0; s < 8; s++) if (Math.random() < 0.46) note(LEAD[Math.floor(Math.random() * LEAD.length)], due + (s * BAR) / 8 + Math.random() * 0.03, 1.5, 0.05 + Math.random() * 0.03, "sine");
    due += BAR;
    bar++;
  }
}

export function toggleRadio(on = !get().sound) {
  if (on && !audio) setup();
  if (!audio) return;
  void audio.resume();
  clearInterval(timer);
  master.gain.cancelScheduledValues(audio.currentTime);
  master.gain.setTargetAtTime(on ? 0.62 : 0, audio.currentTime, on ? 0.7 : 0.25);
  if (on) {
    due = Math.max(due, audio.currentTime + 0.08);
    plan();
    timer = window.setInterval(plan, 500);
  }
  set({ sound: on });
}
if (typeof document !== "undefined") document.addEventListener("visibilitychange", () => { if (audio && get().sound) void (document.hidden ? audio.suspend() : audio.resume()); });
