// Koi Pond — Spot the Difference: sound effects.
// One job: every sound the game makes, synthesized live with WebAudio.
// No audio file is loaded; the context is created lazily on the first user
// gesture so browsers allow it.

let audioContext = null;
let masterGain = null;

/** Creates (or returns) the shared AudioContext and master gain. */
function ensureContext() {
  if (audioContext) return audioContext;
  const Ctor = window.AudioContext || window.webkitAudioContext;
  if (!Ctor) return null;
  audioContext = new Ctor();
  masterGain = audioContext.createGain();
  masterGain.gain.value = 0.25;
  masterGain.connect(audioContext.destination);
  return audioContext;
}

/** Unlocks audio on the first pointer or key gesture. Safe to call often. */
export function unlockAudio() {
  const ctx = ensureContext();
  if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
}

/**
 * Plays one sine/triangle note: `freq` in Hz, `at` seconds from now,
 * `duration` seconds, `volume` 0..1, `type` an oscillator type.
 */
function note(freq, at, duration, volume, type = 'sine') {
  const ctx = ensureContext();
  if (!ctx || !masterGain) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  const start = ctx.currentTime + at;
  gain.gain.setValueAtTime(0, start);
  gain.gain.linearRampToValueAtTime(volume, start + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.001, start + duration);
  osc.connect(gain);
  gain.connect(masterGain);
  osc.start(start);
  osc.stop(start + duration + 0.05);
}

/** A satisfying two-note chime when a difference is found. */
export function playCorrect() {
  note(660, 0, 0.18, 0.9, 'sine');
  note(990, 0.09, 0.28, 0.9, 'sine');
  note(1320, 0.18, 0.3, 0.5, 'triangle');
}

/** A low buzz when the click hits nothing. */
export function playWrong() {
  note(160, 0, 0.22, 0.7, 'sawtooth');
  note(110, 0.05, 0.25, 0.6, 'sawtooth');
}

/** A soft pluck when a hint is spent. */
export function playHint() {
  note(880, 0, 0.2, 0.6, 'triangle');
  note(1174, 0.08, 0.25, 0.5, 'triangle');
}

/** A short click for buttons and level selection. */
export function playClick() {
  note(520, 0, 0.08, 0.5, 'triangle');
}

/** A happy arpeggio when a level (or the whole game) is finished. */
export function playFanfare() {
  const notes = [523, 659, 784, 1046, 784, 1046, 1318];
  notes.forEach((freq, i) => note(freq, i * 0.11, 0.3, 0.8, 'triangle'));
  note(262, 0, 0.9, 0.3, 'sine');
}
