import { clipUrl, voiceAttributions } from './manifest';
import { MUTE_KEY, readMuted, writeMuted } from './storage';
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

describe('mute storage', () => {
  beforeEach(() => localStorage.clear());
  it('persists under choke-aid:v1:audio-muted', () => {
    expect(readMuted()).toBe(false);
    writeMuted(true);
    expect(localStorage.getItem('choke-aid:v1:audio-muted')).toBe('1');
    expect(MUTE_KEY).toBe('choke-aid:v1:audio-muted');
    expect(readMuted()).toBe(true);
    writeMuted(false);
    expect(readMuted()).toBe(false);
  });
  it('survives a throwing storage', () => {
    const spy = vi
      .spyOn(Storage.prototype, 'getItem')
      .mockImplementation(() => {
        throw new Error('denied');
      });
    expect(readMuted()).toBe(false);
    spy.mockRestore();
    const set = vi
      .spyOn(Storage.prototype, 'setItem')
      .mockImplementation(() => {
        throw new Error('denied');
      });
    expect(() => writeMuted(true)).not.toThrow();
    set.mockRestore();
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
