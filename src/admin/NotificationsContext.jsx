import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { mailPlatforms, platforms } from '../config/workLinks';
import { api } from './api';

const NotificationsContext = createContext(null);
export const useNotifications = () => useContext(NotificationsContext);

const POLL_MS = 10000;

/** Short two-note alert made in the browser, so no audio file is needed. */
function chime() {
  try {
    const ctx = new AudioContext();
    [880, 1320].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const at = ctx.currentTime + i * 0.14;
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.0001, at);
      gain.gain.exponentialRampToValueAtTime(0.18, at + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.3);
      osc.connect(gain).connect(ctx.destination);
      osc.start(at);
      osc.stop(at + 0.32);
    });
    setTimeout(() => ctx.close(), 800);
  } catch { /* sound not available */ }
}

/**
 * Polls /api/admin/notifications. Read state lives in MongoDB (Lead.isRead), so the count
 * survives refreshes and logins; this provider only mirrors it. When `enabled` is false (no admin
 * signed in) it makes no requests and reports zero, so public visitors never poll or see counts.
 */
export function NotificationsProvider({ enabled = true, children }) {
  const [unread, setUnread] = useState(0);
  const [items, setItems] = useState([]);
  const [toast, setToast] = useState(null);
  const [online, setOnline] = useState(0);
  const [visitAlert, setVisitAlert] = useState(null);
  const lastVisit = useRef(undefined); // undefined until the first fetch, so an old visit does not alert
  const [visits, setVisits] = useState([]);
  const [seenAt, setSeenAt] = useState(() => Number(localStorage.getItem('skytech-visits-seen')) || 0);
  const [sound, setSound] = useState(() => localStorage.getItem('skytech-alert-sound') !== 'off');
  const soundOn = useRef(sound);
  const [github, setGithub] = useState(null); // Work Hub data; null until loaded
  const [mail, setMail] = useState(null); // Gmail: job platform mails and the latest inbox
  const seenMail = useRef(null); // null until the first fetch, so old mail does not pop up
  const seen = useRef(null); // ids already known; null until the first fetch so old unread messages do not toast

  const refresh = useCallback(async () => {
    try {
      const d = await api('/notifications');
      setUnread(d.unread);
      setItems(d.items);
      setOnline(d.online ?? 0);
      const list = d.visits ?? [];
      setVisits(list);
      const visit = list[0];
      if (lastVisit.current !== undefined && visit && visit._id !== lastVisit.current) {
        const alert = {
          title: visit.firstVisit ? 'New visitor on your website' : 'A visitor came back',
          text: `${visit.deviceName || visit.device} · ${visit.browser} · ${visit.path}`,
          ip: visit.ip,
        };
        setVisitAlert(alert);
        if (soundOn.current) chime();
        if (document.hidden && window.Notification?.permission === 'granted') {
          new window.Notification(alert.title, { body: `${alert.text}\nIP ${visit.ip || 'unknown'}`, tag: 'skytech-visit' });
        }
      }
      lastVisit.current = visit?._id ?? null;
      if (seen.current) {
        const fresh = d.items.filter((i) => !seen.current.has(i._id));
        if (fresh.length) setToast(fresh[0]);
      }
      seen.current = new Set(d.items.map((i) => i._id));
    } catch { /* transient network errors: keep the last known state */ }
  }, []);

  useEffect(() => {
    if (!enabled) {
      seen.current = null;
      setUnread(0);
      setItems([]);
      setToast(null);
      lastVisit.current = undefined;
      setOnline(0);
      setVisitAlert(null);
      setVisits([]);
      return undefined;
    }
    refresh();
    const timer = setInterval(() => { if (!document.hidden || window.Notification?.permission === 'granted') refresh(); }, POLL_MS);
    const onVisible = () => { if (!document.hidden) refresh(); };
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [enabled, refresh]);

  // GitHub is polled less often than messages; the server caches it for a minute anyway.
  useEffect(() => {
    if (!enabled) {
      setGithub(null);
      setMail(null);
      seenMail.current = null;
      return undefined;
    }
    const load = () => {
      api('/github').then(setGithub).catch((e) => setGithub((g) => g ?? { failed: e.message }));
      api('/work-mail')
        .then((d) => {
          setMail(d);
          if (!d.connected) return;
          const all = [...(d.items ?? []), ...(d.inbox ?? [])];
          const fresh = seenMail.current && all.find((m) => m.unread && !seenMail.current.has(m.id));
          if (fresh) {
            const platform = platforms.find((p) => p.id === fresh.source);
            setVisitAlert({
              title: platform ? `New ${platform.name} alert` : `New mail from ${fresh.from}`,
              text: fresh.subject,
              to: platform ? `/admin/hub/${platform.id}` : '/admin/gmail',
            });
            if (soundOn.current) chime();
            if (document.hidden && window.Notification?.permission === 'granted') {
              new window.Notification(platform ? `New ${platform.name} alert` : `New mail from ${fresh.from}`, { body: fresh.subject, tag: 'skytech-mail' });
            }
          }
          seenMail.current = new Set(all.map((m) => m.id));
        })
        .catch((e) => setMail((m) => m ?? { failed: e.message, items: [] }));
    };
    load();
    const timer = setInterval(() => { if (!document.hidden) load(); }, 60000);
    return () => clearInterval(timer);
  }, [enabled]);

  useEffect(() => {
    if (!toast) return undefined;
    const t = setTimeout(() => setToast(null), 7000);
    return () => clearTimeout(t);
  }, [toast]);

  useEffect(() => {
    if (!visitAlert) return undefined;
    const t = setTimeout(() => setVisitAlert(null), 10000);
    return () => clearTimeout(t);
  }, [visitAlert]);

  const workUnread = useMemo(() => {
    const count = (source) => mail?.items?.filter((m) => m.source === source && m.unread).length ?? 0;
    return { ...Object.fromEntries(mailPlatforms.map((p) => [p.id, count(p.id)])), github: github?.notifications?.length ?? 0 };
  }, [mail, github]);

  const unseenVisits = visits.filter((v) => new Date(v.startedAt).getTime() > seenAt).length;
  const markVisitsSeen = useCallback(() => {
    const now = Date.now();
    localStorage.setItem('skytech-visits-seen', String(now));
    setSeenAt(now);
  }, []);
  const toggleSound = useCallback(() => {
    setSound((on) => {
      soundOn.current = !on;
      localStorage.setItem('skytech-alert-sound', on ? 'off' : 'on');
      if (!on) chime();
      return !on;
    });
  }, []);

  const value = useMemo(
    () => ({ unread, items, toast, dismissToast: () => setToast(null), refresh, online, visitAlert, dismissVisit: () => setVisitAlert(null), github, mail, workUnread, visits, seenAt, unseenVisits, markVisitsSeen, sound, toggleSound }),
    [unread, items, toast, refresh, online, visitAlert, github, mail, workUnread, visits, seenAt, unseenVisits, markVisitsSeen, sound, toggleSound],
  );
  return <NotificationsContext.Provider value={value}>{children}</NotificationsContext.Provider>;
}
