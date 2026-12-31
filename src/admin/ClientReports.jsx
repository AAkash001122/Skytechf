import { useCallback, useEffect, useState } from 'react';
import { Bug, Trash2 } from 'lucide-react';
import { api } from './api';
import { btnGhost, cardClass, timeAgo } from './ui';

const tones = { crash: 'border-red-400/40 text-red-300', error: 'border-amber-300/40 text-amber-200', reload: 'border-line text-muted' };
const deviceOf = (ua = '') => `${/iphone|ipad/i.test(ua) ? 'iPhone/iPad' : /android/i.test(ua) ? 'Android' : /windows/i.test(ua) ? 'Windows' : /mac/i.test(ua) ? 'Mac' : 'Other'} · ${/instagram|fban|fbav|whatsapp|; wv\)/i.test(ua) ? 'in-app browser' : /samsungbrowser/i.test(ua) ? 'Samsung' : /crios|chrome/i.test(ua) ? 'Chrome' : /firefox|fxios/i.test(ua) ? 'Firefox' : /safari/i.test(ua) ? 'Safari' : 'browser'}`;

/** Errors, crashes and reloads reported by visitors' browsers (kept 14 days). */
export default function ClientReports() {
  const [items, setItems] = useState(null);
  const load = useCallback(() => api('/reports').then((d) => setItems(d.items)).catch(() => setItems([])), []);
  useEffect(() => {
    load();
    const timer = setInterval(() => { if (!document.hidden) load(); }, 30000);
    return () => clearInterval(timer);
  }, [load]);

  return (
    <section className={`${cardClass} mt-6 overflow-hidden`}>
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4">
        <h2 className="flex items-center gap-2 text-lg font-semibold"><Bug size={18} aria-hidden="true" className="text-primary" /> Website problems</h2>
        {items?.length > 0 && <button type="button" className={btnGhost} onClick={() => api('/reports', { method: 'DELETE' }).then(load)}><Trash2 size={14} aria-hidden="true" /> Clear</button>}
      </div>
      {!items?.length ? (
        <p className="px-5 py-8 text-center text-sm text-muted">No errors reported by visitors.</p>
      ) : (
        <ul className="max-h-80 divide-y divide-line overflow-y-auto">
          {items.map((r) => (
            <li key={r._id} className="px-5 py-3 text-sm">
              <div className="flex items-center gap-2">
                <span className={`rounded-full border px-2 py-0.5 text-[11px] uppercase ${tones[r.kind]}`}>{r.kind}</span>
                <span className="ml-auto text-xs text-muted">{timeAgo(r.createdAt)}</span>
              </div>
              <p className="mt-1 break-words font-mono text-xs">{r.message}</p>
              <p className="mt-0.5 text-xs text-muted">{r.path} · {deviceOf(r.device)} · {r.screen}</p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
