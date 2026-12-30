/**
 * Web Audio API sound effects synthesizer (zero external audio dependencies).
 * Menghasilkan efek suara halus ala board game fisik: dadu, langkah pion, koin, kartu, cap terjual, penjara, giliran, kemenangan.
 */

let audioCtx = null;

function getAudioContext() {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (Ctx) audioCtx = new Ctx();
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone({ freq = 440, endFreq = null, duration = 0.12, type = 'sine', volume = 0.12, delay = 0 }) {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  if (endFreq !== null) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
  }

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(volume, now + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export const soundFX = {
  diceRoll(muted) {
    if (muted) return;
    // Ketukan kayu dadu berguling
    const times = [0, 0.08, 0.16, 0.25, 0.36, 0.49, 0.64, 0.8];
    times.forEach((t, i) => {
      playTone({
        freq: 260 + ((i * 73) % 210),
        endFreq: 130,
        duration: 0.055,
        type: 'triangle',
        volume: 0.09,
        delay: t,
      });
    });
  },

  tokenHop(muted, stepIdx = 0) {
    if (muted) return;
    playTone({
      freq: 360 + (stepIdx % 5) * 35,
      endFreq: 210,
      duration: 0.065,
      type: 'sine',
      volume: 0.1,
    });
  },

  coin(muted, positive = true) {
    if (muted) return;
    if (positive) {
      playTone({ freq: 880, duration: 0.11, type: 'sine', volume: 0.11, delay: 0 });
      playTone({ freq: 1318.5, duration: 0.18, type: 'sine', volume: 0.11, delay: 0.07 });
    } else {
      playTone({ freq: 620, endFreq: 420, duration: 0.12, type: 'triangle', volume: 0.1, delay: 0 });
      playTone({ freq: 440, endFreq: 310, duration: 0.15, type: 'triangle', volume: 0.09, delay: 0.08 });
    }
  },

  cardFlip(muted) {
    if (muted) return;
    playTone({ freq: 320, endFreq: 680, duration: 0.14, type: 'sine', volume: 0.08, delay: 0 });
    playTone({ freq: 740, duration: 0.14, type: 'triangle', volume: 0.07, delay: 0.12 });
  },

  soldStamp(muted) {
    if (muted) return;
    playTone({ freq: 150, endFreq: 65, duration: 0.14, type: 'square', volume: 0.11, delay: 0 });
    playTone({ freq: 523.25, duration: 0.14, type: 'triangle', volume: 0.1, delay: 0.09 });
    playTone({ freq: 659.25, duration: 0.22, type: 'triangle', volume: 0.1, delay: 0.17 });
  },

  jailSlam(muted) {
    if (muted) return;
    playTone({ freq: 210, endFreq: 75, duration: 0.25, type: 'sawtooth', volume: 0.11, delay: 0 });
    playTone({ freq: 420, endFreq: 190, duration: 0.22, type: 'square', volume: 0.06, delay: 0.04 });
    playTone({ freq: 140, endFreq: 60, duration: 0.28, type: 'triangle', volume: 0.12, delay: 0.14 });
  },

  turnBanner(muted) {
    if (muted) return;
    // Nada lembut bernuansa gamelan
    playTone({ freq: 587.33, duration: 0.14, type: 'sine', volume: 0.08, delay: 0 });
    playTone({ freq: 783.99, duration: 0.2, type: 'sine', volume: 0.08, delay: 0.09 });
  },

  victory(muted) {
    if (muted) return;
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    notes.forEach((freq, i) => {
      playTone({ freq, duration: 0.24, type: 'triangle', volume: 0.11, delay: i * 0.1 });
    });
  },

  doubleSpark(muted) {
    if (muted) return;
    const notes = [659.25, 880, 1174.66];
    notes.forEach((freq, i) => {
      playTone({ freq, duration: 0.16, type: 'sine', volume: 0.1, delay: i * 0.06 });
    });
  },
};

/**
 * Musik latar lembut bernuansa Gamelan Slendro (pentatonis Nusantara).
 * Menggunakan Web Audio API sehingga ringan & bisa dimatikan kapan saja.
 */
let bgmTimer = null;
let bgmStep = 0;
// Tangga nada Slendro lembut (C4, D4, E4, G4, A4, C5)
const SLENDRO_MELODY = [261.63, 329.63, 392.0, 440.0, 392.0, 329.63, 293.66, 392.0, 523.25, 440.0, 392.0, 293.66];
const GONG_FREQS = [130.81, 146.83];

export function startGamelanBGM() {
  if (bgmTimer || typeof window === 'undefined') return;
  bgmTimer = setInterval(() => {
    const freq = SLENDRO_MELODY[bgmStep % SLENDRO_MELODY.length];
    playTone({
      freq,
      duration: 0.85,
      type: 'sine',
      volume: 0.032,
    });
    // Aksen kenong/gong lembut tiap 4 ketukan
    if (bgmStep % 4 === 0) {
      playTone({
        freq: GONG_FREQS[(bgmStep / 4) % GONG_FREQS.length],
        duration: 1.4,
        type: 'triangle',
        volume: 0.025,
      });
    }
    bgmStep += 1;
  }, 680);
}

export function stopGamelanBGM() {
  if (bgmTimer) {
    clearInterval(bgmTimer);
    bgmTimer = null;
  }
}
