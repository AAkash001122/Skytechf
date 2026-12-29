import { useLayoutEffect, useState } from 'react';

const KEY = 'skytech-theme';

const saved = () => {
  try {
    return localStorage.getItem(KEY) === 'light' ? 'light' : 'dark';
  } catch {
    return 'dark';
  }
};

/** Light/dark theme for the public site. The attribute is removed on unmount, so the admin panel stays dark. */
export default function useTheme(enabled = true) {
  const [theme, setTheme] = useState(saved);

  useLayoutEffect(() => {
    if (!enabled) return undefined;
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem(KEY, theme);
    } catch {
      // Storage blocked: the choice lasts until reload.
    }
    return () => delete document.documentElement.dataset.theme;
  }, [theme, enabled]);

  return [theme, () => setTheme((t) => (t === 'light' ? 'dark' : 'light'))];
}
