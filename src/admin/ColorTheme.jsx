import { useState } from 'react';
import { Check, ExternalLink, LoaderCircle, Save } from 'lucide-react';
import { api } from './api';
import { PALETTES } from '../theme/palettes';
import { usePalette } from '../theme/PaletteContext';
import { btnGhost, btnPrimary, cardClass } from './ui';

export default function ColorTheme() {
  const { palette, setPalette } = usePalette();
  const [picked, setPicked] = useState(null); // null until the admin selects a card
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState(null); // { ok, text }

  const selected = picked ?? palette;
  const changed = selected !== palette;

  const save = async () => {
    setSaving(true);
    setMessage(null);
    try {
      await api('/theme', { method: 'PUT', body: { palette: selected } });
      setPalette(selected);
      setPicked(null);
      setMessage({ ok: true, text: 'Saved. The new colour is now on the website and the admin panel.' });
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
          <h1 className="text-2xl font-bold sm:text-3xl">Change color</h1>
          <p className="mt-1 text-sm text-muted">Select a colour, then press Save. It applies to the website and the admin panel.</p>
        </div>
        <a href="/" target="_blank" rel="noopener noreferrer" className={btnGhost}>
          <ExternalLink size={16} aria-hidden="true" /> View website
        </a>
      </div>

      <div role="radiogroup" aria-label="Website colour" className="mt-6 grid gap-4 sm:grid-cols-2">
        {PALETTES.map((p) => (
          <button
            key={p.id}
            type="button"
            role="radio"
            aria-checked={selected === p.id}
            onClick={() => { setPicked(p.id); setMessage(null); }}
            className={`${cardClass} p-5 text-left transition-all hover:-translate-y-0.5 ${selected === p.id ? 'border-primary! ring-2 ring-primary' : 'hover:border-accent/60'}`}
          >
            <span aria-hidden="true" className="flex h-16 overflow-hidden rounded-xl border border-line">
              {p.colors.map((c) => <span key={c} className="flex-1" style={{ backgroundColor: c }} />)}
            </span>
            <span className="mt-4 flex items-center justify-between gap-3">
              <span className="text-lg font-semibold">{p.name}</span>
              {palette === p.id && <span className="rounded-full border border-success/40 bg-success/10 px-2.5 py-0.5 text-xs text-success">Active</span>}
              {selected === p.id && palette !== p.id && <span className="inline-flex items-center gap-1 text-xs text-muted"><Check size={14} aria-hidden="true" /> Selected</span>}
            </span>
            <span className="mt-1 block text-sm text-muted">{p.note}</span>
          </button>
        ))}
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-end gap-3">
        {message && <p role="status" className={`mr-auto text-sm ${message.ok ? 'text-success' : 'text-primary-text'}`}>{message.text}</p>}
        {changed && <button type="button" className={btnGhost} onClick={() => setPicked(null)} disabled={saving}>Cancel</button>}
        <button type="button" className={btnPrimary} onClick={save} disabled={!changed || saving}>
          {saving ? <LoaderCircle size={16} aria-hidden="true" className="animate-spin" /> : <Save size={16} aria-hidden="true" />}
          Save
        </button>
      </div>
    </>
  );
}
