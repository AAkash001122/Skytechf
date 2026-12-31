import { useEffect } from 'react';

const IDLE_MS = 30 * 60 * 1000;
const KEY = 'skytech-admin-active';

/** Signs the admin out after 30 minutes without any mouse, key or touch input, so an unattended screen does not stay open. */
export default function useIdleLogout(logout) {
  useEffect(() => {
    let last = Number(sessionStorage.getItem(KEY)) || Date.now();
    const check = () => { if (Date.now() - last > IDLE_MS) { sessionStorage.removeItem(KEY); logout(); return true; } return false; };
    const touch = () => {
      if (check()) return;
      last = Date.now();
      sessionStorage.setItem(KEY, String(last));
    };
    const events = ['pointerdown', 'pointermove', 'keydown', 'wheel', 'touchstart'];
    events.forEach((e) => window.addEventListener(e, touch, { passive: true }));
    const timer = setInterval(check, 30000);
    touch();
    return () => {
      clearInterval(timer);
      events.forEach((e) => window.removeEventListener(e, touch));
    };
  }, [logout]);
}
