/**
 * Romantic Music Box Synthesizer (Web Audio API)
 * Menghasilkan melodi kotak musik lembut "Happy Birthday" + harmoni romantis
 * tanpa bergantung pada file audio eksternal.
 */

const NOTE_FREQ = {
  C4: 261.63,
  D4: 293.66,
  E4: 329.63,
  F4: 349.23,
  G4: 392.0,
  A4: 440.0,
  Bb4: 466.16,
  B4: 493.88,
  C5: 523.25,
  D5: 587.33,
  E5: 659.25,
  F5: 698.46,
  G5: 783.99,
  A5: 880.0,
  C3: 130.81,
  F3: 174.61,
  G3: 196.0,
  A3: 220.0,
  Bb3: 233.08,
};

// Melodi "Happy Birthday" dalam kunci F Mayor (hangat & romantis)
const MELODY = [
  // "Happy birthday to you"
  { note: 'C4', dur: 0.45, chord: ['F3', 'A3', 'C4'] },
  { note: 'C4', dur: 0.35 },
  { note: 'D4', dur: 0.75, chord: ['F3', 'A3', 'C4'] },
  { note: 'C4', dur: 0.75 },
  { note: 'F4', dur: 0.75, chord: ['F3', 'A3', 'C4'] },
  { note: 'E4', dur: 1.35, chord: ['C3', 'G3', 'Bb3'] },

  // "Happy birthday to you"
  { note: 'C4', dur: 0.45 },
  { note: 'C4', dur: 0.35 },
  { note: 'D4', dur: 0.75, chord: ['C3', 'G3', 'Bb3'] },
  { note: 'C4', dur: 0.75 },
  { note: 'G4', dur: 0.75, chord: ['C3', 'G3', 'Bb3'] },
  { note: 'F4', dur: 1.35, chord: ['F3', 'A3', 'C4'] },

  // "Happy birthday dear sayang..."
  { note: 'C4', dur: 0.45 },
  { note: 'C4', dur: 0.35 },
  { note: 'C5', dur: 0.8, chord: ['F3', 'A3', 'C4'] },
  { note: 'A4', dur: 0.75 },
  { note: 'F4', dur: 0.75, chord: ['Bb3', 'D4', 'F4'] },
  { note: 'E4', dur: 0.75 },
  { note: 'D4', dur: 1.25, chord: ['Bb3', 'D4', 'F4'] },

  // "Happy birthday to you"
  { note: 'Bb4', dur: 0.45, chord: ['Bb3', 'D4', 'F4'] },
  { note: 'Bb4', dur: 0.35 },
  { note: 'A4', dur: 0.8, chord: ['F3', 'A3', 'C4'] },
  { note: 'F4', dur: 0.75, chord: ['C3', 'G3', 'Bb3'] },
  { note: 'G4', dur: 0.8, chord: ['C3', 'G3', 'Bb3'] },
  { note: 'F4', dur: 1.8, chord: ['F3', 'A3', 'C4'] },
];

export class RomanticMusicBox {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.isPlaying = false;
    this.timerId = null;
    this.noteIndex = 0;
  }

  _ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.28;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  _playBellNote(freq, startTime, duration, volume = 0.35) {
    if (!this.ctx || !freq) return;

    const osc = this.ctx.createOscillator();
    const overtone = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const overtoneGain = this.ctx.createGain();

    // Nada utama music-box yang jernih
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, startTime);

    // Overtone lembut (2x frekuensi) agar terdengar seperti celesta / kotak musik
    overtone.type = 'triangle';
    overtone.frequency.setValueAtTime(freq * 2, startTime);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.exponentialRampToValueAtTime(volume, startTime + 0.018);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration * 1.9);

    overtoneGain.gain.setValueAtTime(0.0001, startTime);
    overtoneGain.gain.exponentialRampToValueAtTime(volume * 0.16, startTime + 0.01);
    overtoneGain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration * 0.7);

    osc.connect(gain);
    overtone.connect(overtoneGain);
    overtoneGain.connect(gain);
    gain.connect(this.masterGain);

    osc.start(startTime);
    overtone.start(startTime);
    osc.stop(startTime + duration * 2.0);
    overtone.stop(startTime + duration * 0.9);
  }

  _playPadChord(notes, startTime, duration) {
    if (!this.ctx || !notes) return;
    notes.forEach((n) => {
      const freq = NOTE_FREQ[n];
      if (!freq) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, startTime);

      gain.gain.setValueAtTime(0.0001, startTime);
      gain.gain.linearRampToValueAtTime(0.06, startTime + 0.35);
      gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration + 1.4);

      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(startTime);
      osc.stop(startTime + duration + 1.5);
    });
  }

  _scheduleNext() {
    if (!this.isPlaying || !this.ctx) return;

    const item = MELODY[this.noteIndex];
    const now = this.ctx.currentTime + 0.04;

    // Mainkan melodi satu oktaf lebih tinggi agar terasa dreamy seperti kotak musik
    this._playBellNote(NOTE_FREQ[item.note] * 2, now, item.dur, 0.28);
    if (item.chord) {
      this._playPadChord(item.chord, now, item.dur * 2.2);
    }

    this.noteIndex = (this.noteIndex + 1) % MELODY.length;
    const delayMs = item.dur * 1000 * (this.noteIndex === 0 ? 1.5 : 1);
    this.timerId = window.setTimeout(() => this._scheduleNext(), delayMs);
  }

  start() {
    this._ensureContext();
    if (this.isPlaying) return;
    this.isPlaying = true;
    this._scheduleNext();
  }

  stop() {
    this.isPlaying = false;
    if (this.timerId) {
      clearTimeout(this.timerId);
      this.timerId = null;
    }
  }

  toggle() {
    if (this.isPlaying) {
      this.stop();
      return false;
    } else {
      this.start();
      return true;
    }
  }

  playSparkleChime() {
    this._ensureContext();
    const now = this.ctx.currentTime + 0.01;
    const arpeggio = ['F5', 'A5', 'C5', 'G5'];
    arpeggio.forEach((n, idx) => {
      const freq = NOTE_FREQ[n] * (idx === 2 ? 2 : 1);
      this._playBellNote(freq, now + idx * 0.075, 0.9, 0.22);
    });
  }

  playWishCelebration() {
    this._ensureContext();
    const now = this.ctx.currentTime + 0.02;
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    notes.forEach((freq, i) => {
      this._playBellNote(freq, now + i * 0.085, 1.3, 0.25);
    });
  }
}
