// Tells the server about errors and crashes in a visitor's browser, so they can be seen in the admin panel.
const API_URL = import.meta.env.VITE_API_URL ?? '';
const ALIVE = 'skytech-alive';
const sent = new Set();

export function report(kind, message, path = window.location.pathname) {
  const text = String(message || 'unknown').slice(0, 300);
  if (sent.has(text) || sent.size >= 5) return; // a repeating error is reported once
  sent.add(text);
  fetch(`${API_URL}/api/report`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ kind, message: text, path, screen: `${window.innerWidth}x${window.innerHeight}` }),
    keepalive: true,
  }).catch(() => {});
}

export function watchForProblems() {
  window.addEventListener('error', (e) => { if (e.message) report('error', `${e.message} (${String(e.filename).split('/').pop()}:${e.lineno})`); });
  window.addEventListener('unhandledrejection', (e) => {
    const text = String(e.reason?.message ?? e.reason);
    if (!/play\(\)|user didn't interact|NotAllowedError|AbortError|Failed to fetch|Load failed/i.test(text)) report('error', text);
  });

  // A page that leaves normally clears its mark. A mark left behind means the browser killed the page (usually out of memory).
  try {
    const left = sessionStorage.getItem(ALIVE);
    const phone = window.matchMedia('(pointer: coarse)').matches;
    if (left) report('crash', `The browser closed the page without warning at scroll position ${left}`);
    else if (phone && performance.getEntriesByType('navigation')[0]?.type === 'reload') report('reload', 'The page was reloaded (pull down, reload button or browser)');

    const mark = () => sessionStorage.setItem(ALIVE, String(Math.round(window.scrollY)));
    let timer = 0;
    mark();
    window.addEventListener('scroll', () => { if (!timer) timer = setTimeout(() => { timer = 0; mark(); }, 400); }, { passive: true });
    window.addEventListener('pagehide', () => { clearTimeout(timer); timer = 0; sessionStorage.removeItem(ALIVE); });
    window.addEventListener('pageshow', (e) => { if (e.persisted) mark(); });
    // A phone may discard a page left in the background: that is not a crash.
    document.addEventListener('visibilitychange', () => { if (document.hidden) { clearTimeout(timer); timer = 0; sessionStorage.removeItem(ALIVE); } else mark(); });
  } catch { /* storage blocked */ }
}
