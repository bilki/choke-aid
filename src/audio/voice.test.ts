import { clipUrl, voiceAttributions } from './manifest';
import { VoicePlayer } from './voice';

function fakeAudio() {
  const listeners: Record<string, () => void> = {};
  return {
    src: '',
    play: vi.fn(() => Promise.resolve()),
    pause: vi.fn(),
    addEventListener: (n: string, f: () => void) => {
      listeners[n] = f;
    },
    fire: (n: string) => listeners[n]?.(),
  };
}

function setup(res: Partial<Response> = {}) {
  const audio = fakeAudio();
  const fetchClip = vi.fn(() =>
    Promise.resolve({
      ok: true,
      status: 200,
      blob: () => Promise.resolve(new Blob(['x'])),
      ...res,
    } as Response),
  );
  const createAudio = vi.fn(() => audio as unknown as HTMLAudioElement);
  const createObjectURL = vi.fn(() => 'blob:clip');
  const revokeObjectURL = vi.fn();
  const voice = new VoicePlayer({
    createAudio,
    fetchClip,
    createObjectURL,
    revokeObjectURL,
  });
  return {
    audio,
    fetchClip,
    createAudio,
    createObjectURL,
    revokeObjectURL,
    voice,
  };
}

describe('VoicePlayer', () => {
  it('unlocks once with a silent clip and reuses one element', async () => {
    const { audio, createAudio, voice } = setup();
    expect(voice.isUnlocked()).toBe(false);
    voice.unlock();
    voice.unlock();
    expect(voice.isUnlocked()).toBe(true);
    expect(audio.play).toHaveBeenCalledTimes(1);
    expect(audio.src).toMatch(/^data:audio\/wav/);
    await voice.play('/a.mp3');
    await voice.play('/b.mp3');
    expect(createAudio).toHaveBeenCalledTimes(1);
  });

  it('does not pause the silent unlock clip when the first clip starts', async () => {
    const { audio, voice } = setup();
    voice.unlock();
    await voice.play('/a.mp3');
    expect(audio.pause).not.toHaveBeenCalled();
    voice.stop();
    expect(audio.pause).toHaveBeenCalledTimes(1);
  });

  it('fetches a blob and plays it from an object URL', async () => {
    const { audio, fetchClip, createObjectURL, voice } = setup();
    await voice.play('/choke-aid/audio/abc.mp3');
    expect(fetchClip).toHaveBeenCalledWith('/choke-aid/audio/abc.mp3');
    expect(createObjectURL).toHaveBeenCalled();
    expect(audio.src).toBe('blob:clip');
    expect(audio.play).toHaveBeenCalled();
    expect(voice.getStatus()).toBe('playing');
    audio.fire('ended');
    expect(voice.getStatus()).toBe('idle');
  });

  it('stop pauses and releases the object URL', async () => {
    const { audio, revokeObjectURL, voice } = setup();
    await voice.play('/a.mp3');
    voice.stop();
    expect(audio.pause).toHaveBeenCalled();
    expect(revokeObjectURL).toHaveBeenCalledWith('blob:clip');
    expect(voice.getStatus()).toBe('idle');
  });

  it('a stale slow fetch does not play after stop', async () => {
    const { audio, voice } = setup();
    const p = voice.play('/a.mp3');
    voice.stop();
    await p;
    expect(audio.play).not.toHaveBeenCalled();
  });

  it('fails soft on HTTP errors, network errors and play rejection', async () => {
    const bad = setup({ ok: false, status: 404 });
    await bad.voice.play('/x.mp3');
    expect(bad.voice.getStatus()).toBe('unavailable');

    const net = setup();
    net.fetchClip.mockRejectedValueOnce(new TypeError('offline'));
    await net.voice.play('/x.mp3');
    expect(net.voice.getStatus()).toBe('unavailable');

    const blocked = setup();
    blocked.audio.play.mockRejectedValueOnce(new Error('NotAllowed'));
    await blocked.voice.play('/x.mp3');
    expect(blocked.voice.getStatus()).toBe('unavailable');
  });

  it('does nothing for a missing clip and when Audio cannot be created', async () => {
    const { fetchClip, voice } = setup();
    await voice.play(null);
    expect(fetchClip).not.toHaveBeenCalled();
    const broken = new VoicePlayer({
      createAudio: () => {
        throw new Error('no audio');
      },
    });
    broken.unlock();
    await broken.play('/a.mp3');
    expect(broken.getStatus()).toBe('unavailable');
  });
});

