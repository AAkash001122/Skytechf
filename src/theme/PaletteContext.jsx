import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useState } from 'react';
import { isPalette } from './palettes';
import { isCursor } from './cursors';

const API_URL = import.meta.env.VITE_API_URL ?? '';
const KEY = 'skytech-palette';
const CURSOR_KEY = 'skytech-cursor';
const NAME_KEY = 'skytech-cursor-name';
const TAG_KEY = 'skytech-cursor-tag';
const DEFAULT_TAG = '03.10.22';

const cachedTag = () => {
  try {
    return localStorage.getItem(TAG_KEY) ?? DEFAULT_TAG;
  } catch {
    return DEFAULT_TAG;
  }
};

const cachedCursor = () => {
  try {
    const id = localStorage.getItem(CURSOR_KEY);
    return isCursor(id) ? id : 'default';
  } catch {
    return 'default';
  }
};

const cachedName = () => {
  try {
    return localStorage.getItem(NAME_KEY) || 'Kaash';
  } catch {
    return 'Kaash';
  }
};

// The last known choice is cached so the default colours do not flash first on the next visit.
const cached = () => {
  try {
    const id = localStorage.getItem(KEY);
    return isPalette(id) ? id : 'default';
  } catch {
    return 'default';
  }
};

const PaletteContext = createContext({ palette: 'default', setPalette: () => {}, cursor: 'default', setCursor: () => {}, cursorName: 'Kaash', setCursorName: () => {}, cursorTag: DEFAULT_TAG, setCursorTag: () => {}, preview: null, setPreview: () => {} });
export const usePalette = () => useContext(PaletteContext);

/** The colour theme and cursor saved in the admin panel, applied to the whole app (website and admin). */
export function PaletteProvider({ children }) {
  const [palette, setState] = useState(cached);
  const [cursor, setCursorState] = useState(cachedCursor);
  const [cursorName, setNameState] = useState(cachedName);
  const setCursorName = useCallback((name) => {
    if (typeof name !== 'string' || !name) return;
    setNameState(name);
    try {
      localStorage.setItem(NAME_KEY, name);
    } catch { /* storage blocked */ }
  }, []);
  const [cursorTag, setTagState] = useState(cachedTag);
  const setCursorTag = useCallback((tag) => {
    if (typeof tag !== 'string') return; // an empty text is a real choice
    setTagState(tag);
    try {
      localStorage.setItem(TAG_KEY, tag);
    } catch { /* storage blocked */ }
  }, []);
  const [preview, setPreview] = useState(null); // cursor being tried in the admin panel, not saved yet

  const setCursor = useCallback((id) => {
    if (!isCursor(id)) return;
    setCursorState(id);
    try {
      localStorage.setItem(CURSOR_KEY, id);
    } catch { /* storage blocked */ }
  }, []);

  const setPalette = useCallback((id) => {
    if (!isPalette(id)) return;
    setState(id);
    try {
      localStorage.setItem(KEY, id);
    } catch { /* storage blocked */ }
  }, []);

  useEffect(() => {
    const load = () =>
      fetch(`${API_URL}/api/settings/theme`)
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          if (!d?.ok) return;
          setPalette(d.palette);
          setCursor(d.cursor);
          setCursorName(d.cursorName);
          setCursorTag(d.cursorTag);
        })
        .catch(() => {}); // server unreachable: keep the current colours
    const onVisible = () => { if (!document.hidden) load(); };
    // Other open tabs in the same browser change the moment the admin saves.
    const onStorage = (e) => {
      if (e.key === KEY && isPalette(e.newValue)) setState(e.newValue);
      if (e.key === CURSOR_KEY && isCursor(e.newValue)) setCursorState(e.newValue);
      if (e.key === NAME_KEY && e.newValue) setNameState(e.newValue);
      if (e.key === TAG_KEY && e.newValue !== null) setTagState(e.newValue);
    };
    load();
    document.addEventListener('visibilitychange', onVisible);
    window.addEventListener('storage', onStorage);
    return () => {
      document.removeEventListener('visibilitychange', onVisible);
      window.removeEventListener('storage', onStorage);
    };
  }, [setPalette, setCursor, setCursorName, setCursorTag]);

  useLayoutEffect(() => {
    if (palette === 'default') delete document.documentElement.dataset.palette;
    else document.documentElement.dataset.palette = palette;
  }, [palette]);

  return <PaletteContext.Provider value={{ palette, setPalette, cursor, setCursor, cursorName, setCursorName, cursorTag, setCursorTag, preview, setPreview }}>{children}</PaletteContext.Provider>;
}
