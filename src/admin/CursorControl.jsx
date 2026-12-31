import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ExternalLink, LoaderCircle, MousePointer2, Save } from 'lucide-react';
import { api } from './api';
import { CURSORS } from '../theme/cursors';
import { usePalette } from '../theme/PaletteContext';
import { btnGhost, btnPrimary, cardClass } from './ui';

const loop = { duration: 2.6, repeat: Infinity, ease: 'easeInOut' };
const path = { x: [-55, 55, -55], y: [10, -10, 10] };

/** A small moving picture of each cursor style. */
function Preview({ id, label }) {
  return (
    <span aria-hidden="true" className="relative flex h-28 items-center justify-center overflow-hidden rounded-xl border border-line bg-bg">
      {id === 'comet' && [5, 4, 3, 2, 1].map((n) => (
        <motion.span key={n} className="absolute rounded-full bg-primary" style={{ width: 14 - n * 2, height: 14 - n * 2, opacity: 0.8 - n * 0.13 }} animate={path} transition={{ ...loop, delay: n * 0.08 }} />
      ))}
      <motion.span className="absolute flex items-center justify-center" animate={id === 'name' ? { x: [-40, -32, -40], y: [-18, -14, -18] } : path} transition={loop}>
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
        {id === 'name' && (
          <span className="relative block">
            <motion.span className="absolute -left-1.5 -top-1 size-7 rounded-full border border-dashed border-primary/70" animate={{ rotate: 360 }} transition={{ duration: 6, repeat: Infinity, ease: 'linear' }} />
            <MousePointer2 size={18} className="relative fill-primary text-white drop-shadow-[0_0_6px_var(--color-primary)]" />
            <span className="absolute left-4 top-5 flex items-center gap-1 overflow-hidden whitespace-nowrap rounded border border-primary/60 bg-[#030712] px-2 py-1 font-mono text-[11px] font-bold text-white shadow-[0_0_10px_var(--color-primary)]">
              <svg viewBox="-12 -12 24 24" className="size-6 rounded-full bg-white" fill="none" strokeLinecap="round" strokeLinejoin="round">
                <path d="M-7.5 6L-.5-6.5V6M-4.4 2H-.5" stroke="#0b1733" strokeWidth="2.2" />
                <path d="M7-6.2L.3.2L7.2 6" stroke="#2563eb" strokeWidth="2.4" />
              </svg>
              <span className="uppercase tracking-widest">{label}</span>
              <motion.span className="absolute bottom-0 left-0 h-px bg-primary" animate={{ width: ['0%', '100%'] }} transition={{ duration: 2.2, repeat: Infinity, ease: 'linear' }} />
            </span>
          </span>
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
  const { cursor, setCursor, cursorName, setCursorName, cursorTag, setCursorTag, preview, setPreview } = usePalette();
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState(null); // { ok, text }
  const [name, setName] = useState(null); // null until the admin types
  const selected = preview ?? cursor;
  const typed = name ?? cursorName;
  const [tag, setTag] = useState(null);
  const typedTag = tag ?? cursorTag;

  useEffect(() => () => setPreview(null), [setPreview]);

  // Saves at once: there is no separate step between choosing and applying.
  const apply = async (body, text) => {
    setSaving(true);
    setMessage(null);
    try {
      const saved = await api('/theme', { method: 'PUT', body });
      if (Object.entries(body).some(([key, value]) => saved[key] !== value)) throw new Error('The server is still updating. Try again in a few minutes.');
      setCursor(saved.cursor);
      setCursorName(saved.cursorName);
      setName(null);
      setCursorTag(saved.cursorTag);
      setTag(null);
      setMessage({ ok: true, text });
    } catch (e) {
      setMessage({ ok: false, text: e.message });
    } finally {
      setPreview(null);
      setSaving(false);
    }
  };

  const choose = (c) => {
    if (saving || c.id === cursor) return;
    setPreview(c.id); // shows it immediately, while it is being saved
    apply({ cursor: c.id }, `${c.name} is now live on the website and the admin panel.`);
  };

  const saveName = (e) => {
    e.preventDefault();
    const clean = typed.trim();
    if (!clean || saving) return;
    setPreview('name');
    apply({ cursor: 'name', cursorName: clean, cursorTag: typedTag.trim() }, `"${clean}" cursor is now live on the website and the admin panel.`);
  };

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold sm:text-3xl">Cursor control</h1>
          <p className="mt-1 text-sm text-muted">Click a style and it is applied at once. Cursors show on computers with a mouse, not on phones.</p>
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
            onClick={() => choose(c)}
            className={`${cardClass} p-4 text-left ${selected === c.id ? 'border-primary! ring-2 ring-primary' : 'hover:border-accent/60'}`}
          >
            <Preview id={c.id} label={typed.trim() || 'Kaash'} />
            <span className="mt-4 flex items-center justify-between gap-3">
              <span className="text-lg font-semibold">{c.name}</span>
              {selected === c.id && saving && <LoaderCircle size={16} aria-label="Applying" className="animate-spin text-primary" />}
              {cursor === c.id && !saving && <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} className="rounded-full border border-success/40 bg-success/10 px-2.5 py-0.5 text-xs text-success">Active</motion.span>}
            </span>
            <span className="mt-1 block text-sm text-muted">{c.note}</span>
          </motion.button>
        ))}
      </div>

      {message && <p role="status" className={`mt-4 text-sm ${message.ok ? 'text-success' : 'text-primary-text'}`}>{message.text}</p>}

      <form onSubmit={saveName} className={`${cardClass} mt-6 p-5`}>
        <label htmlFor="cursor-name" className="font-semibold">Name on the Signature cursor</label>
        <p className="mt-1 text-sm text-muted">Up to 14 characters. Every visitor on a computer sees it.</p>
        <label htmlFor="cursor-tag" className="mt-4 block text-sm font-semibold">Text under the name</label>
        <input id="cursor-tag" value={typedTag} onChange={(e) => setTag(e.target.value)} maxLength={18} placeholder="e.g. 03.10.22" className="mt-1.5 w-full rounded-xl border border-line bg-bg px-4 py-2.5 text-sm font-semibold" />
        <p className="mt-1.5 text-xs text-muted">Also shown as a badge in the admin panel. Leave empty to show READY and the mouse position on the cursor.</p>
        <div className="mt-4 flex flex-wrap gap-3">
          <input id="cursor-name" value={typed} onChange={(e) => setName(e.target.value)} maxLength={14} className="min-w-0 flex-1 rounded-xl border border-line bg-bg px-4 py-2.5 text-sm font-semibold" />
          <button type="submit" className={btnPrimary} disabled={saving || !typed.trim() || (cursor === 'name' && typed.trim() === cursorName && typedTag.trim() === cursorTag)}>
            {saving ? <LoaderCircle size={16} aria-hidden="true" className="animate-spin" /> : <Save size={16} aria-hidden="true" />}
            Save and apply
          </button>
        </div>
      </form>

      <div className={`${cardClass} mt-6 p-5`}>
        <p className="font-semibold">Test area</p>
        <p className="mt-1 text-sm text-muted">Move the mouse over the button, link and text box to feel the selected cursor.</p>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <button type="button" className={btnPrimary}>Button</button>
          <a href="#test" onClick={(e) => e.preventDefault()} className="text-sm font-semibold text-primary underline">A link</a>
          <input aria-label="Test text box" placeholder="Type here" className="min-w-0 flex-1 rounded-xl border border-line bg-bg px-4 py-2.5 text-sm" />
        </div>
      </div>
    </>
  );
}
