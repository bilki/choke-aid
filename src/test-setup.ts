import '@testing-library/jest-dom/vitest';

beforeEach(() => {
  window.location.hash = '';
  // Tests skip the launch disclaimer unless they clear this flag.
  sessionStorage.setItem('choke-aid:disclaimer-seen', '1');
});
