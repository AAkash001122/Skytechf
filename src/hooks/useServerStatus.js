import { useEffect, useState } from 'react';

const API_URL = import.meta.env.VITE_API_URL ?? '';

/** Times a real request to the server: { online, ms, build }, or null until the first answer. */
export default function useServerStatus(everyMs = 30000) {
  const [status, setStatus] = useState(null);
  useEffect(() => {
    let alive = true;
    const ping = async () => {
      if (document.hidden) return;
      const from = performance.now();
      try {
        const res = await fetch(`${API_URL}/api/health`, { cache: 'no-store' });
        const data = await res.json();
        if (alive) setStatus({ online: res.ok, ms: Math.round(performance.now() - from), build: data.commit ?? '' });
      } catch {
        if (alive) setStatus({ online: false, ms: 0, build: '' });
      }
    };
    ping();
    const timer = setInterval(ping, everyMs);
    return () => {
      alive = false;
      clearInterval(timer);
    };
  }, [everyMs]);
  return status;
}
