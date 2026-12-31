/**
 * Metronome tick synthesized with WebAudio: no files, works offline. The
 * AudioContext must be resumed from a user gesture, so `resume()` is called
 * from the Start tap of the protocol start screen. A later `resume()` (when a
 * CPR step shows) is a no-op if that worked and fails silently otherwise.
 */
type Ctor = typeof AudioContext;

function contextCtor(): Ctor | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as {
    AudioContext?: Ctor;
    webkitAudioContext?: Ctor;
  };
  return w.AudioContext ?? w.webkitAudioContext ?? null;
}

export class Ticker {
  private ctx: AudioContext | null = null;

  private context(): AudioContext | null {
    if (this.ctx) return this.ctx;
    const C = contextCtor();
    if (!C) return null;
    try {
      this.ctx = new C();
    } catch {
      this.ctx = null;
    }
    return this.ctx;
  }

  /** Creates and resumes the context. Call from a user gesture. */
  resume(): void {
    const ctx = this.context();
    if (ctx && ctx.state === 'suspended') void ctx.resume().catch(() => {});
  }

  /**
   * One short click. Silent when WebAudio is unavailable. `soft` is the
   * quieter, lower click of the choking loop. Ticks are never muted by the
   * voice mute.
   */
  tick({ soft = false }: { soft?: boolean } = {}): void {
    const ctx = this.context();
    if (!ctx) return;
    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const t = ctx.currentTime;
      osc.type = soft ? 'triangle' : 'square';
      osc.frequency.value = soft ? 520 : 880;
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(soft ? 0.25 : 0.5, t + 0.005);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.06);
      osc.connect(gain).connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.07);
    } catch {
      // Ignore: the visual counter still works.
    }
  }

  close(): void {
    const ctx = this.ctx;
    this.ctx = null;
    if (ctx) void ctx.close().catch(() => {});
  }
}

let shared: Ticker | null = null;

/** The app wide ticker, so the Start tap and the CPR aid share one context. */
export function getTicker(): Ticker {
  shared ??= new Ticker();
  return shared;
}