describe('preload', () => {
  it('fetches clips once into the cache and plays them without a new fetch', async () => {
    const { audio, fetchClip, voice } = setup();
    voice.preload(['/a.mp3', null, '/b.mp3', '/a.mp3']);
    await Promise.resolve();
    await voice.play('/a.mp3');
    await voice.play('/b.mp3');
    expect(fetchClip).toHaveBeenCalledTimes(2);
    expect(audio.play).toHaveBeenCalledTimes(2);
  });

  it('plays a cached clip synchronously after the unlock tap', async () => {
    const { audio, voice } = setup();
    voice.preload(['/a.mp3']);
    await new Promise((r) => setTimeout(r, 0));
    voice.unlock();
    audio.play.mockClear();
    void voice.play('/a.mp3');
    expect(audio.src).toBe('blob:clip');
    expect(audio.play).toHaveBeenCalledTimes(1);
  });

  it('ignores failed preloads and keeps the cache small', async () => {
    const bad = setup({ ok: false, status: 404 });
    bad.voice.preload(['/x.mp3']);
    await new Promise((r) => setTimeout(r, 0));
    expect(bad.voice.getStatus()).toBe('idle');
    const { fetchClip, voice } = setup();
    voice.preload(Array.from({ length: 20 }, (_, i) => `/c${i}.mp3`));
    await new Promise((r) => setTimeout(r, 0));
    await voice.play('/c0.mp3');
    expect(fetchClip).toHaveBeenCalledTimes(21);
  });
});

describe('manifest helpers', () => {
  it('builds clip urls from the base path', () => {
    expect(clipUrl('US', 'infant', 'assess', '/choke-aid/')).toMatch(
      /^\/choke-aid\/audio\/[0-9a-f]{16}\.mp3$/,
    );
    expect(clipUrl('US', 'infant', 'assess', '/x')).toMatch(/^\/x\/audio\//);
    expect(clipUrl('US', 'infant', 'nope')).toBeNull();
  });
  it('exposes the UK attribution only', () => {
    const a = voiceAttributions();
    expect(a).toHaveLength(1);
    expect(a[0]).toMatch(/Cori Samuel/);
  });
});

describe('mute and sequences', () => {
  it('ignores play while muted and muting stops the current clip', async () => {
    const { audio, fetchClip, voice } = setup();
    await voice.play('/a.mp3');
    voice.setMuted(true);
    expect(voice.isMuted()).toBe(true);
    expect(audio.pause).toHaveBeenCalled();
    expect(voice.getStatus()).toBe('idle');
    fetchClip.mockClear();
    await voice.play('/b.mp3');
    await voice.playAll(['/b.mp3', '/c.mp3']);
    expect(fetchClip).not.toHaveBeenCalled();
    voice.setMuted(false);
    await voice.play('/b.mp3');
    expect(fetchClip).toHaveBeenCalledWith('/b.mp3');
  });

  it('is playing from the call on, also while the clip loads', () => {
    const { voice } = setup();
    void voice.play('/a.mp3');
    expect(voice.getStatus()).toBe('playing');
  });

  it('plays a sequence clip after clip and ends idle', async () => {
    const { audio, voice } = setup();
    const done = voice.playAll(['/a.mp3', null, '/b.mp3']);
    await vi.waitFor(() => expect(audio.play).toHaveBeenCalledTimes(1));
    expect(voice.getStatus()).toBe('playing');
    audio.fire('ended');
    await vi.waitFor(() => expect(audio.play).toHaveBeenCalledTimes(2));
    expect(voice.getStatus()).toBe('playing');
    audio.fire('ended');
    await done;
    expect(voice.getStatus()).toBe('idle');
  });

  it('a stop ends a sequence and a failure makes it unavailable', async () => {
    const { audio, voice } = setup();
    const done = voice.playAll(['/a.mp3', '/b.mp3']);
    await vi.waitFor(() => expect(audio.play).toHaveBeenCalledTimes(1));
    voice.stop();
    await done;
    expect(audio.play).toHaveBeenCalledTimes(1);
    expect(voice.getStatus()).toBe('idle');

    const bad = setup({ ok: false, status: 404 });
    await bad.voice.playAll(['/a.mp3', '/b.mp3']);
    expect(bad.voice.getStatus()).toBe('unavailable');
  });
});
