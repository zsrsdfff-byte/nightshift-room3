// Night Shift: Room 3 v2.0 — Cinema-Grade Medical Soundscape & Tactile Foley Engine
// Includes: Rain ambiance, SpO2-modulated ECG monitor, realistic heart/lung auscultation,
// penlight click, sticker peel rip, CPR rhythm thump & chime, continuous defib charge, and syringe flow tones!

class MedicalSoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.rainNode = null;
    this.rainGain = null;
    this.rainOn = false;
  }

  unlock() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  setMuted(m) {
    this.muted = Boolean(m);
    if (this.rainGain && this.ctx) {
      this.rainGain.gain.setTargetAtTime(this.muted || !this.rainOn ? 0 : 0.042, this.ctx.currentTime, 0.15);
    }
  }

  toggleRain(forceState = null) {
    const ctx = this.unlock();
    if (!ctx) return false;
    this.rainOn = forceState !== null ? forceState : !this.rainOn;
    if (this.rainOn && !this.rainNode) {
      const dur = 3;
      const buf = ctx.createBuffer(1, ctx.sampleRate * dur, ctx.sampleRate);
      const data = buf.getChannelData(0);
      let last = 0;
      for (let i = 0; i < data.length; i++) {
        const white = Math.random() * 2 - 1;
        last = (last + 0.045 * white) / 1.045;
        data[i] = last * 3.1;
      }
      const src = ctx.createBufferSource();
      src.buffer = buf;
      src.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 920;
      filter.Q.value = 0.7;

      const gain = ctx.createGain();
      gain.gain.value = 0;

      src.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      src.start();

      this.rainNode = src;
      this.rainGain = gain;
    }
    if (this.rainGain) {
      this.rainGain.gain.setTargetAtTime(this.rainOn && !this.muted ? 0.04 : 0, ctx.currentTime, 0.25);
    }
    return this.rainOn;
  }

  playEcgBeep(spo2 = 98, isAlarm = false) {
    if (this.muted) return;
    const ctx = this.unlock();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    if (isAlarm) {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(1040, now);
      osc.frequency.setValueAtTime(760, now + 0.09);
      gain.gain.setValueAtTime(0.075, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.19);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.2);
      return;
    }

    const clamped = Math.max(66, Math.min(100, spo2));
    const freq = 370 + ((clamped - 66) / 34) * 520;
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.06, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.11);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.12);
  }

  /** Realistic Stethoscope Auscultation Audio (irregular PVC / clear lungs / slow brady thumps) */
  playAuscultation(pattern = 'irregular') {
    if (this.muted) return;
    const ctx = this.unlock();
    if (!ctx) return;
    const now = ctx.currentTime;

    if (pattern === 'clear_lungs') {
      // Soft filtered breath swoosh (clear vesicular breath sounds!)
      for (const offset of [0, 0.85]) {
        const len = Math.floor(ctx.sampleRate * 0.65);
        const buf = ctx.createBuffer(1, len, ctx.sampleRate);
        const ch = buf.getChannelData(0);
        for (let i = 0; i < len; i++) {
          const env = Math.sin((i / len) * Math.PI);
          ch[i] = (Math.random() * 2 - 1) * env * 0.35;
        }
        const src = ctx.createBufferSource();
        src.buffer = buf;
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.value = 540;
        bp.Q.value = 1.4;
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.14, now + offset);
        src.connect(bp); bp.connect(g); g.connect(ctx.destination);
        src.start(now + offset);
      }
      return;
    }

    // Heartbeat lub-dubs (irregular ectopic vs slow heavy brady)
    const beats = pattern === 'brady'
      ? [0, 0.24, 1.15, 1.39]
      : [0, 0.18, 0.56, 0.72, 0.94, 1.38, 1.56]; // irregular premature beat!
    beats.forEach((off, idx) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(idx % 2 === 0 ? 68 : 84, now + off);
      o.frequency.exponentialRampToValueAtTime(34, now + off + 0.11);
      g.gain.setValueAtTime(0.24, now + off);
      g.gain.exponentialRampToValueAtTime(0.001, now + off + 0.13);
      o.connect(g); g.connect(ctx.destination);
      o.start(now + off); o.stop(now + off + 0.14);
    });
  }

  /** Crisp clinical penlight click */
  playPenlightClick() {
    if (this.muted) return;
    const ctx = this.unlock();
    if (!ctx) return;
    const now = ctx.currentTime;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = 'square';
    o.frequency.setValueAtTime(1450, now);
    o.frequency.exponentialRampToValueAtTime(520, now + 0.03);
    g.gain.setValueAtTime(0.055, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.035);
    o.connect(g); g.connect(ctx.destination);
    o.start(now); o.stop(now + 0.04);
  }

  /** Tactile sticker / Post-it peel rip! */
  playStickerPeel() {
    if (this.muted) return;
    const ctx = this.unlock();
    if (!ctx) return;
    const now = ctx.currentTime;
    const len = Math.floor(ctx.sampleRate * 0.24);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      const env = Math.sin((i / len) * Math.PI);
      ch[i] = (Math.random() * 2 - 1) * env * 0.65;
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1600, now);
    bp.frequency.exponentialRampToValueAtTime(3600, now + 0.22);
    bp.Q.value = 1.6;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.14, now);
    src.connect(bp); bp.connect(g); g.connect(ctx.destination);
    src.start(now);
  }

  /** CPR rhythmic chest compression thump + optional perfect chime */
  playCprThump(perfect = true) {
    if (this.muted) return;
    const ctx = this.unlock();
    if (!ctx) return;
    const now = ctx.currentTime;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(125, now);
    o.frequency.exponentialRampToValueAtTime(42, now + 0.11);
    g.gain.setValueAtTime(0.28, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
    o.connect(g); g.connect(ctx.destination);
    o.start(now); o.stop(now + 0.13);

    if (perfect) {
      const c = ctx.createOscillator();
      const cg = ctx.createGain();
      c.type = 'triangle';
      c.frequency.setValueAtTime(784, now);
      cg.gain.setValueAtTime(0.055, now);
      cg.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
      c.connect(cg); cg.connect(ctx.destination);
      c.start(now); c.stop(now + 0.1);
    }
  }

  /** Soft syringe pressure tick / danger buzz during IV push speed control */
  playDripTick(inRedZone = false) {
    if (this.muted) return;
    const ctx = this.unlock();
    if (!ctx) return;
    const now = ctx.currentTime;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = inRedZone ? 'sawtooth' : 'sine';
    o.frequency.setValueAtTime(inRedZone ? 210 : 540, now);
    g.gain.setValueAtTime(inRedZone ? 0.07 : 0.025, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
    o.connect(g); g.connect(ctx.destination);
    o.start(now); o.stop(now + 0.08);
  }

  playPaperFlip() {
    if (this.muted) return;
    const ctx = this.unlock();
    if (!ctx) return;
    const now = ctx.currentTime;
    const len = Math.floor(ctx.sampleRate * 0.12);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      const env = Math.sin((i / len) * Math.PI);
      ch[i] = (Math.random() * 2 - 1) * env * 0.45;
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 1800;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.09, now);
    src.connect(hp); hp.connect(gain); gain.connect(ctx.destination);
    src.start(now);
  }

  playClick() {
    if (this.muted) return;
    const ctx = this.unlock();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(620, now);
    osc.frequency.exponentialRampToValueAtTime(240, now + 0.045);
    gain.gain.setValueAtTime(0.06, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
    osc.connect(gain); gain.connect(ctx.destination);
    osc.start(now); osc.stop(now + 0.055);
  }

  playConfrontSlash() {
    if (this.muted) return;
    const ctx = this.unlock();
    if (!ctx) return;
    const now = ctx.currentTime;
    const sub = ctx.createOscillator();
    const subGain = ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(155, now);
    sub.frequency.exponentialRampToValueAtTime(38, now + 0.28);
    subGain.gain.setValueAtTime(0.32, now);
    subGain.gain.exponentialRampToValueAtTime(0.001, now + 0.34);
    sub.connect(subGain); subGain.connect(ctx.destination);
    sub.start(now); sub.stop(now + 0.35);

    for (const [idx, f] of [293.66, 440, 587.33].entries()) {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'sawtooth';
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(2400, now);
      lp.frequency.exponentialRampToValueAtTime(680, now + 0.5);
      o.frequency.setValueAtTime(f, now + idx * 0.015);
      g.gain.setValueAtTime(0.085, now + idx * 0.015);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
      o.connect(lp); lp.connect(g); g.connect(ctx.destination);
      o.start(now + idx * 0.015); o.stop(now + 0.58);
    }
  }

  playPenalty() {
    if (this.muted) return;
    const ctx = this.unlock();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(165, now);
    osc.frequency.linearRampToValueAtTime(102, now + 0.26);
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 520;
    gain.gain.setValueAtTime(0.15, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
    osc.connect(lp); lp.connect(gain); gain.connect(ctx.destination);
    osc.start(now); osc.stop(now + 0.32);
  }

  playStamp() {
    if (this.muted) return;
    const ctx = this.unlock();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(190, now);
    osc.frequency.exponentialRampToValueAtTime(48, now + 0.14);
    gain.gain.setValueAtTime(0.28, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.17);
    osc.connect(gain); gain.connect(ctx.destination);
    osc.start(now); osc.stop(now + 0.18);
  }

  playDefibChargeStep(joules = 100) {
    if (this.muted) return;
    const ctx = this.unlock();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(420 + (joules / 260) * 1950, now);
    g.gain.setValueAtTime(0.045, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
    osc.connect(g); g.connect(ctx.destination);
    osc.start(now); osc.stop(now + 0.09);
  }

  playDefibShock() {
    if (this.muted) return;
    const ctx = this.unlock();
    if (!ctx) return;
    const now = ctx.currentTime;
    const sub = ctx.createOscillator();
    const g = ctx.createGain();
    sub.type = 'triangle';
    sub.frequency.setValueAtTime(185, now);
    sub.frequency.exponentialRampToValueAtTime(32, now + 0.26);
    g.gain.setValueAtTime(0.38, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
    sub.connect(g); g.connect(ctx.destination);
    sub.start(now); sub.stop(now + 0.3);
  }

  playStabilized() {
    if (this.muted) return;
    const ctx = this.unlock();
    if (!ctx) return;
    const now = ctx.currentTime;
    [329.63, 415.30, 493.88, 659.25].forEach((f, i) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(f, now + i * 0.08);
      g.gain.setValueAtTime(0.001, now + i * 0.08);
      g.gain.linearRampToValueAtTime(0.09, now + i * 0.08 + 0.03);
      g.gain.exponentialRampToValueAtTime(0.0008, now + i * 0.08 + 0.9);
      o.connect(g); g.connect(ctx.destination);
      o.start(now + i * 0.08); o.stop(now + i * 0.08 + 0.95);
    });
  }

  playHeartbeat() {
    if (this.muted) return;
    const ctx = this.unlock();
    if (!ctx) return;
    const now = ctx.currentTime;
    for (const offset of [0, 0.22]) {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(72, now + offset);
      o.frequency.exponentialRampToValueAtTime(36, now + offset + 0.14);
      g.gain.setValueAtTime(0.24, now + offset);
      g.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.16);
      o.connect(g); g.connect(ctx.destination);
      o.start(now + offset); o.stop(now + offset + 0.18);
    }
  }
}

export const sound = new MedicalSoundEngine();
