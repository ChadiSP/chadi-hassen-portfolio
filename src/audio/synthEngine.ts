import { SYNTH_PRESETS } from '../data/portfolio';
import type { SynthPatchId } from '../data/portfolio';

export type LoopChannel = 'kick' | 'snare' | 'bass' | 'arp';

export interface LoopChannelState {
  kick: boolean;
  snare: boolean;
  bass: boolean;
  arp: boolean;
}

const KICK_STEPS = [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 1, 1, 0, 0, 0];
const SNARE_STEPS = [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1];
const HAT_STEPS = [0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 1, 1, 0];

function midiToHz(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

type StepListener = (step: number) => void;

class MonolithSynthEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private loopGain: GainNode | null = null;
  private analyser: AnalyserNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private freqData: Uint8Array<ArrayBuffer> = new Uint8Array(new ArrayBuffer(128));

  private muted = true;
  private looping = false;
  private patchId: SynthPatchId = 'ALL';
  private filterBoost = 1;
  private channels: LoopChannelState = {
    kick: true,
    snare: true,
    bass: true,
    arp: true,
  };

  private currentStep = 0;
  private nextStepTime = 0;
  private schedulerId: number | null = null;
  private pendingStepTimers = new Set<number>();
  private stepListeners = new Set<StepListener>();
  private lastHoverBlipAt = 0;

  /** Lazily create or resume AudioContext safely on user gesture */
  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;

    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;

      const ctx = new AudioCtx();
      const masterGain = ctx.createGain();
      const loopGain = ctx.createGain();
      const compressor = ctx.createDynamicsCompressor();
      const analyser = ctx.createAnalyser();

      masterGain.gain.setValueAtTime(this.muted ? 0 : 0.72, ctx.currentTime);
      loopGain.gain.setValueAtTime(1, ctx.currentTime);

      compressor.threshold.setValueAtTime(-14, ctx.currentTime);
      compressor.knee.setValueAtTime(16, ctx.currentTime);
      compressor.ratio.setValueAtTime(6, ctx.currentTime);
      compressor.attack.setValueAtTime(0.003, ctx.currentTime);
      compressor.release.setValueAtTime(0.18, ctx.currentTime);

      analyser.fftSize = 256;
      analyser.smoothingTimeConstant = 0.78;

      loopGain.connect(masterGain);
      masterGain.connect(compressor);
      compressor.connect(analyser);
      analyser.connect(ctx.destination);

      this.ctx = ctx;
      this.masterGain = masterGain;
      this.loopGain = loopGain;
      this.analyser = analyser;
      this.freqData = new Uint8Array(new ArrayBuffer(analyser.frequencyBinCount));
      this.noiseBuffer = this.buildNoiseBuffer(ctx);
    }

    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }

    return this.ctx;
  }

  private buildNoiseBuffer(ctx: AudioContext): AudioBuffer {
    const length = Math.floor(ctx.sampleRate * 0.6);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public isLooping(): boolean {
    return this.looping;
  }

  public getPatch(): SynthPatchId {
    return this.patchId;
  }

  public getChannels(): LoopChannelState {
    return { ...this.channels };
  }

  public setPatch(patch: SynthPatchId): void {
    this.patchId = patch;
  }

  public setMuted(nextMuted: boolean): boolean {
    this.muted = nextMuted;
    if (!nextMuted) {
      const ctx = this.ensureContext();
      if (ctx && this.masterGain) {
        this.masterGain.gain.cancelScheduledValues(ctx.currentTime);
        this.masterGain.gain.setTargetAtTime(0.72, ctx.currentTime, 0.015);
      }
    } else if (this.ctx && this.masterGain) {
      this.masterGain.gain.cancelScheduledValues(this.ctx.currentTime);
      this.masterGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.02);
      if (this.looping) {
        this.stopLoop();
      }
    }
    return this.muted;
  }

  public unmute(): void {
    if (this.muted) {
      this.setMuted(false);
    } else {
      this.ensureContext();
    }
  }

  public toggleChannel(channel: LoopChannel): { state: LoopChannelState; enabled: boolean } {
    this.channels[channel] = !this.channels[channel];
    return {
      state: { ...this.channels },
      enabled: this.channels[channel],
    };
  }

  public cycleFilterBoost(): number {
    const levels = [0.7, 1.0, 1.45, 2.0];
    const idx = levels.indexOf(this.filterBoost);
    this.filterBoost = levels[(idx + 1) % levels.length];
    return this.filterBoost;
  }

  public onStep(listener: StepListener): () => void {
    this.stepListeners.add(listener);
    return () => {
      this.stepListeners.delete(listener);
    };
  }

  public startLoop(): void {
    this.unmute();
    const ctx = this.ensureContext();
    if (!ctx || !this.loopGain) return;

    if (this.looping) return;
    this.looping = true;
    this.currentStep = 0;
    this.nextStepTime = ctx.currentTime + 0.035;

    this.loopGain.gain.cancelScheduledValues(ctx.currentTime);
    this.loopGain.gain.setTargetAtTime(1, ctx.currentTime, 0.012);

    this.schedulerId = window.setInterval(() => {
      this.scheduleAhead();
    }, 25);
  }

  public stopLoop(): void {
    this.looping = false;
    if (this.schedulerId !== null) {
      window.clearInterval(this.schedulerId);
      this.schedulerId = null;
    }
    // Clear any pending UI beat timers cleanly
    this.pendingStepTimers.forEach((id) => window.clearTimeout(id));
    this.pendingStepTimers.clear();

    // Smoothly silence already-scheduled lookahead loop voices in 20ms (zero abrupt click or tail)
    if (this.ctx && this.loopGain) {
      this.loopGain.gain.cancelScheduledValues(this.ctx.currentTime);
      this.loopGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.015);
    }
  }

  public toggleLoop(): boolean {
    if (this.looping) {
      this.stopLoop();
    } else {
      this.startLoop();
    }
    return this.looping;
  }

  private scheduleAhead(): void {
    if (!this.ctx || !this.looping || !this.loopGain) return;

    // Prevent tab-background catch-up audio burst explosions!
    if (typeof document !== 'undefined' && document.hidden) {
      this.nextStepTime = this.ctx.currentTime + 0.05;
      return;
    }
    if (this.ctx.currentTime - this.nextStepTime > 0.22) {
      this.nextStepTime = this.ctx.currentTime + 0.025;
    }

    const lookahead = 0.11;
    const preset = SYNTH_PRESETS[this.patchId];
    const stepDuration = 60 / preset.bpm / 4; // 16th note

    while (this.nextStepTime < this.ctx.currentTime + lookahead) {
      const step = this.currentStep;
      const time = this.nextStepTime;
      this.triggerLoopStep(step, time, this.loopGain);

      const delayMs = Math.max(0, (time - this.ctx.currentTime) * 1000);
      const timerId = window.setTimeout(() => {
        this.pendingStepTimers.delete(timerId);
        if (!this.looping) return;
        this.stepListeners.forEach((fn) => fn(step));
      }, delayMs);
      this.pendingStepTimers.add(timerId);

      this.nextStepTime += stepDuration;
      this.currentStep = (this.currentStep + 1) % 16;
    }
  }

  private triggerLoopStep(step: number, time: number, dest: AudioNode): void {
    const preset = SYNTH_PRESETS[this.patchId];

    if (this.channels.kick && KICK_STEPS[step]) {
      this.playKick(time, 0.72, dest);
    }

    if (this.channels.snare && SNARE_STEPS[step]) {
      this.playSnare(time, 0.45, dest);
    }

    if (this.channels.snare && HAT_STEPS[step]) {
      this.playHat(time, 0.14, dest);
    }

    if (this.channels.bass) {
      const bassNote = preset.bassNotes[step % preset.bassNotes.length];
      if (bassNote > 0) {
        this.playBassNote(midiToHz(bassNote), time, 0.16, 0.34, dest);
      }
    }

    if (this.channels.arp) {
      const arpNote = preset.arpNotes[step % preset.arpNotes.length];
      if (arpNote > 0) {
        const accent = step % 4 === 0 ? 0.24 : 0.15;
        this.playArpNote(midiToHz(arpNote), time, 0.13, accent, dest);
      }
    }
  }

  /** Soft tactile micro-click when muting a live loop channel (never blasts the muted voice) */
  public playMuteTick(): void {
    if (this.muted || !this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(280, now);
    osc.frequency.exponentialRampToValueAtTime(140, now + 0.035);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.06, now + 0.003);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.04);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.045);
  }

  /** Trigger one of the 6 interactive monolith controls (0-5) */
  public triggerPad(padIndex: number): void {
    this.unmute();
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    const now = ctx.currentTime;
    const preset = SYNTH_PRESETS[this.patchId];

    switch (padIndex) {
      case 0:
        this.playKick(now, 0.88, this.masterGain);
        break;
      case 1:
        this.playSnare(now, 0.62, this.masterGain);
        break;
      case 2: {
        const root = preset.bassNotes[0] || 38;
        this.playBassNote(midiToHz(root), now, 0.26, 0.46, this.masterGain);
        break;
      }
      case 3: {
        const note = preset.arpNotes[Math.floor(Math.random() * 6)] || 69;
        this.playArpNote(midiToHz(note), now, 0.22, 0.34, this.masterGain);
        break;
      }
      case 4: {
        this.cycleFilterBoost();
        const root = (preset.arpNotes[0] || 62) - 12;
        this.playChordStab([midiToHz(root), midiToHz(root + 3), midiToHz(root + 7)], now);
        break;
      }
      case 5: {
        this.playHat(now, 0.28, this.masterGain);
        const top = (preset.arpNotes[3] || 74) + 12;
        this.playArpNote(midiToHz(top), now + 0.015, 0.16, 0.22, this.masterGain);
        break;
      }
      default:
        break;
    }
  }

  /** Subtle node-hover UI blip with rate limiting (only fires if SFX is unmuted) */
  public playHoverBlip(freqHz = 520): void {
    if (this.muted || !this.ctx || !this.masterGain) return;
    const nowPerf = performance.now();
    if (nowPerf - this.lastHoverBlipAt < 85) return;
    this.lastHoverBlipAt = nowPerf;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = this.patchId === 'SWE' ? 'square' : 'triangle';
    osc.frequency.setValueAtTime(freqHz, now);
    osc.frequency.exponentialRampToValueAtTime(freqHz * 1.42, now + 0.055);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.075, now + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.072);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.078);
  }

  /** Mode switch / modal chime */
  public playUiChime(high = true): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    const now = ctx.currentTime;
    const notes = high ? [440, 659.25] : [392, 293.66];
    notes.forEach((hz, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const start = now + idx * 0.045;
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(hz, start);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(0.09, start + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.14);
      osc.connect(gain);
      gain.connect(this.masterGain!);
      osc.start(start);
      osc.stop(start + 0.15);
    });
  }

  /** Project preview arpeggio inside modal */
  public playProjectPreview(freqs: number[]): void {
    this.unmute();
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    const now = ctx.currentTime;
    freqs.forEach((hz, idx) => {
      this.playArpNote(hz, now + idx * 0.085, 0.28, 0.24, this.masterGain!);
    });
  }

  /** Secret cube / Konami glitch synth burst */
  public playGlitchBurst(heavy = false, reverse = false): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    const now = ctx.currentTime;
    const steps = heavy ? 8 : 5;
    for (let i = 0; i < steps; i++) {
      const idx = reverse ? steps - 1 - i : i;
      const start = now + i * 0.042;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = idx % 2 === 0 ? 'sawtooth' : 'square';
      const base = heavy ? 180 + ((idx * 197) % 720) : 440 + idx * 135;
      osc.frequency.setValueAtTime(base, start);
      osc.frequency.exponentialRampToValueAtTime(
        base * (idx % 2 === 0 ? 1.8 : 0.65),
        start + 0.04,
      );

      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(heavy ? 0.17 : 0.12, start + 0.005);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.06);

      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(start);
      osc.stop(start + 0.065);
    }
  }

  /** Achievement unlocked crisp 3-note pixel fanfare */
  public playAchievementChime(): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    const now = ctx.currentTime;
    const notes = [587.33, 739.99, 880.0];
    notes.forEach((hz, idx) => {
      const start = now + idx * 0.055;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(hz, start);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(0.075, start + 0.006);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.14);
      osc.connect(gain);
      gain.connect(this.masterGain!);
      osc.start(start);
      osc.stop(start + 0.15);
    });
  }

  private playKick(time: number, level: number, dest: AudioNode): void {
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(152, time);
    osc.frequency.exponentialRampToValueAtTime(42, time + 0.09);
    osc.frequency.exponentialRampToValueAtTime(30, time + 0.22);

    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime(level, time + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.24);

    osc.connect(gain);
    gain.connect(dest);
    osc.start(time);
    osc.stop(time + 0.25);
  }

  private playSnare(time: number, level: number, dest: AudioNode): void {
    if (!this.ctx || !this.noiseBuffer) return;

    // Noise snap with 2ms de-click attack
    const noise = this.ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(1150, time);

    const nGain = this.ctx.createGain();
    nGain.gain.setValueAtTime(0.0001, time);
    nGain.gain.linearRampToValueAtTime(level, time + 0.002);
    nGain.gain.exponentialRampToValueAtTime(0.0001, time + 0.15);

    noise.connect(filter);
    filter.connect(nGain);
    nGain.connect(dest);
    noise.start(time);
    noise.stop(time + 0.16);

    // Body punch
    const osc = this.ctx.createOscillator();
    const bGain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(210, time);
    osc.frequency.exponentialRampToValueAtTime(110, time + 0.07);
    bGain.gain.setValueAtTime(0.0001, time);
    bGain.gain.linearRampToValueAtTime(level * 0.55, time + 0.002);
    bGain.gain.exponentialRampToValueAtTime(0.0001, time + 0.09);

    osc.connect(bGain);
    bGain.connect(dest);
    osc.start(time);
    osc.stop(time + 0.1);
  }

  private playHat(time: number, level: number, dest: AudioNode): void {
    if (!this.ctx || !this.noiseBuffer) return;
    const noise = this.ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(6800, time);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime(level, time + 0.002);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.055);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(dest);
    noise.start(time);
    noise.stop(time + 0.06);
  }

  private playBassNote(
    freq: number,
    time: number,
    duration: number,
    level: number,
    dest: AudioNode,
  ): void {
    if (!this.ctx) return;
    const preset = SYNTH_PRESETS[this.patchId];

    const osc = this.ctx.createOscillator();
    const sub = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc.type = preset.bassWaveform;
    osc.frequency.setValueAtTime(freq, time);
    sub.type = 'sine';
    sub.frequency.setValueAtTime(freq * 0.5, time);

    filter.type = 'lowpass';
    const cutoff = Math.min(8000, preset.filterCutoff * this.filterBoost);
    filter.frequency.setValueAtTime(cutoff * 1.4, time);
    filter.frequency.exponentialRampToValueAtTime(Math.max(180, cutoff * 0.32), time + duration);
    filter.Q.setValueAtTime(preset.filterQ, time);

    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime(level, time + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + duration + 0.04);

    osc.connect(filter);
    sub.connect(filter);
    filter.connect(gain);
    gain.connect(dest);

    osc.start(time);
    sub.start(time);
    osc.stop(time + duration + 0.05);
    sub.stop(time + duration + 0.05);
  }

  private playArpNote(
    freq: number,
    time: number,
    duration: number,
    level: number,
    dest: AudioNode,
  ): void {
    if (!this.ctx) return;
    const preset = SYNTH_PRESETS[this.patchId];

    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc.type = preset.arpWaveform;
    osc.frequency.setValueAtTime(freq, time);

    filter.type = 'lowpass';
    const cutoff = Math.min(9000, preset.filterCutoff * 1.6 * this.filterBoost);
    filter.frequency.setValueAtTime(cutoff, time);
    filter.frequency.exponentialRampToValueAtTime(Math.max(400, cutoff * 0.45), time + duration);
    filter.Q.setValueAtTime(preset.filterQ * 0.6, time);

    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime(level, time + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + duration + 0.06);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(dest);

    osc.start(time);
    osc.stop(time + duration + 0.07);
  }

  private playChordStab(freqs: number[], time: number): void {
    if (!this.ctx || !this.masterGain) return;
    const preset = SYNTH_PRESETS[this.patchId];
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    filter.type = 'lowpass';
    const peak = Math.min(6800, preset.filterCutoff * 1.8 * this.filterBoost);
    filter.frequency.setValueAtTime(peak, time);
    filter.frequency.exponentialRampToValueAtTime(340, time + 0.36);
    filter.Q.setValueAtTime(preset.filterQ, time);

    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime(0.24, time + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.42);

    filter.connect(gain);
    gain.connect(this.masterGain);

    freqs.forEach((hz, idx) => {
      const osc = this.ctx!.createOscillator();
      osc.type = preset.arpWaveform;
      osc.frequency.setValueAtTime(hz, time);
      osc.detune.setValueAtTime((idx - 1) * 7, time);
      osc.connect(filter);
      osc.start(time);
      osc.stop(time + 0.44);
    });
  }

  /**
   * Sample 9 normalized frequency bands [0..1] for the 9 floating isometric waveform bars.
   */
  public getWaveformLevels(): { levels: number[]; energy: number } {
    if (!this.analyser || this.muted || !this.ctx || this.ctx.state !== 'running') {
      return { levels: [0, 0, 0, 0, 0, 0, 0, 0, 0], energy: 0 };
    }

    this.analyser.getByteFrequencyData(this.freqData);

    const binRanges: [number, number][] = [
      [1, 3],
      [3, 5],
      [5, 8],
      [8, 12],
      [12, 18],
      [18, 26],
      [26, 38],
      [38, 54],
      [54, 78],
    ];

    let total = 0;
    const levels = binRanges.map(([start, end]) => {
      let sum = 0;
      const count = Math.max(1, end - start);
      for (let i = start; i < end && i < this.freqData.length; i++) {
        sum += this.freqData[i];
      }
      const norm = sum / (count * 255);
      total += norm;
      return Math.min(1, norm * 1.45);
    });

    return { levels, energy: total / 9 };
  }
}

export const synthEngine = new MonolithSynthEngine();
