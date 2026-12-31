/**
 * Voice playback of the bundled clips. One HTMLAudioElement is reused for
 * every clip so that a single unlock on the first user gesture (needed on iOS
 * Safari and other mobile browsers) covers all later autoplay.
 *
 * Clips are fetched with fetch() into a Blob and played from an object URL.
 * The service worker answers fetch() from the precache with a plain 200
 * response. Pointing audio.src straight at a precached URL makes the browser
 * send Range requests, and iOS Safari rejects a non 206 answer to a range
 * request served from cache, so playback would fail offline. Never use
 * speechSynthesis: the voice is always a bundled recording.
 *
 * Autoplay policy: iOS Safari and Android Chrome only let an element play
 * sound after a user gesture touched it. The Start tap on the protocol start
 * screen calls `unlock()` synchronously, which plays a silent clip on the
 * shared element. Every later clip is set on that same element, so steps
 * autoplay without any further tap. Playback failures are silent: the written
 * step is always the primary channel. Clips of the current and likely next
 * steps are preloaded into a small blob cache so the first clip starts
 * without waiting for the network or the service worker.
 */

/** 100 ms of silence, played in a gesture to unlock the element. */
const SILENT_WAV =
  'data:audio/wav;base64,UklGRmQGAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YUAGAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA';

const CACHE_LIMIT = 12;

export type VoiceStatus = 'idle' | 'playing' | 'unavailable';

export interface VoiceDeps {
  createAudio: () => HTMLAudioElement;
  fetchClip: (url: string) => Promise<Response>;
  createObjectURL: (blob: Blob) => string;
  revokeObjectURL: (url: string) => void;
}

const defaultDeps = (): VoiceDeps => ({
  createAudio: () => new Audio(),
  fetchClip: (url) => fetch(url),
  createObjectURL: (blob) => URL.createObjectURL(blob),
  revokeObjectURL: (url) => URL.revokeObjectURL(url),
});

export class VoicePlayer {
  private audio: HTMLAudioElement | null = null;
  private objectUrl: string | null = null;
  /** Bumped by every play/stop so a slow fetch cannot play stale audio. */
  private token = 0;
  private unlocked = false;
  /** Voice mute. Only voice: the ticker is never muted. */
  private muted = false;
  /** Resolves the wait for the end of the clip of `playAll`. */
  private endWaiter: (() => void) | null = null;
  private status: VoiceStatus = 'idle';
  private listeners = new Set<() => void>();
  private deps: VoiceDeps;
  /** Preloaded clips by url, oldest first. */
  private cache = new Map<string, Blob>();
  private loading = new Map<string, Promise<Blob | null>>();

  constructor(deps: Partial<VoiceDeps> = {}) {
    this.deps = { ...defaultDeps(), ...deps };
  }

  subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };

  getStatus = (): VoiceStatus => this.status;

  private setStatus(status: VoiceStatus) {
    if (this.status === status) return;
    this.status = status;
    this.listeners.forEach((l) => l());
  }

  private element(): HTMLAudioElement | null {
    if (this.audio) return this.audio;
    try {
      this.audio = this.deps.createAudio();
      this.audio.addEventListener('ended', () => {
        const waiter = this.endWaiter;
        if (waiter) {
          // A sequence is playing: it decides what comes next.
          this.endWaiter = null;
          waiter();
          return;
        }
        if (this.status === 'playing') this.setStatus('idle');
      });
    } catch {
      this.audio = null;
    }
    return this.audio;
  }

  /** True while the voice is muted for the run. */
  isMuted = (): boolean => this.muted;

  /** Mutes or unmutes the voice. Muting stops the current clip. */
  setMuted(muted: boolean): void {
    if (this.muted === muted) return;
    this.muted = muted;
    if (muted) this.stop();
    this.listeners.forEach((l) => l());
  }

  /** True once a user gesture has unlocked playback. */
  isUnlocked = (): boolean => this.unlocked;

  /** Call from a user gesture (a tap or key press). Safe to call repeatedly. */
  unlock(): void {
    if (this.unlocked) return;
    this.unlocked = true;
    const audio = this.element();
    if (audio) {
      try {
        audio.src = SILENT_WAV;
        void Promise.resolve(audio.play()).catch(() => {
          // Not allowed or unsupported. Real playback reports its own failure.
        });
      } catch {
        // Ignore: audio is optional.
      }
    }
    this.listeners.forEach((l) => l());
  }

  private release() {
    if (this.objectUrl) {
      this.deps.revokeObjectURL(this.objectUrl);
      this.objectUrl = null;
    }
  }

  private load(url: string): Promise<Blob | null> {
    const hit = this.cache.get(url);
    if (hit) return Promise.resolve(hit);
    let pending = this.loading.get(url);
    if (!pending) {
      pending = (async () => {
        try {
          const res = await this.deps.fetchClip(url);
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          const blob = await res.blob();
          this.cache.set(url, blob);
          while (this.cache.size > CACHE_LIMIT) {
            const oldest = this.cache.keys().next().value;
            if (oldest === undefined) break;
            this.cache.delete(oldest);
          }
          return blob;
        } catch {
          return null;
        } finally {
          this.loading.delete(url);
        }
      })();
      this.loading.set(url, pending);
    }
    return pending;
  }

  /** Fetches clips into the in-memory cache. Failures are ignored. */
  preload(urls: Array<string | null>): void {
    for (const url of urls) if (url) void this.load(url);
  }

  /** Stops the current clip, if any. */
  stop(): void {
    this.token++;
    this.endWaiter?.();
    this.endWaiter = null;
    const audio = this.audio;
    // Only pause a real clip. Pausing the silent unlock clip before it
    // settles could leave the element locked on iOS Safari.
    if (audio && this.status === 'playing') {
      try {
        audio.pause();
      } catch {
        // Ignore.
      }
    }
    this.release();
    this.setStatus('idle');
  }

  /** Starts one clip on the element. True when it started. Never throws. */
  private async start(url: string, token: number): Promise<boolean> {
    const audio = this.element();
    if (!audio) {
      this.setStatus('unavailable');
      return false;
    }
    try {
      const blob = this.cache.get(url) ?? (await this.load(url));
      if (!blob) throw new Error('clip unavailable');
      if (token !== this.token) return false;
      this.release();
      this.objectUrl = this.deps.createObjectURL(blob);
      audio.src = this.objectUrl;
      await audio.play();
      return token === this.token;
    } catch {
      if (token !== this.token) return false;
      this.release();
      this.setStatus('unavailable');
      return false;
    }
  }

  /**
   * Plays a clip, replacing the current one. Ignored while muted. The status
   * is `playing` from the call on, also while the clip loads, so a caller
   * that waits for the voice never sees a gap. Never throws.
   */
  async play(url: string | null): Promise<void> {
    this.stop();
    if (this.muted || !url) return;
    const token = this.token;
    this.setStatus('playing');
    await this.start(url, token);
  }

  /**
   * Plays clips one after the other, replacing the current one. The status
   * stays `playing` until the last one ends, a new play or stop, or a failure.
   * Ignored while muted. Never throws.
   */
  async playAll(urls: Array<string | null>): Promise<void> {
    this.stop();
    const clips = urls.filter((u): u is string => !!u);
    if (this.muted || clips.length === 0) return;
    const token = this.token;
    this.setStatus('playing');
    for (const url of clips) {
      if (!(await this.start(url, token))) return;
      // The clip plays. Wait for its end event (stop() also releases this).
      await new Promise<void>((resolve) => {
        this.endWaiter = resolve;
      });
      if (token !== this.token) return;
    }
    this.release();
    this.setStatus('idle');
  }
}

let shared: VoicePlayer | null = null;

/** The app wide player. */
export function getVoicePlayer(): VoicePlayer {
  shared ??= new VoicePlayer();
  return shared;
}

/** Drops the shared player (tests). */
export function resetVoicePlayer(): void {
  shared?.stop();
  shared = null;
}
