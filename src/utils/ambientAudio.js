/**
 * Studio Audio Engine — Transparent High-Fidelity MP3 BGM + Crisp Tactile UI SFX
 * - Plays the user's mastered `/audio/bgm.mp3` cleanly at full original fidelity
 *   (no destructive HPF or artificial reverb mud on the music track).
 * - Smooth fade-in/out, gentle subpage acoustic recess (2800Hz LP + lower gain),
 *   and subtle ducking on major transitions.
 * - Clean, unobtrusive tactile UI SFX + airy drag glide layered softly on top.
 */

function createCrispDragLoopBuffer(ctx) {
  const rate = ctx.sampleRate;
  const length = Math.floor(rate * 1.1);
  const buf = ctx.createBuffer(1, length, rate);
  const data = buf.getChannelData(0);
  let prev = 0;
  for (let i = 0; i < length; i++) {
    const w = Math.random() * 2 - 1;
    const high = w - prev * 0.86;
    prev = w;
    data[i] = high * 0.22;
  }
  const fade = Math.floor(rate * 0.045);
  for (let i = 0; i < fade; i++) {
    const t = i / fade;
    data[i] =
      data[i] * Math.sin(t * Math.PI * 0.5) +
      data[length - fade + i] * Math.cos(t * Math.PI * 0.5);
  }
  return buf;
}

class PortfolioAudioEngine {
  constructor() {
    this.ctx = null;
    this.bgmEl = null;
    this.bgmSource = null;
    this.bgmGain = null;
    this.bgmFilter = null;
    this.bgmDuckGain = null;
    this.sfxGain = null;
    this.analyser = null;
    this.analyserData = null;

    this.dragSource = null;
    this.dragFilter = null;
    this.dragGain = null;
    this.dragPanner = null;

    this.enabled = false;
    this.muffled = false;
    this.cooldowns = new Map();
  }

