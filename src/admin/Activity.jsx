import { useCallback, useEffect, useState } from 'react';
import { Bell, Eye, MousePointerClick, Trash2, Users, Wifi } from 'lucide-react';
import { api } from './api';
import { BarChart } from './Charts';
import { btnDanger, btnGhost, cardClass, ConfirmDialog, fmtDate, Skeleton, timeAgo } from './ui';

const REFRESH_MS = 15000;

const stats = [
  { key: 'online', label: 'Online now', icon: Wifi },
  { key: 'today', label: 'Visitors today', icon: Users },
  { key: 'visitors', label: 'Visitors, 14 days', icon: MousePointerClick },
  { key: 'views', label: 'Page views, 14 days', icon: Eye },
];

const lists = [
  { key: 'pages', title: 'Most viewed pages' },
  { key: 'actions', title: 'What visitors clicked' },
  { key: 'sources', title: 'Where they came from' },
  { key: 'devices', title: 'Devices' },
];

function RankList({ title, rows }) {
  const max = Math.max(1, ...rows.map((r) => r.count));
  return (
    <section className={`${cardClass} p-5`}>
      <h2 className="mb-4 text-lg font-semibold">{title}</h2>
      {rows.length === 0 ? (
        <p className="text-sm text-muted">No data yet.</p>
      ) : (
        <ul className="space-y-3">
          {rows.map((r) => (
            <li key={r.label}>
              <div className="flex justify-between gap-3 text-sm">
                <span className="truncate">{r.label}</span>
                <span className="tabular-nums text-muted">{r.count}</span>
              </div>
              <div className="mt-1 h-1.5 rounded-full bg-white/6">
                <div className="h-full rounded-full bg-primary" style={{ width: `${(r.count / max) * 100}%` }} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function VisitRow({ visit }) {
  const steps = [...visit.pages.map((p) => ({ at: p.at, text: p.path })), ...visit.actions.map((a) => ({ at: a.at, text: a.name, action: true }))]
    .sort((a, b) => new Date(a.at) - new Date(b.at));
  const minutes = Math.round((new Date(visit.lastSeen) - new Date(visit.startedAt)) / 60000);
  return (
    <li>
      <details className="group px-5 py-4">
        <summary className="flex cursor-pointer flex-wrap items-center gap-x-3 gap-y-1 text-sm">
          <span aria-hidden="true" className={`size-2 rounded-full ${visit.online ? 'bg-success' : 'bg-muted/40'}`} />
          <span className="font-semibold">Visitor #{visit.visitor}</span>
          <span className="rounded-full border border-line px-2 py-0.5 text-xs text-muted">{visit.firstVisit ? 'New' : 'Returning'}</span>
          {visit.actions.length > 0 && (
            <span className="rounded-full border border-primary/40 bg-primary/10 px-2 py-0.5 text-xs text-primary">
              {visit.actions.length} click{visit.actions.length === 1 ? '' : 's'}
            </span>
          )}
          <span className="text-muted">{visit.device} · {visit.browser} · {visit.os} · {visit.source}</span>
          <span className="ml-auto text-xs text-muted">{visit.online ? 'online now' : timeAgo(visit.lastSeen)}</span>
        </summary>
        <p className="mt-3 text-xs text-muted">
          Started {fmtDate(visit.startedAt)} · {minutes < 1 ? 'under 1 min' : `${minutes} min`}
          {visit.timezone && ` · ${visit.timezone}`}
          {visit.language && ` · ${visit.language}`}
        </p>
        <ol className="mt-3 space-y-1.5 border-l border-line pl-4">
          {steps.map((s, i) => (
            <li key={i} className="flex flex-wrap gap-x-3 text-sm">
              <span className="tabular-nums text-muted">{new Date(s.at).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })}</span>
              <span className={s.action ? 'text-primary' : ''}>{s.action ? s.text : `Opened ${s.text}`}</span>
            </li>
          ))}
        </ol>
      </details>
    </li>
  );
}

export default function Activity() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [page, setPage] = useState(1);
  const [confirm, setConfirm] = useState(false);
  const [permission, setPermission] = useState(() => window.Notification?.permission ?? 'unsupported');

  const load = useCallback(async () => {
    try {
      setData(await api(`/activity?page=${page}`));
      setError('');
    } catch (e) {
      setError(e.message);
    }
  }, [page]);

  useEffect(() => {
    load();
    const timer = setInterval(() => { if (!document.hidden) load(); }, REFRESH_MS);
    return () => clearInterval(timer);
  }, [load]);

  const clearAll = async () => {
    try {
      await api('/activity', { method: 'DELETE' });
      setConfirm(false);
      setPage(1);
      await load();
    } catch (e) {
      setConfirm(false);
      setError(e.message);
    }
  };

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold sm:text-3xl">Visitor activity</h1>
          <p className="mt-1 text-sm text-muted">Anonymous visits to your website. Updates every 15 seconds. Kept for 90 days.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {permission === 'default' && (
            <button type="button" className={btnGhost} onClick={() => window.Notification.requestPermission().then(setPermission)}>
              <Bell size={16} aria-hidden="true" /> Enable desktop alerts
            </button>
          )}
          <button type="button" className={btnDanger} onClick={() => setConfirm(true)}>
            <Trash2 size={16} aria-hidden="true" /> Clear data
          </button>
        </div>
      </div>

      {error && <p role="alert" className="mt-6 rounded-xl border border-line bg-surface p-4 text-sm">{error}</p>}

      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map(({ key, label, icon: Icon }) => (
          <div key={key} className={`${cardClass} p-5`}>
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted">{label}</p>
              <Icon size={16} aria-hidden="true" className={key === 'online' ? 'text-success' : 'text-muted'} />
            </div>
            {data ? <p className="mt-3 text-3xl font-semibold tabular-nums">{data[key]}</p> : <Skeleton className="mt-4 h-8 w-16" />}
          </div>
        ))}
      </div>

      <section className={`${cardClass} mt-6 p-5`}>
        <h2 className="mb-3 text-lg font-semibold">Visitors, last 14 days</h2>
        {data ? <BarChart data={data.daily} unit="visitors" title="Visitors per day, last 14 days" /> : <Skeleton className="h-48 w-full" />}
      </section>

      {data && (
        <>
          <div className="mt-6 grid gap-6 md:grid-cols-2">
            {lists.map((l) => <RankList key={l.key} title={l.title} rows={data[l.key]} />)}
          </div>

          <section className={`${cardClass} mt-6 overflow-hidden`}>
            <h2 className="border-b border-line px-5 py-4 text-lg font-semibold">Recent visits</h2>
            {data.recent.length === 0 ? (
              <p className="px-5 py-10 text-center text-sm text-muted">
                No visits yet. Your own browser is not counted: test from a phone or a private window.
              </p>
            ) : (
              <ul className="divide-y divide-line">
                {data.recent.map((v) => <VisitRow key={v._id} visit={v} />)}
              </ul>
            )}
            {data.totalPages > 1 && (
              <div className="flex items-center justify-between border-t border-line px-5 py-3 text-sm">
                <button type="button" className={btnGhost} disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>Previous</button>
                <span className="text-muted">Page {data.page} of {data.totalPages}</span>
                <button type="button" className={btnGhost} disabled={page >= data.totalPages} onClick={() => setPage((p) => p + 1)}>Next</button>
              </div>
            )}
          </section>
        </>
      )}

      <ConfirmDialog
        open={confirm}
        title="Clear all visitor data?"
        text="This permanently deletes every recorded visit. It cannot be undone."
        confirmLabel="Clear data"
        onConfirm={clearAll}
        onClose={() => setConfirm(false)}
      />
    </>
  );
}
