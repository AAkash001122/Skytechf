import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Download, Eye, FileText, FolderLock, HardDrive, Image as ImageIcon, LoaderCircle, Pin, Plus, Save, Search, StickyNote, Trash2, Type, UploadCloud } from 'lucide-react';
import { api, fetchBlob, uploadFile } from './api';
import ImageStudio from './ImageStudio';
import { btnDanger, btnGhost, btnPrimary, cardClass, fmtDate, Modal, Skeleton, timeAgo } from './ui';

const ACCEPT = '.png,.jpg,.jpeg,.gif,.webp,.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.csv,.zip';
const FILTERS = [{ id: 'all', label: 'All' }, { id: 'note', label: 'Notes' }, { id: 'image', label: 'Images' }, { id: 'document', label: 'Documents' }];
const fileSize = (n) => (n < 1024 * 1024 ? `${Math.max(1, Math.round(n / 1024))} KB` : `${(n / 1024 / 1024).toFixed(1)} MB`);
const filePath = (itemId, file) => `/vault/${itemId}/files/${file.fileId}`;

/** Files need the admin's token, so an image is downloaded first and shown from memory. */
function Thumb({ itemId, file, className = '' }) {
  const [url, setUrl] = useState('');
  useEffect(() => {
    let alive = true;
    let made = '';
    fetchBlob(filePath(itemId, file)).then((blob) => {
      if (!alive) return;
      made = URL.createObjectURL(blob);
      setUrl(made);
    }).catch(() => {});
    return () => {
      alive = false;
      if (made) URL.revokeObjectURL(made);
    };
  }, [itemId, file.fileId]); // eslint-disable-line react-hooks/exhaustive-deps
  return url ? <img src={url} alt={file.name} className={`object-cover ${className}`} /> : <span className={`flex items-center justify-center bg-primary/5 text-muted ${className}`}><ImageIcon size={18} aria-hidden="true" /></span>;
}

