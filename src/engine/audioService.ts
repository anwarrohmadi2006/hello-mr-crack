/**
 * 100% original, zero-copyright procedural Web Audio synthesizer for Hello Mr. Crack.
 * Generates soft vintage 1950s piano, gentle accordion waltz, tense strings,
 * and subtle paper/chime SFX without external copyrighted audio files.
 */

type BgmTheme =
  | "piano_soft"
  | "accordion_piano"
  | "march_warm"
  | "vinyl_classical"
  | "church_bell_piano"
  | "piano_bright"
  | "choir_soft"
  | "piano_strings"
  | "tension_strings"
  | "hospital_note";

const THEME_PATTERNS: Record<BgmTheme, { notes: number[]; tempoMs: number; wave: OscillatorType; gain: number }> = {
  piano_soft: { notes: [261.63, 329.63, 392.0, 329.63, 293.66, 349.23, 440.0, 392.0], tempoMs: 900, wave: "triangle", gain: 0.045 },
  accordion_piano: { notes: [293.66, 369.99, 440.0, 369.99, 329.63, 392.0, 493.88, 440.0], tempoMs: 650, wave: "sine", gain: 0.04 },
  march_warm: { notes: [261.63, 329.63, 392.0, 523.25, 392.0, 329.63, 293.66, 392.0], tempoMs: 520, wave: "triangle", gain: 0.045 },
  vinyl_classical: { notes: [220.0, 261.63, 329.63, 392.0, 329.63, 261.63, 246.94, 293.66], tempoMs: 1050, wave: "sine", gain: 0.04 },
  church_bell_piano: { notes: [196.0, 293.66, 392.0, 0, 220.0, 329.63, 440.0, 0], tempoMs: 1200, wave: "sine", gain: 0.045 },
  piano_bright: { notes: [329.63, 392.0, 493.88, 523.25, 493.88, 392.0, 440.0, 392.0], tempoMs: 560, wave: "triangle", gain: 0.042 },
  choir_soft: { notes: [220.0, 277.18, 329.63, 440.0, 329.63, 277.18], tempoMs: 1400, wave: "sine", gain: 0.035 },
  piano_strings: { notes: [246.94, 293.66, 369.99, 440.0, 369.99, 293.66, 220.0, 293.66], tempoMs: 950, wave: "sine", gain: 0.042 },
  tension_strings: { notes: [164.81, 174.61, 164.81, 146.83], tempoMs: 1100, wave: "sawtooth", gain: 0.018 },
  hospital_note: { notes: [261.63, 0, 0, 246.94, 0, 0], tempoMs: 1300, wave: "sine", gain: 0.032 },
};

class ProceduralAudioService {
  private ctx: AudioContext | null = null;
  private muted = false;
  private volume = 0.65;
  private currentTheme: string | null = null;
  private timer: number | null = null;
  private noteIdx = 0;

  private ensureContext(): AudioContext | null {
    if (typeof window === "undefined") return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public setMuted(muted: boolean) {
    this.muted = muted;
    if (muted) this.stopBgm();
    else if (this.currentTheme) this.playBgm(this.currentTheme);
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setVolume(v: number) {
    this.volume = Math.max(0, Math.min(1, v));
  }

  public getVolume(): number {
    return this.volume;
  }

  public playBgm(themeName?: string) {
    if (!themeName) return;
    if (this.currentTheme === themeName && this.timer !== null) return;
    this.currentTheme = themeName;
    this.stopTimerOnly();
    if (this.muted) return;

    const pattern = THEME_PATTERNS[(themeName as BgmTheme)] ?? THEME_PATTERNS.piano_soft;
    this.noteIdx = 0;

    const tick = () => {
      if (this.muted) return;
      const ctx = this.ensureContext();
      if (!ctx || ctx.state !== "running") return;
      const freq = pattern.notes[this.noteIdx % pattern.notes.length];
      this.noteIdx++;
      if (!freq) return;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = pattern.wave;
      osc.frequency.setValueAtTime(freq, ctx.currentTime);

      const peak = pattern.gain * this.volume;
      const dur = (pattern.tempoMs / 1000) * 1.15;
      gain.gain.setValueAtTime(0.0001, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), ctx.currentTime + 0.08);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + dur + 0.05);
    };

    tick();
    this.timer = window.setInterval(tick, pattern.tempoMs);
  }

  private stopTimerOnly() {
    if (this.timer !== null) {
      window.clearInterval(this.timer);
      this.timer = null;
    }
  }

  public stopBgm() {
    this.stopTimerOnly();
  }

  public playSfx(kind: "click" | "journal" | "choice" | "warning" | "success") {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || ctx.state !== "running") return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    if (kind === "click") {
      osc.type = "triangle";
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(340, now + 0.045);
      gain.gain.setValueAtTime(0.04 * this.volume, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.05);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.06);
    } else if (kind === "journal" || kind === "success") {
      const notes = kind === "success" ? [523.25, 659.25, 783.99] : [440, 554.37, 659.25];
      notes.forEach((f, idx) => {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = "sine";
        o.frequency.setValueAtTime(f, now + idx * 0.09);
        g.gain.setValueAtTime(0.05 * this.volume, now + idx * 0.09);
        g.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.09 + 0.35);
        o.connect(g);
        g.connect(ctx.destination);
        o.start(now + idx * 0.09);
        o.stop(now + idx * 0.09 + 0.38);
      });
    } else if (kind === "warning") {
      osc.type = "sine";
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.linearRampToValueAtTime(175, now + 0.25);
      gain.gain.setValueAtTime(0.06 * this.volume, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.3);
    } else {
      osc.type = "sine";
      osc.frequency.setValueAtTime(420, now);
      gain.gain.setValueAtTime(0.04 * this.volume, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.09);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.1);
    }
  }
}

export const audioService = new ProceduralAudioService();
