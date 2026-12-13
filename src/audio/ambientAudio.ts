// 100% procedural Web Audio API engine — zero external .mp3 dependencies

class ProceduralAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private filterNode: BiquadFilterNode | null = null;
  private droneOscs: OscillatorNode[] = [];
  private lfoOsc: OscillatorNode | null = null;
  private shimmerInterval: number | null = null;
  private enabled = false;
  private volume = 0.28;

  public isEnabled(): boolean {
    return this.enabled;
  }

  public getVolume(): number {
    return this.volume;
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  public startAmbient(): boolean {
    const ctx = this.ensureContext();
    if (!ctx) return false;
    if (this.enabled) return true;

    const now = ctx.currentTime;
    const master = ctx.createGain();
    master.gain.setValueAtTime(0.0001, now);
    master.gain.exponentialRampToValueAtTime(
      Math.max(0.01, this.volume * 0.22),
      now + 1.4
    );

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(420, now);
    filter.Q.setValueAtTime(1.8, now);

    // Subtle slow LFO modulating filter cutoff for organic movement
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(0.11, now);
    lfoGain.gain.setValueAtTime(180, now);
    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);
    lfo.start(now);

    filter.connect(master);
    master.connect(ctx.destination);

    // Deep forest-obsidian harmonic pad (D2, A2, E3, F#3)
    const freqs = [73.42, 110.0, 164.81, 220.0];
    const types: OscillatorType[] = ['sine', 'triangle', 'sine', 'sine'];
    const detunes = [-4, 3, -6, 5];

    this.droneOscs = freqs.map((freq, idx) => {
      const osc = ctx.createOscillator();
      const oscGain = ctx.createGain();
      osc.type = types[idx];
      osc.frequency.setValueAtTime(freq, now);
      osc.detune.setValueAtTime(detunes[idx], now);
      oscGain.gain.setValueAtTime(idx === 0 ? 0.45 : 0.22, now);
      osc.connect(oscGain);
      oscGain.connect(filter);
      osc.start(now);
      return osc;
    });

    this.masterGain = master;
    this.filterNode = filter;
    this.lfoOsc = lfo;
    this.enabled = true;

    // Periodic gentle crystalline overtone pulse
    this.shimmerInterval = window.setInterval(() => {
      if (!this.enabled || !this.ctx || !this.filterNode) return;
      const notes = [293.66, 329.63, 440.0, 587.33, 659.25];
      const pick = notes[Math.floor(Math.random() * notes.length)];
      this.triggerSoftTone(pick, 0.04, 1.8);
    }, 4200);

    return true;
  }

  public stopAmbient(): void {
    this.enabled = false;
    if (this.shimmerInterval !== null) {
      clearInterval(this.shimmerInterval);
      this.shimmerInterval = null;
    }
    if (!this.ctx || !this.masterGain) return;

    const now = this.ctx.currentTime;
    try {
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(
        Math.max(0.0001, this.masterGain.gain.value),
        now
      );
      this.masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.45);
    } catch {
      // ignore gain schedule errors on teardown
    }

    const oscsToStop = [...this.droneOscs];
    const lfoToStop = this.lfoOsc;
    this.droneOscs = [];
    this.lfoOsc = null;

    window.setTimeout(() => {
      oscsToStop.forEach((osc) => {
        try {
          osc.stop();
          osc.disconnect();
        } catch {
          // ignore
        }
      });
      if (lfoToStop) {
        try {
          lfoToStop.stop();
          lfoToStop.disconnect();
        } catch {
          // ignore
        }
      }
    }, 480);
  }

  public toggle(): boolean {
    if (this.enabled) {
      this.stopAmbient();
      return false;
    }
    return this.startAmbient();
  }

  public setVolume(next: number): void {
    this.volume = Math.max(0, Math.min(1, next));
    if (this.ctx && this.masterGain && this.enabled) {
      this.masterGain.gain.setTargetAtTime(
        Math.max(0.001, this.volume * 0.22),
        this.ctx.currentTime,
        0.08
      );
    }
  }

  public setFilterBrightness(progress: number): void {
    if (this.ctx && this.filterNode && this.enabled) {
      const targetFreq = 360 + Math.max(0, Math.min(1, progress)) * 680;
      this.filterNode.frequency.setTargetAtTime(
        targetFreq,
        this.ctx.currentTime,
        0.15
      );
    }
  }

  public playUiTick(pitch = 680): void {
    if (!this.enabled) return;
    this.triggerSoftTone(pitch, 0.035, 0.09);
  }

  public playNodeChime(layerIndex: number): void {
    if (!this.enabled) return;
    const scale = [329.63, 440.0, 587.33];
    this.triggerSoftTone(scale[layerIndex % scale.length], 0.06, 0.28);
  }

  private triggerSoftTone(freq: number, peakGain: number, duration: number): void {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(
      Math.max(0.001, peakGain * this.volume),
      now + 0.02
    );
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }
}

export const ambientAudio = new ProceduralAudioEngine();