  ensureContext() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return true;
    }
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return false;

    const ctx = new AudioCtx();
    this.ctx = ctx;

    // Analyzer on final output
    this.analyser = ctx.createAnalyser();
    this.analyser.fftSize = 256;
    this.analyser.smoothingTimeConstant = 0.82;
    this.analyserData = new Uint8Array(this.analyser.frequencyBinCount);
    this.analyser.connect(ctx.destination);

    // ======================================================================
    // 1. TRANSPARENT HI-FI BGM PIPELINE (direct /audio/bgm.mp3 -> clean out)
    // ======================================================================
    this.bgmEl = new Audio('/audio/bgm.mp3');
    this.bgmEl.loop = true;
    this.bgmEl.preload = 'auto';
    this.bgmEl.crossOrigin = 'anonymous';

    this.bgmSource = ctx.createMediaElementSource(this.bgmEl);

    // Completely transparent at 20kHz on Home; softly recessed to 2800Hz on subpages
    this.bgmFilter = ctx.createBiquadFilter();
    this.bgmFilter.type = 'lowpass';
    this.bgmFilter.frequency.value = 20000;
    this.bgmFilter.Q.value = 0.5;

    this.bgmGain = ctx.createGain();
    this.bgmGain.gain.value = 0.0001;

    this.bgmDuckGain = ctx.createGain();
    this.bgmDuckGain.gain.value = 1.0;

    this.bgmSource.connect(this.bgmFilter);
    this.bgmFilter.connect(this.bgmGain);
    this.bgmGain.connect(this.bgmDuckGain);
    this.bgmDuckGain.connect(this.analyser);

    // ======================================================================
    // 2. INDEPENDENT UI & DRAG SFX BUS (decoupled from BGM volume, restored to original level)
    // ======================================================================
    this.sfxGain = ctx.createGain();
    this.sfxGain.gain.value = 0.62;
    this.sfxGain.connect(this.analyser);

    // Airy silk drag loop (subtle & crisp)
    const dragBuf = createCrispDragLoopBuffer(ctx);
    this.dragSource = ctx.createBufferSource();
    this.dragSource.buffer = dragBuf;
    this.dragSource.loop = true;

    this.dragFilter = ctx.createBiquadFilter();
    this.dragFilter.type = 'bandpass';
    this.dragFilter.frequency.value = 4600;
    this.dragFilter.Q.value = 1.2;

    this.dragGain = ctx.createGain();
    this.dragGain.gain.value = 0.0001;

    this.dragPanner = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
    this.dragSource.connect(this.dragFilter);
    if (this.dragPanner) {
      this.dragFilter.connect(this.dragPanner);
      this.dragPanner.connect(this.dragGain);
    } else {
      this.dragFilter.connect(this.dragGain);
    }
    this.dragGain.connect(this.sfxGain);
    this.dragSource.start();

    return true;
  }

  start() {
    if (!this.ensureContext()) return;
    this.enabled = true;
    const now = this.ctx.currentTime;
    // BGM volume boosted +30% independently from SFX (0.07 -> 0.091, 0.045 -> 0.059)
    const targetVol = this.muffled ? 0.059 : 0.091;
    this.bgmGain.gain.cancelScheduledValues(now);
    this.bgmGain.gain.setTargetAtTime(targetVol, now, 0.35);

    if (this.bgmEl && this.bgmEl.paused) {
      this.bgmEl.play().catch(() => {});
    }
  }

  stop() {
    this.enabled = false;
    this.updateDragVelocity(0, 0);
    if (this.ctx && this.bgmGain) {
      const now = this.ctx.currentTime;
      this.bgmGain.gain.cancelScheduledValues(now);
      this.bgmGain.gain.setTargetAtTime(0.0001, now, 0.18);
    }
    setTimeout(() => {
      if (!this.enabled && this.bgmEl && !this.bgmEl.paused) {
        this.bgmEl.pause();
      }
    }, 360);
  }

  toggle() {
    if (this.enabled) {
      this.playCue('sound-off');
      setTimeout(() => this.stop(), 90);
      return false;
    } else {
      this.start();
      this.playCue('sound-on');
      return true;
    }
  }

  setMuffled(isMuffled) {
    this.muffled = isMuffled;
    if (!this.ctx || !this.bgmFilter || !this.bgmGain) return;
    const now = this.ctx.currentTime;
    this.bgmFilter.frequency.cancelScheduledValues(now);
    this.bgmFilter.frequency.setTargetAtTime(isMuffled ? 2800 : 20000, now, 0.28);
    if (this.enabled) {
      this.bgmGain.gain.cancelScheduledValues(now);
      this.bgmGain.gain.setTargetAtTime(isMuffled ? 0.059 : 0.091, now, 0.28);
    }
  }

  duck(ms = 180) {
    if (!this.ctx || !this.bgmDuckGain || !this.enabled) return;
    const now = this.ctx.currentTime;
    this.bgmDuckGain.gain.cancelScheduledValues(now);
    this.bgmDuckGain.gain.setTargetAtTime(0.7, now, 0.02);
    this.bgmDuckGain.gain.setTargetAtTime(1.0, now + ms / 1000, 0.16);
  }

  pauseBgmForVideo() {
    if (!this.enabled || !this.ctx || !this.bgmGain) return;
    this._pausedForVideo = true;
    const now = this.ctx.currentTime;
    this.bgmGain.gain.cancelScheduledValues(now);
    this.bgmGain.gain.setTargetAtTime(0.0001, now, 0.14);
    setTimeout(() => {
      if (this._pausedForVideo && this.bgmEl && !this.bgmEl.paused) {
        this.bgmEl.pause();
      }
    }, 280);
  }

  resumeBgmAfterVideo() {
    if (!this._pausedForVideo) return;
    this._pausedForVideo = false;
    if (!this.enabled || !this.ctx || !this.bgmGain) return;
    const now = this.ctx.currentTime;
    const targetVol = this.muffled ? 0.059 : 0.091;
    this.bgmGain.gain.cancelScheduledValues(now);
    this.bgmGain.gain.setTargetAtTime(targetVol, now, 0.35);
    if (this.bgmEl && this.bgmEl.paused) {
      this.bgmEl.play().catch(() => {});
    }
  }

  getLevels() {
    if (!this.analyser || !this.analyserData || !this.enabled) {
      return { bass: 0, mid: 0, energy: 0 };
    }
    this.analyser.getByteFrequencyData(this.analyserData);
    let bass = 0;
    let mid = 0;
    for (let i = 0; i < 10; i++) bass += this.analyserData[i];
    for (let i = 10; i < 48; i++) mid += this.analyserData[i];
    return {
      bass: bass / (10 * 255),
      mid: mid / (38 * 255),
      energy: (bass + mid) / (48 * 255),
    };
  }

  updateDragVelocity(speed, panX = 0) {
    if (!this.ctx || !this.dragGain || !this.dragFilter) return;
    const now = this.ctx.currentTime;
    if (!this.enabled || speed <= 0.02) {
      this.dragGain.gain.setTargetAtTime(0.0001, now, 0.05);
      return;
    }
    const s = Math.min(1, Math.max(0, speed));
    this.dragFilter.frequency.setTargetAtTime(3600 + s * 4400, now, 0.035);
    this.dragGain.gain.setTargetAtTime(0.06 + s * 0.16, now, 0.035);
    if (this.dragPanner) {
      this.dragPanner.pan.setTargetAtTime(Math.max(-0.3, Math.min(0.3, panX * 0.3)), now, 0.04);
    }
  }

  /* ===================== CRISP TACTILE FOLEY CUES ===================== */
  canPlay(cue, cooldownMs) {
    if (!this.enabled || !this.ctx) return false;
    const now = performance.now();
    const last = this.cooldowns.get(cue) || 0;
    if (now - last < cooldownMs) return false;
    this.cooldowns.set(cue, now);
    return true;
  }

  playAirSweep({ dur = 0.2, fStart = 1800, fEnd = 5200, q = 1.4, gain = 0.08, pan = 0 }) {
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const samples = Math.floor(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, samples, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < samples; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.sin((i / samples) * Math.PI);
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.value = q;
    filter.frequency.setValueAtTime(fStart, now);
    filter.frequency.exponentialRampToValueAtTime(Math.max(400, fEnd), now + dur);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(gain, now + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    src.connect(filter);
    if (ctx.createStereoPanner) {
      const p = ctx.createStereoPanner();
      p.pan.value = Math.max(-0.35, Math.min(0.35, pan));
      filter.connect(p);
      p.connect(g);
    } else {
      filter.connect(g);
    }
    g.connect(this.sfxGain);
    src.start(now);
  }

  playCrispPing({ freqStart, freqEnd, dur = 0.036, gain = 0.08, pan = 0, delay = 0 }) {
    const ctx = this.ctx;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freqStart, now);
    if (freqEnd && freqEnd !== freqStart) {
      osc.frequency.exponentialRampToValueAtTime(freqEnd, now + dur);
    }
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(gain, now + 0.002);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    osc.connect(g);
    if (ctx.createStereoPanner) {
      const p = ctx.createStereoPanner();
      p.pan.value = Math.max(-0.35, Math.min(0.35, pan));
      g.connect(p);
      p.connect(this.sfxGain);
    } else {
      g.connect(this.sfxGain);
    }
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  playCue(name, opts = {}) {
    const pan = opts.pan || 0;
    const j = 1 + (Math.random() * 2 - 1) * 0.03;

    switch (name) {
      case 'card-focus':
        if (!this.canPlay('card-focus', 140)) return;
        this.playAirSweep({ dur: 0.015, fStart: 4800 * j, fEnd: 2900, q: 2.2, gain: 0.06, pan });
        this.playCrispPing({ freqStart: 1760 * j, freqEnd: 1280, dur: 0.02, gain: 0.036, pan });
        break;

      case 'index-step':
        if (!this.canPlay('index-step', 55)) return;
        this.playAirSweep({ dur: 0.02, fStart: 5600 * j, fEnd: 2600, q: 2.4, gain: 0.09, pan });
        this.playCrispPing({ freqStart: 2280 * j, freqEnd: 1260, dur: 0.024, gain: 0.055, pan });
        break;

      case 'drag-start':
        if (!this.canPlay('drag-start', 280)) return;
        this.playAirSweep({ dur: 0.055, fStart: 2000, fEnd: 4000, q: 1.5, gain: 0.055, pan });
        break;

      case 'drag-release':
        if (!this.canPlay('drag-release', 200)) return;
        this.playAirSweep({ dur: 0.065, fStart: 3800, fEnd: 1800, q: 1.4, gain: 0.05, pan });
        break;

      case 'gallery-glide':
        if (!this.canPlay('gallery-glide', 200)) return;
        this.duck(160);
        this.playAirSweep({ dur: 0.25, fStart: 1600, fEnd: 5800, q: 1.6, gain: 0.095, pan });
        break;

      case 'page-shift':
        if (!this.canPlay('page-shift', 170)) return;
        this.duck(180);
        this.playAirSweep({
          dur: 0.24,
          fStart: pan >= 0 ? 1400 : 5400,
          fEnd: pan >= 0 ? 5400 : 1400,
          q: 1.5,
          gain: 0.1,
          pan,
        });
        break;

      case 'work-open':
        if (!this.canPlay('work-open', 170)) return;
        this.duck(200);
        this.playAirSweep({ dur: 0.18, fStart: 2000, fEnd: 5800, q: 1.8, gain: 0.09, pan });
        break;

      case 'work-close':
        if (!this.canPlay('work-close', 170)) return;
        this.duck(170);
        this.playAirSweep({ dur: 0.16, fStart: 5400, fEnd: 1800, q: 1.7, gain: 0.085, pan });
        break;

      case 'confirm':
        if (!this.canPlay('confirm', 70)) return;
        this.playCrispPing({ freqStart: 1380 * j, freqEnd: 1820 * j, dur: 0.05, gain: 0.065, pan });
        break;

      case 'copy-success':
        if (!this.canPlay('copy-success', 120)) return;
        this.duck(140);
        this.playCrispPing({ freqStart: 1046.5, freqEnd: 1046.5, dur: 0.12, gain: 0.08, pan });
        this.playCrispPing({ freqStart: 1567.98, freqEnd: 1567.98, dur: 0.2, gain: 0.075, pan, delay: 0.06 });
        break;

      case 'sound-on':
        this.playCrispPing({ freqStart: 587.33, freqEnd: 880, dur: 0.16, gain: 0.065 });
        break;

      case 'sound-off':
        this.playCrispPing({ freqStart: 783.99, freqEnd: 440, dur: 0.11, gain: 0.06 });
        break;

      case 'enter-studio':
        this.playAirSweep({ dur: 0.26, fStart: 1800, fEnd: 5600, q: 1.5, gain: 0.085 });
        break;

      default:
        break;
    }
  }
}

export const ambientAudio = new PortfolioAudioEngine();
