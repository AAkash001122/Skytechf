import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Check, ExternalLink, LoaderCircle, MousePointer2, Save } from 'lucide-react';
import { api } from './api';
import { CURSORS } from '../theme/cursors';
import { usePalette } from '../theme/PaletteContext';
import { btnGhost, btnPrimary, cardClass } from './ui';

const loop = { duration: 2.6, repeat: Infinity, ease: 'easeInOut' };
const path = { x: [-55, 55, -55], y: [10, -10, 10] };

/** A small moving picture of each cursor style. */
function Preview({ id }) {
  return (
    <span aria-hidden="true" className="relative flex h-28 items-center justify-center overflow-hidden rounded-xl border border-line bg-bg">
      {id === 'comet' && [5, 4, 3, 2, 1].map((n) => (
        <motion.span key={n} className="absolute rounded-full bg-primary" style={{ width: 14 - n * 2, height: 14 - n * 2, opacity: 0.8 - n * 0.13 }} animate={path} transition={{ ...loop, delay: n * 0.08 }} />
      ))}
      <motion.span className="absolute flex items-center justify-center" animate={path} transition={loop}>
        {id === 'default' && <MousePointer2 size={28} className="fill-ink text-ink" />}
        {id === 'ring' && (
          <>
            <span className="size-10 rounded-full border-2 border-primary shadow-[0_0_14px_var(--color-primary)]" />
            <span className="absolute size-2 rounded-full bg-primary" />
          </>
        )}
        {id === 'glow' && (
          <>
            <span className="size-28 rounded-full opacity-50" style={{ background: 'radial-gradient(closest-side, var(--color-primary), transparent)' }} />
            <MousePointer2 size={20} className="absolute fill-ink text-ink" />
          </>
        )}
        {id === 'comet' && <span className="size-3.5 rounded-full bg-primary shadow-[0_0_14px_var(--color-primary)]" />}
        {id === 'target' && (
          <>
            <motion.span className="relative block size-10" animate={{ rotate: 360 }} transition={{ duration: 5, repeat: Infinity, ease: 'linear' }}>
              {['left-0 top-0 border-l-2 border-t-2', 'right-0 top-0 border-r-2 border-t-2', 'bottom-0 left-0 border-b-2 border-l-2', 'bottom-0 right-0 border-b-2 border-r-2'].map((c) => (
                <span key={c} className={`absolute size-3 border-primary ${c}`} />
              ))}
            </motion.span>
            <span className="absolute size-1.5 rounded-full bg-primary" />
          </>
        )}
      </motion.span>
    </span>
  );
}

export default function CursorControl() {
  const { cursor, setCursor, preview, setPreview } = usePalette();
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState(null); // { ok, text }
  const selected = preview ?? cursor;
  const changed = selected !== cursor;

  // Leaving the page without saving drops the tried cursor.
  useEffect(() => () => setPreview(null), [setPreview]);

  const save = async () => {
    setSaving(true);
    setMessage(null);
    try {
      const saved = await api('/theme', { method: 'PUT', body: { cursor: selected } });
      if (saved.cursor !== selected) throw new Error('The server is still updating. Try again in a few minutes.');
      setCursor(selected);
      setPreview(null);
      setMessage({ ok: true, text: 'Saved. The new cursor is now on the website and the admin panel.' });
    } catch (e) {
      setMessage({ ok: false, text: e.message });
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold sm:text-3xl">Cursor control</h1>
          <p className="mt-1 text-sm text-muted">Select a style to try it here, then press Save. Cursors show on computers with a mouse, not on phones.</p>
        </div>
        <a href="/" target="_blank" rel="noopener noreferrer" className={btnGhost}>
          <ExternalLink size={16} aria-hidden="true" /> View website
        </a>
      </div>

      <div role="radiogroup" aria-label="Cursor style" className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {CURSORS.map((c, i) => (
          <motion.button
            key={c.id}
            type="button"
            role="radio"
            aria-checked={selected === c.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.06 }}
            whileHover={{ y: -4 }}
            onClick={() => { setPreview(c.id); setMessage(null); }}
            className={`${cardClass} p-4 text-left ${selected === c.id ? 'border-primary! ring-2 ring-primary' : 'hover:border-accent/60'}`}
          >
            <Preview id={c.id} />
            <span className="mt-4 flex items-center justify-between gap-3">
              <span className="text-lg font-semibold">{c.name}</span>
              {cursor === c.id && <span className="rounded-full border border-success/40 bg-success/10 px-2.5 py-0.5 text-xs text-success">Active</span>}
              {selected === c.id && cursor !== c.id && <span className="inline-flex items-center gap-1 text-xs text-muted"><Check size={14} aria-hidden="true" /> Trying</span>}
            </span>
            <span className="mt-1 block text-sm text-muted">{c.note}</span>
          </motion.button>
        ))}
      </div>

      <div className={`${cardClass} mt-6 p-5`}>
        <p className="font-semibold">Test area</p>
        <p className="mt-1 text-sm text-muted">Move the mouse over the button, link and text box to feel the selected cursor.</p>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <button type="button" className={btnPrimary}>Button</button>
          <a href="#test" onClick={(e) => e.preventDefault()} className="text-sm font-semibold text-primary underline">A link</a>
          <input aria-label="Test text box" placeholder="Type here" className="min-w-0 flex-1 rounded-xl border border-line bg-bg px-4 py-2.5 text-sm" />
        </div>
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-end gap-3">
        {message && <p role="status" className={`mr-auto text-sm ${message.ok ? 'text-success' : 'text-primary-text'}`}>{message.text}</p>}
        {changed && <button type="button" className={btnGhost} onClick={() => setPreview(null)} disabled={saving}>Cancel</button>}
        <button type="button" className={btnPrimary} onClick={save} disabled={!changed || saving}>
          {saving ? <LoaderCircle size={16} aria-hidden="true" className="animate-spin" /> : <Save size={16} aria-hidden="true" />}
          Save
        </button>
      </div>
    </>
  );
}
