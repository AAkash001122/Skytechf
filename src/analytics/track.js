import { projects } from '../config/projects';

// Anonymous visit tracking. Nothing is sent for the admin's own browser or when the visitor asks not to be tracked.
const API_URL = import.meta.env.VITE_API_URL ?? '';
const OPT_OUT = 'skytech-no-track';
const COUNT_ME = 'skytech-count-me';
const SESSION_GAP_MS = 30 * 60 * 1000;

/** Called by the admin panel so your own visits are not counted. */
export const excludeThisBrowser = () => {
  try {
    if (!localStorage.getItem(COUNT_ME)) localStorage.setItem(OPT_OUT, '1');
  } catch { /* storage blocked */ }
};

export const countsThisBrowser = () => {
  try {
    return !localStorage.getItem(OPT_OUT);
  } catch {
    return false;
  }
};

/** Lets the admin count their own visits, for testing. */
export const setCountThisBrowser = (on) => {
  try {
    if (on) {
      localStorage.setItem(COUNT_ME, '1');
      localStorage.removeItem(OPT_OUT);
    } else {
      localStorage.removeItem(COUNT_ME);
      localStorage.setItem(OPT_OUT, '1');
    }
  } catch { /* storage blocked */ }
};

const newId = () =>
  globalThis.crypto?.randomUUID?.() ?? `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}-${Math.random().toString(36).slice(2, 12)}`;

function ids() {
  let visitorId = localStorage.getItem('skytech-visitor');
  if (!visitorId) {
    visitorId = newId();
    localStorage.setItem('skytech-visitor', visitorId);
  }
  // A visit ends after 30 minutes without activity.
  const [savedId, seen] = (localStorage.getItem('skytech-visit') ?? '').split('|');
  const sessionId = savedId && Date.now() - Number(seen) < SESSION_GAP_MS ? savedId : newId();
  localStorage.setItem('skytech-visit', `${sessionId}|${Date.now()}`);
  return { visitorId, sessionId };
}

function referrerHost() {
  try {
    const host = new URL(document.referrer).hostname;
    return host === window.location.hostname ? '' : host.replace(/^www\./, '');
  } catch {
    return '';
  }
}

let last = { key: '', at: 0 };

// Device model, where the browser offers it (Chrome on Android mostly).
const model = Promise.resolve(navigator.userAgentData?.getHighEntropyValues?.(['model']))
  .then((v) => v?.model ?? '')
  .catch(() => '');

export const newViewId = newId;

export function track(type, data = {}) {
  try {
    if (localStorage.getItem(OPT_OUT) || navigator.doNotTrack === '1' || navigator.globalPrivacyControl) return;
    // React StrictMode runs effects twice in development; do not count that as two views.
    const key = `${type}:${data.path ?? data.name ?? ''}`;
    if (type !== 'ping' && key === last.key && Date.now() - last.at < 1000) return;
    last = { key, at: Date.now() };

    const payload = {
      type,
      ...ids(),
      ...data,
      referrer: referrerHost(),
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      language: navigator.language,
      screen: `${window.screen.width}x${window.screen.height}`,
    };
    const send = (extra) =>
      fetch(`${API_URL}/api/activity`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        keepalive: true,
        body: JSON.stringify({ ...payload, ...extra }),
      }).catch(() => {});
    // Only a page view needs the model; other reports go at once, even while the tab is closing.
    if (type === 'view') model.then((m) => send({ model: m }));
    else send();
  } catch { /* tracking must never break the site */ }
}

/** Name for a clicked link worth reporting, or null. */
export function actionFor(link) {
  const href = link.getAttribute('href') ?? '';
  if (href.startsWith('https://wa.me/')) return 'WhatsApp click';
  if (href.startsWith('tel:')) return 'Phone call click';
  if (href.startsWith('mailto:')) return 'Email click';
  if (href === '/contact') return 'Get a quote / contact click';
  const host = link.hostname.replace(/^www\./, '');
  if (projects.some((p) => p.liveUrl && new URL(p.liveUrl).hostname.replace(/^www\./, '') === host)) return `Opened project: ${host}`;
  return null;
}
