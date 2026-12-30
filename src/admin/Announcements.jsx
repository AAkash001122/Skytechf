import { useCallback, useEffect, useState } from 'react';
import { Eye, Megaphone, Pencil, Save, Trash2 } from 'lucide-react';
import { Announcement } from '../components/AnnouncementPopup';
import { announcementStyles, styleOf } from '../config/announcements';
import { api } from './api';
import { btnDanger, btnGhost, btnPrimary, cardClass, ConfirmDialog, Skeleton } from './ui';

const EMPTY = { title: '', message: '', style: 'general', delaySeconds: 5, enabled: true, startsOn: '', endsOn: '', buttonLabel: '', buttonUrl: '' };
const field = 'mt-1.5 w-full rounded-xl border border-line bg-bg px-3.5 py-2.5 text-sm outline-none focus:border-primary';
const today = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date());

/** What visitors get right now: the newest announcement that is on and inside its dates. */
function statusOf(item, liveId) {
  const day = today();
  if (!item.enabled) return ['Off', 'border-line text-muted'];
  if (item.endsOn && item.endsOn < day) return ['Ended', 'border-line text-muted'];
  if (item.startsOn && item.startsOn > day) return ['Scheduled', 'border-primary/40 text-primary'];
  return item._id === liveId ? ['Live now', 'border-success/40 bg-success/10 text-success'] : ['Waiting', 'border-line text-muted'];
}

