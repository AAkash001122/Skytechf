import { useCallback, useEffect, useRef, useState } from 'react';
import { LoaderCircle, Save } from 'lucide-react';
import { btnGhost, btnPrimary } from './ui';

const COLORS = ['#ffffff', '#111111', '#22d3ee', '#d4af37', '#f97316', '#ef4444', '#22c55e'];
const MAX_SIDE = 1600;

/** Writes text on an uploaded picture, or on a plain card when there is no picture. */
export default function ImageStudio({ load, onSave, onCancel }) {
  const canvas = useRef(null);
  const [image, setImage] = useState(null);
  const [text, setText] = useState('Your text here');
  const [color, setColor] = useState('#ffffff');
  const [size, setSize] = useState(8); // percent of the picture width
  const [bold, setBold] = useState(true);
  const [spot, setSpot] = useState({ x: 0.5, y: 0.5 });
  const [ready, setReady] = useState(!load);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const loader = useRef(load);

  useEffect(() => {
    if (!loader.current) return;
    loader.current()
      .then((blob) => createImageBitmap(blob))
      .then((bitmap) => { setImage(bitmap); setReady(true); })
      .catch(() => setError('This picture could not be opened.'));
  }, []);

  useEffect(() => {
    if (!ready) return;
    const el = canvas.current;
    const scale = image ? Math.min(1, MAX_SIDE / Math.max(image.width, image.height)) : 1;
    el.width = image ? Math.round(image.width * scale) : 1200;
    el.height = image ? Math.round(image.height * scale) : 750;
    const ctx = el.getContext('2d');
    if (image) ctx.drawImage(image, 0, 0, el.width, el.height);
    else {
      const back = ctx.createLinearGradient(0, 0, el.width, el.height);
      back.addColorStop(0, '#0f172a');
      back.addColorStop(1, '#1e3a8a');
      ctx.fillStyle = back;
      ctx.fillRect(0, 0, el.width, el.height);
    }
    const px = (el.width * size) / 100;
    ctx.font = `${bold ? 700 : 400} ${px}px Inter, system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = color;
    ctx.shadowColor = color === '#111111' ? 'rgba(255,255,255,0.6)' : 'rgba(0,0,0,0.65)';
    ctx.shadowBlur = px * 0.18;
    const lines = text.split('\n');
    lines.forEach((line, i) => ctx.fillText(line, spot.x * el.width, spot.y * el.height + (i - (lines.length - 1) / 2) * px * 1.25));
  }, [ready, image, text, color, size, bold, spot]);

  const place = useCallback((e) => {
    const box = canvas.current.getBoundingClientRect();
    setSpot({ x: (e.clientX - box.left) / box.width, y: (e.clientY - box.top) / box.height });
  }, []);

  const save = () => {
    setSaving(true);
    canvas.current.toBlob(async (blob) => {
      try {
        await onSave(blob);
      } finally {
        setSaving(false);
      }
    }, 'image/png');
  };

  return (
    <div className="space-y-4">
      {error && <p role="alert" className="text-sm">{error}</p>}
      <canvas
        ref={canvas}
        aria-label="Picture preview. Click or drag to move the text."
        onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); place(e); }}
        onPointerMove={(e) => e.buttons === 1 && place(e)}
        className="max-h-[45vh] max-w-full touch-none rounded-xl border border-line mx-auto block"
      />
      <p className="text-center text-xs text-muted">Click or drag on the picture to move the text.</p>
      <textarea value={text} onChange={(e) => setText(e.target.value)} rows={2} maxLength={300} aria-label="Text on the picture" className="w-full rounded-xl border border-line bg-bg px-4 py-2.5 text-sm" />
      <div className="flex flex-wrap items-center gap-4">
        <div className="flex gap-1.5" role="radiogroup" aria-label="Text colour">
          {COLORS.map((c) => <button key={c} type="button" role="radio" aria-checked={color === c} aria-label={c} onClick={() => setColor(c)} className={`size-7 rounded-full border border-line ${color === c ? 'ring-2 ring-primary ring-offset-2 ring-offset-surface' : ''}`} style={{ backgroundColor: c }} />)}
        </div>
        <label className="flex items-center gap-2 text-xs text-muted">Size <input type="range" min="3" max="20" value={size} onChange={(e) => setSize(Number(e.target.value))} className="accent-[var(--color-primary)]" /></label>
        <label className="flex items-center gap-2 text-xs text-muted"><input type="checkbox" checked={bold} onChange={(e) => setBold(e.target.checked)} className="accent-[var(--color-primary)]" /> Bold</label>
      </div>
      <div className="flex justify-end gap-3 border-t border-line pt-4">
        <button type="button" className={btnGhost} onClick={onCancel} disabled={saving}>Back</button>
        <button type="button" className={btnPrimary} onClick={save} disabled={!ready || saving}>
          {saving ? <LoaderCircle size={15} aria-hidden="true" className="animate-spin" /> : <Save size={15} aria-hidden="true" />} Save image
        </button>
      </div>
    </div>
  );
}
