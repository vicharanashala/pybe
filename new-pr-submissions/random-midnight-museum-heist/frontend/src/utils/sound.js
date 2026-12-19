// Procedural Web Audio API sound effects & optional stealth ambience.
// No external audio files required, zero autoplay on load.

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.ambienceEnabled = false;
    this.ambienceNodes = null;
  }

  _ensureCtx() {
    if (this.muted) return null;
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  setMuted(muted) {
    this.muted = muted;
    if (muted) {
      this.stopAmbience();
    }
  }

  toggleAmbience() {
    if (this.ambienceEnabled) {
      this.stopAmbience();
      return false;
    }
    if (this.muted) return false;
    const ctx = this._ensureCtx();
    if (!ctx) return false;

    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc1.type = 'sine';
    osc1.frequency.value = 55; // low stealth sub-bass
    osc2.type = 'triangle';
    osc2.frequency.value = 82.4;

    filter.type = 'lowpass';
    filter.frequency.value = 220;

    gain.gain.value = 0.028;

    osc1.connect(filter);
    osc2.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    osc1.start();
    osc2.start();
    this.ambienceNodes = { osc1, osc2, gain };
    this.ambienceEnabled = true;
    return true;
  }

  stopAmbience() {
    if (this.ambienceNodes) {
      try {
        this.ambienceNodes.osc1.stop();
        this.ambienceNodes.osc2.stop();
        this.ambienceNodes.gain.disconnect();
      } catch {
        // ignore cleanup errors
      }
      this.ambienceNodes = null;
    }
    this.ambienceEnabled = false;
  }

  _tone(freq, duration, type = 'sine', volume = 0.08, delay = 0) {
    const ctx = this._ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playClick() {
    this._tone(640, 0.06, 'triangle', 0.05);
  }

  playUnlock() {
    this._tone(523.25, 0.12, 'sine', 0.08, 0);
    this._tone(659.25, 0.12, 'sine', 0.08, 0.08);
    this._tone(783.99, 0.18, 'triangle', 0.09, 0.16);
    this._tone(1046.5, 0.28, 'sine', 0.09, 0.25);
  }

  playSuccess() {
    this._tone(587.33, 0.11, 'triangle', 0.08, 0);
    this._tone(880, 0.24, 'sine', 0.09, 0.1);
  }

  playError() {
    this._tone(220, 0.14, 'sawtooth', 0.06, 0);
    this._tone(175, 0.2, 'sawtooth', 0.06, 0.11);
  }

  playAlarm() {
    this._tone(440, 0.16, 'sawtooth', 0.07, 0);
    this._tone(311, 0.18, 'sawtooth', 0.07, 0.16);
    this._tone(440, 0.16, 'sawtooth', 0.07, 0.34);
  }

  playKeyReveal() {
    this._tone(440, 0.12, 'sine', 0.07, 0);
    this._tone(554.37, 0.12, 'sine', 0.07, 0.09);
    this._tone(659.25, 0.14, 'sine', 0.08, 0.18);
    this._tone(1108.73, 0.32, 'triangle', 0.08, 0.28);
  }

  playDiamond() {
    [659.25, 783.99, 987.77, 1318.51].forEach((f, i) => {
      this._tone(f, 0.26, 'sine', 0.08, i * 0.09);
    });
  }

  playMissionComplete() {
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.51];
    notes.forEach((f, i) => {
      this._tone(f, 0.3, 'triangle', 0.09, i * 0.11);
    });
  }
}

export const sound = new SoundEngine();
