import { registerSW } from 'virtual:pwa-register';

/**
 * Update flow: one check at launch, the new service worker downloads in the
 * background and waits. Nothing reloads until the user taps the update toast.
 */
export interface UpdateState {
  /** A new version is installed and waiting. */
  needRefresh: boolean;
  /** The toast is visible (false after dismiss or a protocol button press). */
  toastVisible: boolean;
}

let state: UpdateState = { needRefresh: false, toastVisible: false };
const listeners = new Set<() => void>();
let updateSW: ((reload?: boolean) => Promise<void>) | null = null;
let started = false;

function set(next: UpdateState) {
  state = next;
  listeners.forEach((l) => l());
}

export function subscribeUpdate(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getUpdateState(): UpdateState {
  return state;
}

/** Registers the service worker once. No timers or visibility polling. */
export function startUpdateCheck(): void {
  if (started) return;
  started = true;
  updateSW = registerSW({
    immediate: true,
    onNeedRefresh() {
      set({ needRefresh: true, toastVisible: true });
    },
  });
}

/** Hides the toast. The waiting update stays installed and applies on next launch. */
export function dismissUpdate(): void {
  if (state.toastVisible) set({ ...state, toastVisible: false });
}

/** Activates the waiting worker and reloads. Only call from a user tap. */
export function applyUpdate(): void {
  void updateSW?.(true);
}

/** Test helper. */
export function resetUpdateStateForTests(): void {
  started = false;
  updateSW = null;
  state = { needRefresh: false, toastVisible: false };
  listeners.clear();
}
