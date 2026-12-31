import '@testing-library/jest-dom/vitest';
import { resetVoicePlayer } from './audio/voice';

beforeEach(() => {
  resetVoicePlayer();
  // jsdom does not implement media playback.
  HTMLMediaElement.prototype.play = () => Promise.resolve();
  HTMLMediaElement.prototype.pause = () => {};
  window.location.hash = '';
  // Tests skip the launch disclaimer unless they clear this flag.
  sessionStorage.setItem('choke-aid:disclaimer-seen', '1');
});