function Editor({ start, limits, onChanged, onDeleted, onDirty }) {
  const [item, setItem] = useState(start); // null until a new note is first saved
  const [title, setTitle] = useState(start?.title ?? '');
  const [note, setNote] = useState(start?.note ?? '');
  const [pinned, setPinned] = useState(start?.pinned ?? false);
  const [busy, setBusy] = useState('');
  const [message, setMessage] = useState(null); // { ok, text }
  const [over, setOver] = useState(false);
  const [studio, setStudio] = useState(null); // { file } while writing on an image
  const [confirm, setConfirm] = useState(false);
  const idRef = useRef(start?._id);
  const input = useRef(null);
  const dirty = title !== (item?.title ?? '') || note !== (item?.note ?? '') || pinned !== (item?.pinned ?? false);

  useEffect(() => { onDirty(dirty); }, [dirty, onDirty]);

  const changed = (next) => {
    idRef.current = next._id;
    setItem(next);
    onChanged();
  };
  const save = async () => {
    const body = { title, note, pinned };
    const { item: saved } = idRef.current ? await api(`/vault/${idRef.current}`, { method: 'PATCH', body }) : await api('/vault', { method: 'POST', body });
    setTitle(saved.title);
    changed(saved);
  };
  const run = async (label, fn, done) => {
    setBusy(label);
    setMessage(null);
    try {
      await fn();
      if (done) setMessage({ ok: true, text: done });
    } catch (e) {
      setMessage({ ok: false, text: e.message });
    } finally {
      setBusy('');
    }
  };

  const upload = (files) => run('Uploading...', async () => {
    const list = [...files];
    const big = list.find((f) => f.size > limits.maxFile);
    if (big) throw new Error(`${big.name} is larger than ${fileSize(limits.maxFile)}.`);
    if (!idRef.current) await save(); // files need a note to belong to
    for (const [i, file] of list.entries()) {
      const { item: next } = await uploadFile(`/vault/${idRef.current}/files`, file, {
        onProgress: (p) => setBusy(`Uploading ${i + 1} of ${list.length}: ${p}%`),
      });
      changed(next);
    }
  }, 'Uploaded and saved.');

  const open = async (file, download) => {
    const tab = download ? null : window.open('', '_blank'); // opened at once, or the browser blocks it
    await run('Opening...', async () => {
      const url = URL.createObjectURL(await fetchBlob(filePath(idRef.current, file)));
      if (tab) tab.location.href = url;
      else Object.assign(document.createElement('a'), { href: url, download: file.name }).click();
      setTimeout(() => URL.revokeObjectURL(url), 60000);
    });
  };

  if (studio) {
    return (
      <ImageStudio
        load={studio.file ? () => fetchBlob(filePath(idRef.current, studio.file)) : null}
        onCancel={() => setStudio(null)}
        onSave={async (blob) => {
          await upload([new File([blob], `${(studio.file?.name ?? 'text-card').replace(/\.\w+$/, '').slice(0, 60)}-text.png`, { type: 'image/png' })]);
          setStudio(null);
        }}
      />
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <input value={title} onChange={(e) => setTitle(e.target.value)} maxLength={150} placeholder="Title" aria-label="Title" className="min-w-0 flex-1 rounded-xl border border-line bg-bg px-4 py-2.5 font-semibold" />
        <button type="button" onClick={() => setPinned((v) => !v)} aria-pressed={pinned} title={pinned ? 'Unpin' : 'Pin to top'} aria-label={pinned ? 'Unpin' : 'Pin to top'} className={`rounded-xl border px-3.5 ${pinned ? 'border-primary bg-primary/15 text-primary' : 'border-line text-muted'}`}>
          <Pin size={16} aria-hidden="true" />
        </button>
      </div>
      <div>
        <textarea value={note} onChange={(e) => setNote(e.target.value)} maxLength={20000} rows={7} placeholder="Write your text here..." aria-label="Text" className="w-full resize-y rounded-xl border border-line bg-bg px-4 py-3 text-sm leading-relaxed" />
        <p className="text-right text-[11px] text-muted">{note.length} / 20000</p>
      </div>

      <div
        onDragOver={(e) => { e.preventDefault(); setOver(true); }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => { e.preventDefault(); setOver(false); if (!busy && e.dataTransfer.files.length) upload(e.dataTransfer.files); }}
        className={`rounded-2xl border-2 border-dashed p-5 text-center transition-colors ${over ? 'border-primary bg-primary/10' : 'border-line'}`}
      >
        <UploadCloud size={26} aria-hidden="true" className="mx-auto text-primary" />
        <p className="mt-2 text-sm">Drop images or documents here</p>
        <p className="text-[11px] text-muted">Images, PDF, Word, Excel, PowerPoint, TXT, CSV, ZIP · up to {fileSize(limits.maxFile)} each</p>
        <div className="mt-3 flex flex-wrap justify-center gap-2">
          <button type="button" className={btnGhost} disabled={Boolean(busy)} onClick={() => input.current.click()}><UploadCloud size={15} aria-hidden="true" /> Choose files</button>
          <button type="button" className={btnGhost} disabled={Boolean(busy)} onClick={() => setStudio({})}><Type size={15} aria-hidden="true" /> Make text image</button>
        </div>
        <input ref={input} type="file" multiple accept={ACCEPT} className="hidden" onChange={(e) => { if (e.target.files.length) upload(e.target.files); e.target.value = ''; }} />
      </div>

      {item?.files.length > 0 && (
        <ul className="space-y-2">
          <AnimatePresence initial={false}>
            {item.files.map((f) => (
              <motion.li key={f.fileId} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="flex items-center gap-3 rounded-xl border border-line p-2">
                {f.kind === 'image' ? <Thumb itemId={item._id} file={f} className="size-12 shrink-0 rounded-lg" /> : <span className="flex size-12 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary"><FileText size={20} aria-hidden="true" /></span>}
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium">{f.name}</span>
                  <span className="block text-xs text-muted">{fileSize(f.size)}</span>
                </span>
                {f.kind === 'image' && <button type="button" title="Write text on this image" aria-label={`Write text on ${f.name}`} onClick={() => setStudio({ file: f })} className="rounded-lg p-2 text-muted hover:bg-primary/10 hover:text-primary"><Type size={16} aria-hidden="true" /></button>}
                {(f.kind === 'image' || f.type === 'application/pdf') && <button type="button" title="View" aria-label={`View ${f.name}`} onClick={() => open(f, false)} className="rounded-lg p-2 text-muted hover:bg-primary/10 hover:text-primary"><Eye size={16} aria-hidden="true" /></button>}
                <button type="button" title="Download" aria-label={`Download ${f.name}`} onClick={() => open(f, true)} className="rounded-lg p-2 text-muted hover:bg-primary/10 hover:text-primary"><Download size={16} aria-hidden="true" /></button>
                <button type="button" title="Delete file" aria-label={`Delete ${f.name}`} disabled={Boolean(busy)} onClick={() => window.confirm(`Delete ${f.name}?`) && run('Deleting...', async () => changed((await api(filePath(item._id, f), { method: 'DELETE' })).item))} className="rounded-lg p-2 text-muted hover:bg-red-500/10 hover:text-red-300"><Trash2 size={16} aria-hidden="true" /></button>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      )}

      <div className="flex flex-wrap items-center justify-end gap-3 border-t border-line pt-4">
        <p role="status" className={`mr-auto flex items-center gap-2 text-sm ${message?.ok ? 'text-success' : 'text-primary-text'}`}>
          {busy && <><LoaderCircle size={14} aria-hidden="true" className="animate-spin" /> {busy}</>}
          {!busy && message?.text}
        </p>
        {item && (confirm ? (
          <button type="button" className={btnDanger} disabled={Boolean(busy)} onClick={() => run('Deleting...', async () => { await api(`/vault/${item._id}`, { method: 'DELETE' }); onDeleted(); })}><Trash2 size={15} aria-hidden="true" /> Yes, delete for ever</button>
        ) : (
          <button type="button" className={btnGhost} onClick={() => setConfirm(true)}><Trash2 size={15} aria-hidden="true" /> Delete</button>
        ))}
        <button type="button" className={btnPrimary} disabled={Boolean(busy) || (!dirty && Boolean(item)) || (!item && !title.trim() && !note.trim())} onClick={() => run('Saving...', save, 'Saved.')}>
          <Save size={15} aria-hidden="true" /> Save
        </button>
      </div>
    </div>
  );
}

export default function Vault() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [kind, setKind] = useState('all');
  const [editing, setEditing] = useState(null); // { item } — item is null for a new note
  const dirty = useRef(false);

  const load = useCallback(async () => {
    try {
      setData(await api(`/vault?kind=${kind}&q=${encodeURIComponent(query)}`));
      setError('');
    } catch (e) {
      setError(e.status === 404 ? 'The server is still updating. Try again in a few minutes.' : e.message);
    }
  }, [kind, query]);

  useEffect(() => {
    const timer = setTimeout(load, query ? 300 : 0);
    return () => clearTimeout(timer);
  }, [load, query]);

  const setDirty = useCallback((v) => { dirty.current = v; }, []);
  const close = useCallback(() => {
    if (dirty.current && !window.confirm('Close without saving your changes?')) return;
    dirty.current = false;
    setEditing(null);
  }, []);

  const s = data?.stats;
  const tiles = s && [
    { label: 'Notes', value: s.notes, icon: StickyNote },
    { label: 'Images', value: s.images, icon: ImageIcon },
    { label: 'Documents', value: s.documents, icon: FileText },
    { label: `Storage of ${fileSize(s.max)}`, value: s.used ? fileSize(s.used) : '0 KB', icon: HardDrive, bar: s.used / s.max },
  ];

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="flex items-center gap-2.5 text-2xl font-bold sm:text-3xl"><FolderLock aria-hidden="true" className="text-primary" /> My Vault</h1>
          <p className="mt-1 text-sm text-muted">Your private notes, images and documents. Only signed-in admins can open them.</p>
        </div>
        <button type="button" className={btnPrimary} onClick={() => setEditing({ item: null })}><Plus size={16} aria-hidden="true" /> New</button>
      </motion.div>

      {tiles && (
        <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
          {tiles.map((t, i) => (
            <motion.div key={t.label} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }} className={`${cardClass} p-4 sm:p-5`}>
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs text-muted sm:text-sm">{t.label}</p>
                <span className="rounded-xl bg-primary/10 p-2 text-primary"><t.icon size={16} aria-hidden="true" /></span>
              </div>
              <p className="mt-2 text-2xl font-bold tabular-nums sm:text-3xl">{t.value}</p>
              {t.bar !== undefined && <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-primary/10"><motion.div className="h-full rounded-full bg-primary" initial={{ width: 0 }} animate={{ width: `${Math.min(100, t.bar * 100)}%` }} /></div>}
            </motion.div>
          ))}
        </div>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <label className="relative min-w-52 flex-1">
          <Search size={16} aria-hidden="true" className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search title, text or file name" aria-label="Search" className="w-full rounded-xl border border-line bg-surface/70 py-2.5 pl-10 pr-4 text-sm" />
        </label>
        <div role="tablist" aria-label="Filter" className="flex flex-wrap gap-1 rounded-full border border-line bg-surface/70 p-1">
          {FILTERS.map((f) => (
            <button key={f.id} type="button" role="tab" aria-selected={kind === f.id} onClick={() => setKind(f.id)} className={`rounded-full px-3.5 py-1.5 text-xs font-semibold ${kind === f.id ? 'bg-primary text-bg' : 'text-muted'}`}>{f.label}</button>
          ))}
        </div>
      </div>

      {error && <p role="alert" className="rounded-xl border border-line bg-surface p-4 text-sm">{error}</p>}
      {!data ? (!error && <Skeleton className="h-64 w-full" />) : data.items.length === 0 ? (
        <div className={`${cardClass} px-5 py-16 text-center`}>
          <FolderLock size={36} aria-hidden="true" className="mx-auto text-muted" />
          <p className="mt-3 font-semibold">{query || kind !== 'all' ? 'Nothing matches.' : 'Your vault is empty.'}</p>
          <p className="text-sm text-muted">Press New to write a note or upload a file.</p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {data.items.map((item, i) => {
            const cover = item.files.find((f) => f.kind === 'image');
            return (
              <motion.button key={item._id} type="button" onClick={() => setEditing({ item })} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(i, 9) * 0.05 }} whileHover={{ y: -4 }} className={`${cardClass} flex flex-col overflow-hidden text-left hover:border-primary/60 ${item.pinned ? 'border-primary/50' : ''}`}>
                {cover && <Thumb itemId={item._id} file={cover} className="h-36 w-full" />}
                <span className="flex flex-1 flex-col p-4">
                  <span className="flex items-start justify-between gap-2">
                    <span className="line-clamp-1 font-semibold">{item.title || 'Untitled'}</span>
                    {item.pinned && <Pin size={14} aria-label="Pinned" className="shrink-0 fill-primary text-primary" />}
                  </span>
                  <span className="mt-1 line-clamp-3 flex-1 whitespace-pre-line text-sm text-muted">{item.note || item.files.map((f) => f.name).join(', ')}</span>
                  <span className="mt-3 flex items-center justify-between text-[11px] text-muted">
                    <span title={fmtDate(item.updatedAt)}>{timeAgo(item.updatedAt)}</span>
                    {item.files.length > 0 && <span className="rounded-full border border-line px-2 py-0.5">{item.files.length} file{item.files.length > 1 ? 's' : ''}</span>}
                  </span>
                </span>
              </motion.button>
            );
          })}
        </div>
      )}

      <Modal wide open={Boolean(editing && data)} onClose={close} title="Note">
        {editing && data && <Editor key={editing.item?._id ?? 'new'} start={editing.item} limits={data.stats} onChanged={load} onDirty={setDirty} onDeleted={() => { dirty.current = false; setEditing(null); load(); }} />}
      </Modal>
    </div>
  );
}
