/** Keeps the screen on (Screen Wake Lock). Resolves to a release function; a no-op where unsupported. */
export async function keepAwake(): Promise<() => void> {
  if (typeof navigator === 'undefined' || !navigator.wakeLock) return () => {};

  let active = true;
  let sentinel: WakeLockSentinel | undefined;

  async function acquire() {
    try {
      const s = await navigator.wakeLock.request('screen');
      if (active) {
        void sentinel?.release().catch(() => {}); // never hold two locks
        sentinel = s;
      }
      else void s.release().catch(() => {}); // released while the request was in flight
    } catch {
      // iOS throws when the page is not visible, or the lock is refused: keep going without it.
    }
  }

  // iOS drops the lock when the page is hidden; take it again when the page comes back.
  const onVisible = () => {
    if (active && document.visibilityState === 'visible') void acquire();
  };
  document.addEventListener('visibilitychange', onVisible);
  await acquire();

  return () => {
    if (!active) return;
    active = false;
    document.removeEventListener('visibilitychange', onVisible);
    void sentinel?.release().catch(() => {});
    sentinel = undefined;
  };
}
