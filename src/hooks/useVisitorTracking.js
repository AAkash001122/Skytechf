import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { track, actionFor, newViewId } from '../analytics/track';

const PING_MS = 15000;

/** How far down the page the visitor has seen, in percent. */
const depth = () => {
  const height = document.documentElement.scrollHeight;
  return height ? Math.min(100, Math.round(((window.scrollY + window.innerHeight) / height) * 100)) : 0;
};

/** Records page views, time actually spent looking, scroll depth and key clicks for the public site. */
export default function useVisitorTracking() {
  const { pathname } = useLocation();
  const view = useRef(null);

  useEffect(() => {
    const v = { id: newViewId(), ms: 0, since: document.hidden ? null : Date.now(), scroll: 0 };
    view.current = v;
    track('view', { path: pathname, viewId: v.id });

    const pause = () => {
      if (v.since) v.ms += Date.now() - v.since;
      v.since = null;
    };
    const report = () => track('ping', { viewId: v.id, seconds: Math.round((v.ms + (v.since ? Date.now() - v.since : 0)) / 1000), scroll: v.scroll });
    const onScroll = () => { v.scroll = Math.max(v.scroll, depth()); };
    const onVisibility = () => {
      if (document.hidden) {
        pause();
        report();
      } else {
        v.since = Date.now();
        report();
      }
    };
    const first = setTimeout(onScroll, 800); // after the new page has rendered
    const ping = setInterval(() => { if (!document.hidden) report(); }, PING_MS);
    window.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      clearTimeout(first);
      clearInterval(ping);
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('visibilitychange', onVisibility);
      pause();
      report();
    };
  }, [pathname]);

  useEffect(() => {
    const onClick = (e) => {
      const link = e.target.closest?.('a[href]');
      const name = link && actionFor(link);
      if (name) track('action', { name });
    };
    document.addEventListener('click', onClick, true);
    return () => document.removeEventListener('click', onClick, true);
  }, []);
}