export default function Announcements() {
  const [items, setItems] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [editing, setEditing] = useState(null); // id being edited
  const [preview, setPreview] = useState(null);
  const [remove, setRemove] = useState(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState(null); // { ok, text }

  const load = useCallback(() => api('/announcements').then((d) => setItems(d.items)).catch((e) => { setItems([]); setMessage({ ok: false, text: e.message }); }), []);
  useEffect(() => { load(); }, [load]);

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));
  const reset = () => { setForm(EMPTY); setEditing(null); };
  const closePreview = useCallback(() => setPreview(null), []);

  const run = async (request, text) => {
    setBusy(true);
    setMessage(null);
    try {
      await request();
      await load();
      setMessage({ ok: true, text });
      return true;
    } catch (e) {
      setMessage({ ok: false, text: e.message });
      return false;
    } finally {
      setBusy(false);
    }
  };

  const save = async (e) => {
    e.preventDefault();
    const body = { ...form, delaySeconds: Number(form.delaySeconds) };
    const ok = await run(() => api(editing ? `/announcements/${editing}` : '/announcements', { method: editing ? 'PATCH' : 'POST', body }), 'Saved. Visitors will see it on the website.');
    if (ok) reset();
  };

  const day = today();
  const liveId = items?.find((i) => i.enabled && (!i.startsOn || i.startsOn <= day) && (!i.endsOn || i.endsOn >= day))?._id;

  return (
    <>
      <h1 className="flex items-center gap-3 text-2xl font-bold sm:text-3xl"><Megaphone size={26} aria-hidden="true" className="text-primary" /> Announcements</h1>
      <p className="mt-1 text-sm text-muted">Festival wishes and news that pop up on the website. Visitors can close them.</p>

      <form onSubmit={save} className={`${cardClass} mt-6 p-5 sm:p-6`}>
        <h2 className="text-lg font-semibold">{editing ? 'Edit announcement' : 'New announcement'}</h2>
        <div role="radiogroup" aria-label="Style" className="mt-4 flex flex-wrap gap-2">
          {announcementStyles.map((s) => (
            <button key={s.id} type="button" role="radio" aria-checked={form.style === s.id} onClick={() => setForm((f) => ({ ...f, style: s.id }))} className={`rounded-full border px-3.5 py-2 text-xs font-semibold transition-all hover:-translate-y-0.5 ${form.style === s.id ? 'border-primary bg-primary/10 text-primary' : 'border-line text-muted'}`}>
              <span aria-hidden="true">{s.icon}</span> {s.name}
            </button>
          ))}
        </div>
        <label className="mt-4 block text-sm font-medium">Title
          <input required maxLength={80} value={form.title} onChange={set('title')} placeholder="Happy New Year 2027!" className={field} />
        </label>
        <label className="mt-4 block text-sm font-medium">Message
          <textarea required maxLength={400} rows={3} value={form.message} onChange={set('message')} placeholder="Wishing you a successful year from all of us at SkyTech." className={field} />
        </label>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <label className="block text-sm font-medium">Pop up after
            <select value={form.delaySeconds} onChange={set('delaySeconds')} className={field}>
              {[...new Set([3, 5, 10, 15, 30, 60, Number(form.delaySeconds)])].sort((a, b) => a - b).map((n) => <option key={n} value={n}>{n} seconds</option>)}
            </select>
          </label>
          <label className="block text-sm font-medium">Show from (optional)
            <input type="date" value={form.startsOn} onChange={set('startsOn')} className={field} />
          </label>
          <label className="block text-sm font-medium">Show until (optional)
            <input type="date" value={form.endsOn} onChange={set('endsOn')} className={field} />
          </label>
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <label className="block text-sm font-medium">Button text (optional)
            <input maxLength={30} value={form.buttonLabel} onChange={set('buttonLabel')} placeholder="Contact us" className={field} />
          </label>
          <label className="block text-sm font-medium">Button link (optional)
            <input maxLength={300} value={form.buttonUrl} onChange={set('buttonUrl')} placeholder="/contact or https://..." className={field} />
          </label>
        </div>
        <div className="mt-5 flex flex-wrap gap-3">
          <button type="submit" disabled={busy || !form.title.trim() || !form.message.trim()} className={btnPrimary}><Save size={16} aria-hidden="true" /> {editing ? 'Save changes' : 'Publish'}</button>
          <button type="button" disabled={!form.title.trim() || !form.message.trim()} onClick={() => setPreview({ ...form })} className={btnGhost}><Eye size={16} aria-hidden="true" /> Preview</button>
          {editing && <button type="button" onClick={reset} className={btnGhost}>Cancel</button>}
        </div>
        {message && <p role="status" className={`mt-4 text-sm ${message.ok ? 'text-success' : 'text-primary-text'}`}>{message.text}</p>}
      </form>

      <section className={`${cardClass} mt-6 overflow-hidden`}>
        <h2 className="border-b border-line px-5 py-4 text-lg font-semibold">Your announcements</h2>
        {!items ? <Skeleton className="m-5 h-16" /> : items.length === 0 ? (
          <p className="px-5 py-10 text-center text-sm text-muted">None yet.</p>
        ) : (
          <ul className="divide-y divide-line">
            {items.map((item) => {
              const [label, tone] = statusOf(item, liveId);
              return (
                <li key={item._id} className="flex flex-wrap items-center gap-3 px-5 py-4">
                  <span aria-hidden="true" className="text-2xl">{styleOf(item.style).icon}</span>
                  <span className="min-w-0 flex-1 basis-48">
                    <span className="block truncate font-semibold">{item.title}</span>
                    <span className="block truncate text-xs text-muted">{item.message}</span>
                  </span>
                  <span className={`rounded-full border px-2.5 py-0.5 text-xs ${tone}`}>{label}</span>
                  <button type="button" disabled={busy} onClick={() => run(() => api(`/announcements/${item._id}`, { method: 'PATCH', body: { enabled: !item.enabled } }), item.enabled ? 'Turned off.' : 'Turned on.')} className={btnGhost}>{item.enabled ? 'Turn off' : 'Turn on'}</button>
                  <button type="button" aria-label={`Preview ${item.title}`} onClick={() => setPreview(item)} className={btnGhost}><Eye size={15} aria-hidden="true" /></button>
                  <button type="button" aria-label={`Edit ${item.title}`} onClick={() => { setEditing(item._id); setForm(Object.fromEntries(Object.keys(EMPTY).map((k) => [k, item[k] ?? EMPTY[k]]))); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className={btnGhost}><Pencil size={15} aria-hidden="true" /></button>
                  <button type="button" aria-label={`Delete ${item.title}`} onClick={() => setRemove(item)} className={btnDanger}><Trash2 size={15} aria-hidden="true" /></button>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <Announcement item={preview} onClose={closePreview} />
      <ConfirmDialog open={Boolean(remove)} title="Delete announcement" text={`"${remove?.title}" will be removed.`} busy={busy} onClose={() => setRemove(null)} onConfirm={async () => { await run(() => api(`/announcements/${remove._id}`, { method: 'DELETE' }), 'Deleted.'); setRemove(null); }} />
    </>
  );
}
