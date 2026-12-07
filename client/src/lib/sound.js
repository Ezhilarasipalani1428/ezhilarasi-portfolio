/**
 * Original, synthesised interface sounds (no sample files, no licensing).
 * Everything is generated with the Web Audio API and only ever starts after
 * a real user gesture.
 */

const STORAGE_KEY = 'ezhil.portfolio.muted';

let ctx = null;
let master = null;
let muted = readMuted();

function readMuted() {
  try {
    return window.sessionStorage.getItem(STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

function writeMuted(value) {
  try {
    window.sessionStorage.setItem(STORAGE_KEY, value ? '1' : '0');
  } catch {
    /* private mode - ignore */
  }
}

function ensureContext() {
  if (typeof window === 'undefined') return null;
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return null;

  if (!ctx) {
    ctx = new Ctx();
    master = ctx.createGain();
    master.gain.value = 0.5;
    master.connect(ctx.destination);
  }
  if (ctx.state === 'suspended') {
    ctx.resume().catch(() => {});
  }
  return ctx;
}

let noise = null;
function noiseBuffer(audio) {
  if (noise) return noise;
  const length = Math.floor(audio.sampleRate * 0.25);
  const buffer = audio.createBuffer(1, length, audio.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i += 1) {
    data[i] = (Math.random() * 2 - 1) * (1 - i / length);
  }
  noise = buffer;
  return buffer;
}

export function isMuted() {
  return muted;
}

export function setMuted(value) {
  muted = Boolean(value);
  writeMuted(muted);
  if (muted && master) master.gain.value = 0;
  if (!muted && master) master.gain.value = 0.5;
  return muted;
}

export function toggleMuted() {
  return setMuted(!muted);
}

function guard() {
  if (muted) return null;
  const audio = ensureContext();
  if (!audio) return null;
  if (master && master.gain.value === 0) master.gain.value = 0.5;
  return audio;
}

/** The main "mechanical click" heard when a frame is selected. */
export function playClick() {
  const audio = guard();
  if (!audio) return;
  const now = audio.currentTime;

  // sharp transient
  const snap = audio.createBufferSource();
  snap.buffer = noiseBuffer(audio);
  const snapFilter = audio.createBiquadFilter();
  snapFilter.type = 'bandpass';
  snapFilter.frequency.value = 2600;
  snapFilter.Q.value = 1.1;
  const snapGain = audio.createGain();
  snapGain.gain.setValueAtTime(0.0001, now);
  snapGain.gain.exponentialRampToValueAtTime(0.42, now + 0.004);
  snapGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.055);
  snap.connect(snapFilter).connect(snapGain).connect(master);
  snap.start(now);
  snap.stop(now + 0.09);

  // mechanical body
  const body = audio.createOscillator();
  body.type = 'triangle';
  body.frequency.setValueAtTime(320, now);
  body.frequency.exponentialRampToValueAtTime(120, now + 0.07);
  const bodyGain = audio.createGain();
  bodyGain.gain.setValueAtTime(0.0001, now);
  bodyGain.gain.exponentialRampToValueAtTime(0.22, now + 0.006);
  bodyGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.1);
  body.connect(bodyGain).connect(master);
  body.start(now);
  body.stop(now + 0.12);
}

/** Very quiet tick for hover / keyboard movement. */
export function playTick() {
  const audio = guard();
  if (!audio) return;
  const now = audio.currentTime;
  const osc = audio.createOscillator();
  osc.type = 'square';
  osc.frequency.value = 1850;
  const gain = audio.createGain();
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(0.05, now + 0.003);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.032);
  osc.connect(gain).connect(master);
  osc.start(now);
  osc.stop(now + 0.05);
}

/** Airy sweep while the orbit is dragged or animated across a frame. */
export function playWhoosh(intensity = 1) {
  const audio = guard();
  if (!audio) return;
  const now = audio.currentTime;
  const src = audio.createBufferSource();
  src.buffer = noiseBuffer(audio);
  src.playbackRate.value = 0.7;
  const filter = audio.createBiquadFilter();
  filter.type = 'bandpass';
  filter.Q.value = 2.4;
  filter.frequency.setValueAtTime(420, now);
  filter.frequency.exponentialRampToValueAtTime(1500, now + 0.16);
  const gain = audio.createGain();
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(0.06 * Math.min(1.6, intensity), now + 0.05);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.3);
  src.connect(filter).connect(gain).connect(master);
  src.start(now);
  src.stop(now + 0.34);
}

/** Confirmation tone for successful interactions (contact form, admin save). */
export function playConfirm() {
  const audio = guard();
  if (!audio) return;
  const now = audio.currentTime;
  [660, 990].forEach((freq, i) => {
    const osc = audio.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = freq;
    const gain = audio.createGain();
    const start = now + i * 0.07;
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(0.11, start + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.24);
    osc.connect(gain).connect(master);
    osc.start(start);
    osc.stop(start + 0.3);
  });
}

/** Soft low tone for errors. */
export function playError() {
  const audio = guard();
  if (!audio) return;
  const now = audio.currentTime;
  const osc = audio.createOscillator();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(220, now);
  osc.frequency.exponentialRampToValueAtTime(140, now + 0.18);
  const gain = audio.createGain();
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(0.13, now + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);
  osc.connect(gain).connect(master);
  osc.start(now);
  osc.stop(now + 0.3);
}
