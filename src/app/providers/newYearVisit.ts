// The API owns eligibility. An already open page may otherwise make no requests at midnight.
const start = Date.parse('2027-01-01T00:00:00+05:00');
const end = start + 60_000;

export const scheduleNewYearVisit = (refresh: () => Promise<unknown>) => {
  const now = Date.now();
  if (now >= end || now < start - 86_400_000) return;

  // Spread open tabs across the first few seconds instead of refreshing everyone at once.
  const target = start + 2_000 + Math.floor(Math.random() * 8_000);
  let timer: ReturnType<typeof setTimeout>;
  let stopped = false;

  function cancel() {
    stopped = true;
    clearTimeout(timer);
    document.removeEventListener('visibilitychange', check);
  }

  function check() {
    if (stopped) return;
    clearTimeout(timer);
    const at = Date.now();
    if (at >= end) return cancel();
    if (at < target) {
      timer = setTimeout(check, target - at);
      return;
    }
    if (document.visibilityState !== 'visible') {
      timer = setTimeout(cancel, end - at);
      return;
    }
    cancel();
    void refresh().catch(() => {});
  }

  document.addEventListener('visibilitychange', check);
  check();
  return cancel;
};
