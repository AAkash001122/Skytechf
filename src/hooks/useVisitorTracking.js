import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { track, actionFor } from '../analytics/track';

const PING_MS = 45000;

/** Records page views, key clicks and "still here" pings for the public site. */
export default function useVisitorTracking() {
  const { pathname } = useLocation();

  useEffect(() => {
    track('view', { path: pathname });
  }, [pathname]);

  useEffect(() => {
    const onClick = (e) => {
      const link = e.target.closest?.('a[href]');
      const name = link && actionFor(link);
      if (name) track('action', { name });
    };
    const ping = setInterval(() => {
      if (!document.hidden) track('ping');
    }, PING_MS);
    document.addEventListener('click', onClick, true);
    return () => {
      clearInterval(ping);
      document.removeEventListener('click', onClick, true);
    };
  }, []);
}
