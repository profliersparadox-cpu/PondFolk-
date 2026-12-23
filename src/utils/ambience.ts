// Procedural 5D spatial ambient soundscape for Pondfolk
// Zero external audio files — purely Web Audio API synthesized layers.
// Unlocks cleanly on first user interaction and respects the HUD mute toggle.

export type AmbienceMode = 'outdoor_day' | 'outdoor_dusk' | 'outdoor_night' | 'indoor_hearth' | 'indoor_quiet' | 'winter_wind';

class PondfolkAmbience {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private bedSource: AudioBufferSourceNode | null = null;
  private bedFilter: BiquadFilterNode | null = null;
  private bedGain: GainNode | null = null;
  private crackleTimer: number | null = null;
  private natureTimer: number | null = null;
  private currentMode: AmbienceMode | null = null;
  private enabled = false;
  private started = false;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const Ctx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!Ctx) return null;
      this.ctx = new Ctx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.0;
      this.masterGain.connect(this.ctx.destination);

      // 3-second pink-ish noise buffer for wind, creek, and fire base
      const sampleRate = this.ctx.sampleRate;
      const len = sampleRate * 3;
      const buf = this.ctx.createBuffer(1, len, sampleRate);
      const data = buf.getChannelData(0);
      let b0 = 0, b1 = 0, b2 = 0;
      for (let i = 0; i < len; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.997 * b0 + white * 0.029;
        b1 = 0.985 * b1 + white * 0.032;
        b2 = 0.950 * b2 + white * 0.048;
        data[i] = (b0 + b1 + b2 + white * 0.015) * 0.65;
      }
      this.noiseBuffer = buf;
    }
    return this.ctx;
  }

  public unlock() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    if (!this.started && this.noiseBuffer && this.masterGain) {
      this.started = true;
      this.bedSource = ctx.createBufferSource();
      this.bedSource.buffer = this.noiseBuffer;
      this.bedSource.loop = true;

      this.bedFilter = ctx.createBiquadFilter();
      this.bedFilter.type = 'bandpass';
      this.bedFilter.frequency.value = 380;
      this.bedFilter.Q.value = 0.9;

      this.bedGain = ctx.createGain();
      this.bedGain.gain.value = 0.0;

      this.bedSource.connect(this.bedFilter);
      this.bedFilter.connect(this.bedGain);
      this.bedGain.connect(this.masterGain);
      this.bedSource.start();

      this.scheduleCrackle();
      this.scheduleNatureChirp();
    }
  }

  public update(enabled: boolean, mode: AmbienceMode) {
    this.enabled = enabled;
    const ctx = this.ctx;
    if (!ctx || !this.masterGain || !this.bedFilter || !this.bedGain) {
      this.currentMode = mode;
      return;
    }

    if (enabled && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }

    const now = ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setTargetAtTime(enabled ? 0.22 : 0.0, now, 0.35);

    if (mode !== this.currentMode) {
      this.currentMode = mode;
      if (mode === 'outdoor_day') {
        this.bedFilter.type = 'bandpass';
        this.bedFilter.frequency.setTargetAtTime(520, now, 0.4);
        this.bedFilter.Q.setTargetAtTime(0.7, now, 0.4);
        this.bedGain.gain.setTargetAtTime(0.24, now, 0.4);
      } else if (mode === 'outdoor_dusk' || mode === 'outdoor_night') {
        this.bedFilter.type = 'lowpass';
        this.bedFilter.frequency.setTargetAtTime(340, now, 0.4);
        this.bedFilter.Q.setTargetAtTime(0.6, now, 0.4);
        this.bedGain.gain.setTargetAtTime(0.18, now, 0.4);
      } else if (mode === 'winter_wind') {
        this.bedFilter.type = 'bandpass';
        this.bedFilter.frequency.setTargetAtTime(640, now, 0.5);
        this.bedFilter.Q.setTargetAtTime(2.0, now, 0.5);
        this.bedGain.gain.setTargetAtTime(0.28, now, 0.5);
      } else if (mode === 'indoor_hearth') {
        this.bedFilter.type = 'lowpass';
        this.bedFilter.frequency.setTargetAtTime(260, now, 0.4);
        this.bedFilter.Q.setTargetAtTime(0.5, now, 0.4);
        this.bedGain.gain.setTargetAtTime(0.14, now, 0.4);
      } else {
        this.bedGain.gain.setTargetAtTime(0.06, now, 0.4);
      }
    }
  }

  private scheduleCrackle() {
    if (this.crackleTimer !== null) window.clearTimeout(this.crackleTimer);
    const delay = 220 + Math.random() * 780;
    this.crackleTimer = window.setTimeout(() => {
      if (this.enabled && this.currentMode === 'indoor_hearth' && this.ctx && this.masterGain) {
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(1600 + Math.random() * 2400, now);
        osc.frequency.exponentialRampToValueAtTime(280, now + 0.03);
        g.gain.setValueAtTime(0.0001, now);
        g.gain.linearRampToValueAtTime(0.045 + Math.random() * 0.03, now + 0.004);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.035);
        osc.connect(g);
        g.connect(this.masterGain);
        osc.start(now);
        osc.stop(now + 0.04);
      }
      this.scheduleCrackle();
    }, delay);
  }

  private scheduleNatureChirp() {
    if (this.natureTimer !== null) window.clearTimeout(this.natureTimer);
    const delay = 1800 + Math.random() * 3400;
    this.natureTimer = window.setTimeout(() => {
      if (this.enabled && this.ctx && this.masterGain) {
        const now = this.ctx.currentTime;
        if (this.currentMode === 'outdoor_day') {
          // Gentle two-note woodland bird call
          const base = 1720 + Math.random() * 780;
          [0, 0.14].forEach((offset, i) => {
            const osc = this.ctx!.createOscillator();
            const g = this.ctx!.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(base * (i === 0 ? 1 : 1.24), now + offset);
            osc.frequency.exponentialRampToValueAtTime(base * (i === 0 ? 1.18 : 0.94), now + offset + 0.1);
            g.gain.setValueAtTime(0.0001, now + offset);
            g.gain.linearRampToValueAtTime(0.032, now + offset + 0.02);
            g.gain.exponentialRampToValueAtTime(0.0001, now + offset + 0.12);
            osc.connect(g);
            g.connect(this.masterGain!);
            osc.start(now + offset);
            osc.stop(now + offset + 0.13);
          });
        } else if (this.currentMode === 'outdoor_dusk' || this.currentMode === 'outdoor_night') {
          // Soft evening cricket pulse
          const freq = 3400 + Math.random() * 500;
          [0, 0.09, 0.18].forEach((offset) => {
            const osc = this.ctx!.createOscillator();
            const g = this.ctx!.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(freq, now + offset);
            g.gain.setValueAtTime(0.0001, now + offset);
            g.gain.linearRampToValueAtTime(0.016, now + offset + 0.012);
            g.gain.exponentialRampToValueAtTime(0.0001, now + offset + 0.055);
            osc.connect(g);
            g.connect(this.masterGain!);
            osc.start(now + offset);
            osc.stop(now + offset + 0.06);
          });
        }
      }
      this.scheduleNatureChirp();
    }, delay);
  }

  public playKettleWhistle(enabled: boolean) {
    if (!enabled) return;
    this.unlock();
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(980, now);
    osc.frequency.linearRampToValueAtTime(1180, now + 0.35);
    osc.frequency.linearRampToValueAtTime(1160, now + 0.72);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.055, now + 0.18);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.8);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.82);
  }

  public playFootstep(enabled: boolean, isIndoor: boolean, isWater: boolean) {
    if (!enabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = isWater ? 'sine' : 'triangle';
    const f0 = isWater ? 280 + Math.random() * 90 : isIndoor ? 120 + Math.random() * 30 : 92 + Math.random() * 25;
    osc.frequency.setValueAtTime(f0, now);
    osc.frequency.exponentialRampToValueAtTime(isWater ? f0 * 1.9 : 48, now + (isWater ? 0.09 : 0.055));
    g.gain.setValueAtTime(isWater ? 0.08 : 0.045, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + (isWater ? 0.1 : 0.06));
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.11);
  }

  public stop() {
    if (this.crackleTimer !== null) window.clearTimeout(this.crackleTimer);
    if (this.natureTimer !== null) window.clearTimeout(this.natureTimer);
    this.crackleTimer = null;
    this.natureTimer = null;
    if (this.bedSource) {
      try {
        this.bedSource.stop();
      } catch {
        // Ignore already stopped
      }
      this.bedSource = null;
    }
    this.started = false;
  }
}

export const pondfolkAmbience = new PondfolkAmbience();
