import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Activity as Pulse, ArrowDownRight, ArrowUpRight, Bell, ChevronDown, Clock, Download, Eye, LogOut as Bounce,
  ChevronRight, Monitor, MousePointerClick, RefreshCw, Smartphone, Tablet, Trash2, Users,
} from 'lucide-react';
import { api } from './api';
import { AreaChart, CountUp, HourBars } from './ActivityCharts';
import { countsThisBrowser, excludeThisBrowser, setCountThisBrowser } from '../analytics/track';
import ClientReports from './ClientReports';
import ActivityInsights from './ActivityInsights';
import { btnDanger, btnGhost, cardClass, ConfirmDialog, fmtDate, Modal, Skeleton, timeAgo } from './ui';

const REFRESH_MS = 10000;
const RANGES = [{ days: 1, label: 'Today' }, { days: 7, label: '7 days' }, { days: 14, label: '14 days' }, { days: 30, label: '30 days' }];
const FILTERS = [{ id: 'all', label: 'All' }, { id: 'online', label: 'Online' }, { id: 'clicked', label: 'Clicked something' }];
const NAMES = { '/': 'Home', '/about': 'About', '/services': 'Services', '/portfolio': 'Experience', '/career': 'Career', '/contact': 'Contact' };
const deviceIcon = { Mobile: Smartphone, Tablet, Desktop: Monitor };

const pageName = (path) => NAMES[path] ?? path;
const duration = (s) => (s < 60 ? `${s}s` : `${Math.floor(s / 60)}m ${s % 60}s`);
const region = (tz) => (!tz ? '' : /Calcutta|Kolkata/.test(tz) ? 'India' : tz.split('/').pop().replace(/_/g, ' '));
const dayLabel = (v) => (v.includes('-') ? new Date(`${v}T00:00:00`).toLocaleDateString(undefined, { day: 'numeric', month: 'short' }) : v);
const rise = (i = 0) => ({ initial: { opacity: 0, y: 20 }, animate: { opacity: 1, y: 0 }, transition: { delay: i * 0.06, duration: 0.45, ease: [0.22, 1, 0.36, 1] } });

function Segmented({ options, value, onChange, id, label }) {
  return (
    <div role="tablist" aria-label={label} className="flex flex-wrap gap-1 rounded-full border border-line bg-surface/70 p-1">
      {options.map((o) => (
        <button key={o.value} type="button" role="tab" aria-selected={value === o.value} onClick={() => onChange(o.value)} className={`relative rounded-full px-3.5 py-1.5 text-xs font-semibold ${value === o.value ? 'text-bg' : 'text-muted'}`}>
          {value === o.value && <motion.span layoutId={id} className="absolute inset-0 rounded-full bg-primary" transition={{ type: 'spring', stiffness: 380, damping: 30 }} />}
          <span className="relative">{o.label}</span>
        </button>
      ))}
    </div>
  );
}

function Stat({ index, label, icon: Icon, value, previous, format, lowerIsBetter, onOpen }) {
  const change = previous ? Math.round(((value - previous) / previous) * 100) : null;
  const good = change !== null && (lowerIsBetter ? change <= 0 : change >= 0);
  const Trend = change >= 0 ? ArrowUpRight : ArrowDownRight;
  return (
    <motion.button type="button" onClick={onOpen} aria-haspopup="dialog" {...rise(index)} whileHover={{ y: -4 }} whileTap={{ scale: 0.97 }} className={`${cardClass} group relative w-full cursor-pointer overflow-hidden p-5 text-left hover:border-primary/60`}>
      <div aria-hidden="true" className="pointer-events-none absolute -right-8 -top-8 size-24 rounded-full opacity-20 transition-all duration-300 group-hover:scale-150 group-hover:opacity-35" style={{ background: 'radial-gradient(closest-side, var(--color-primary), transparent)' }} />
      <div className="relative flex items-center justify-between">
        <p className="text-sm text-muted">{label}</p>
        <span className="rounded-xl bg-primary/10 p-2 text-primary"><Icon size={16} aria-hidden="true" /></span>
      </div>
      <p className="relative mt-3 text-3xl font-bold tabular-nums"><CountUp value={value} format={format} /></p>
      <p className={`relative mt-1 flex items-center gap-1 text-xs ${change === null ? 'text-muted' : good ? 'text-success' : 'text-primary-text'}`}>
        {change === null ? 'No earlier data' : <><Trend size={13} aria-hidden="true" /> {Math.abs(change)}% vs before</>}
      </p>
      <p className="relative mt-3 flex items-center gap-1 text-[11px] font-semibold text-primary">View details <ChevronRight size={12} aria-hidden="true" className="transition-transform group-hover:translate-x-1" /></p>
    </motion.button>
  );
}

// Different timezone spellings can mean the same place (Asia/Calcutta, Asia/Kolkata).
const byRegion = (rows) => {
  const totals = new Map();
  rows.forEach((r) => {
    const name = region(r.label === 'Unknown' ? '' : r.label) || 'Unknown';
    totals.set(name, (totals.get(name) ?? 0) + r.count);
  });
  return [...totals].map(([label, count]) => ({ label, count })).sort((a, b) => b.count - a.count);
};

function RankList({ title, rows, name = (l) => l, detail, index }) {
  const total = rows.reduce((sum, r) => sum + r.count, 0);
  const max = Math.max(1, ...rows.map((r) => r.count));
  return (
    <motion.section {...rise(index)} className={`${cardClass} p-5`}>
      <h2 className="mb-4 text-lg font-semibold">{title}</h2>
      {rows.length === 0 ? <p className="text-sm text-muted">No data yet.</p> : (
        <ul className="space-y-3.5">
          {rows.map((r, i) => (
            <li key={r.label}>
              <div className="flex justify-between gap-3 text-sm">
                <span className="truncate font-medium">{name(r.label)}</span>
                <span className="shrink-0 tabular-nums text-muted">{r.count} · {Math.round((r.count / total) * 100)}%</span>
              </div>
              <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-primary/10">
                <motion.div className="h-full rounded-full bg-primary" initial={{ width: 0 }} animate={{ width: `${(r.count / max) * 100}%` }} transition={{ delay: 0.2 + i * 0.07, duration: 0.7, ease: 'easeOut' }} />
              </div>
              {detail && <p className="mt-1 text-xs text-muted">{detail(r)}</p>}
            </li>
          ))}
        </ul>
      )}
    </motion.section>
  );
}

function LivePanel({ visits, onPick }) {
  return (
    <motion.section {...rise(5)} className={`${cardClass} flex flex-col overflow-hidden`}>
      <div className="flex items-center justify-between border-b border-line px-5 py-4">
        <h2 className="flex items-center gap-2.5 text-lg font-semibold">
          <span aria-hidden="true" className="relative flex size-2.5"><span className="absolute size-2.5 animate-ping rounded-full bg-success opacity-70" /><span className="size-2.5 rounded-full bg-success" /></span>
          Online now
        </h2>
        <span className="text-3xl font-bold tabular-nums text-success">{visits.length}</span>
      </div>
      {visits.length === 0 ? <p className="px-5 py-12 text-center text-sm text-muted">Nobody is on the website right now.</p> : (
        <ul className="max-h-72 flex-1 overflow-y-auto">
          <AnimatePresence initial={false}>
            {visits.map((v) => {
              const Icon = deviceIcon[v.device] ?? Monitor;
              const page = v.pages.at(-1);
              return (
                <motion.li key={v._id} layout initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} className="border-b border-line last:border-0">
                  <button type="button" onClick={() => onPick(v)} aria-haspopup="dialog" className="flex w-full items-center gap-3 px-5 py-3 text-left transition-colors hover:bg-primary/5">
                  <span className="rounded-xl bg-success/10 p-2 text-success"><Icon size={16} aria-hidden="true" /></span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold">Viewing {pageName(page?.path ?? '/')}</span>
                    <span className="block truncate text-xs text-muted">{v.deviceName || v.device} · {v.ip || `#${v.visitor}`} · {region(v.timezone) || v.source}</span>
                  </span>
                  <span className="shrink-0 text-xs tabular-nums text-muted">{duration(page?.seconds ?? 0)}</span>
                  </button>
                </motion.li>
              );
            })}
          </AnimatePresence>
        </ul>
      )}
    </motion.section>
  );
}

function VisitRow({ visit, defaultOpen = false }) {
  const [open, setOpen] = useState(defaultOpen);
  const Icon = deviceIcon[visit.device] ?? Monitor;
  const steps = [...visit.pages.map((p) => ({ ...p, text: `Opened ${pageName(p.path)}` })), ...visit.actions.map((a) => ({ at: a.at, text: a.name, action: true }))]
    .sort((a, b) => new Date(a.at) - new Date(b.at));
  const seconds = visit.pages.reduce((sum, p) => sum + (p.seconds ?? 0), 0);
  return (
    <motion.li layout initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="border-b border-line last:border-0">
      <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} className="flex w-full items-center gap-4 px-5 py-3.5 text-left transition-colors hover:bg-primary/5">
        <span className={`relative rounded-xl p-2.5 ${visit.online ? 'bg-success/10 text-success' : 'bg-primary/10 text-primary'}`}>
          <Icon size={18} aria-hidden="true" />
          {visit.online && <span aria-label="Online" className="absolute -right-0.5 -top-0.5 size-2.5 rounded-full bg-success" />}
        </span>
        <span className="min-w-0 flex-1">
          <span className="flex flex-wrap items-center gap-2 text-sm">
            <span className="font-semibold">{visit.deviceName || `Visitor #${visit.visitor}`}</span>
            {visit.ip && <span className="rounded-md bg-primary/10 px-2 py-0.5 font-mono text-[11px] text-primary">{visit.ip}</span>}
            <span className="rounded-full border border-line px-2 py-0.5 text-[11px] text-muted">{visit.firstVisit ? 'New' : 'Returning'}</span>
            {visit.actions.length > 0 && <span className="rounded-full bg-primary/15 px-2 py-0.5 text-[11px] font-semibold text-primary">{visit.actions.length} click{visit.actions.length > 1 ? 's' : ''}</span>}
          </span>
          <span className="mt-0.5 block truncate text-xs text-muted">{[visit.source, region(visit.timezone), `${visit.browser} on ${visit.os}`].filter(Boolean).join(' · ')}</span>
        </span>
        <span className="hidden shrink-0 text-right text-xs text-muted sm:block">
          <span className="block">{visit.pages.length} page{visit.pages.length === 1 ? '' : 's'} · {duration(seconds)}</span>
          <span className="block">{visit.online ? 'online now' : timeAgo(visit.lastSeen)}</span>
        </span>
        <ChevronDown size={16} aria-hidden="true" className={`shrink-0 text-muted transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
            <div className="px-5 pb-5 sm:pl-19">
              <p className="text-xs text-muted">{[`Visitor #${visit.visitor}`, `Started ${fmtDate(visit.startedAt)}`, visit.screen && `Screen ${visit.screen}`, visit.language, visit.timezone].filter(Boolean).join(' · ')}</p>
              <ol className="mt-3 space-y-3 border-l-2 border-line pl-4">
                {steps.map((s, i) => (
                  <motion.li key={i} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.04 }} className="relative text-sm">
                    <span aria-hidden="true" className={`absolute -left-[1.4rem] top-1.5 size-2.5 rounded-full ${s.action ? 'bg-success' : 'bg-primary'}`} />
                    <span className={s.action ? 'font-semibold text-success' : 'font-medium'}>{s.text}</span>
                    <span className="ml-2 text-xs text-muted">{new Date(s.at).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })}</span>
                    {!s.action && (s.seconds > 0 || s.scroll > 0) && <span className="ml-2 text-xs text-muted">· {duration(s.seconds ?? 0)} · seen {s.scroll ?? 0}%</span>}
                  </motion.li>
                ))}
              </ol>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.li>
  );
}

const secondsOf = (v) => v.pages.reduce((sum, p) => sum + (p.seconds ?? 0), 0);

// What each card shows in its popup: the matching visits and, where useful, a breakdown.
const CARDS = {
  visitors: { title: 'Visitors', total: 'visitors', about: 'Different people who opened your website.', lists: [['Where they came from', 'sources'], ['Devices', 'devices']] },
  views: { title: 'Page views', total: 'views', about: 'Every page opened, by all visitors together.', lists: [['Most viewed pages', 'pages']] },
  time: { title: 'Average time on site', total: 'avgSeconds', format: duration, about: 'How long a visit lasts. Longest visits are listed first.', sort: (a, b) => secondsOf(b) - secondsOf(a) },
  bounce: { title: 'Left after one page', total: 'bounceRate', format: (v) => `${v}%`, about: 'Visitors who saw one page, clicked nothing and left.', only: (v) => v.pages.length <= 1 && v.actions.length === 0 },
  clicks: { title: 'Important clicks', total: 'clicks', about: 'Clicks such as WhatsApp, email or phone.', lists: [['What visitors clicked', 'actions']], only: (v) => v.actions.length > 0 },
};
const PAGE_STEP = 25;

/** Start of the selected range in India time, the same way the server counts it. */
const rangeStart = (days) => {
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(Date.now());
  return new Date(`${today}T00:00:00+05:30`).getTime() - (days - 1) * 864e5;
};

function CardDetail({ kind, data, days }) {
  const card = CARDS[kind];
  const format = card.format ?? String;
  const [visits, setVisits] = useState(null);
  const [error, setError] = useState('');
  const [shown, setShown] = useState(PAGE_STEP);

  useEffect(() => {
    api('/activity/export')
      .then((d) => {
        const list = d.visits.filter((v) => new Date(v.startedAt).getTime() >= rangeStart(days) && (!card.only || card.only(v)));
        setVisits(card.sort ? list.sort(card.sort) : list);
      })
      .catch((e) => setError(e.message));
  }, [card, days]);

  return (
    <div className="space-y-5">
      <p className="text-sm text-muted">{card.about}</p>
      <div className="grid grid-cols-2 gap-3">
        {[[days === 1 ? 'Today' : `Last ${days} days`, data.totals], ['Before that', data.previous]].map(([label, totals], i) => (
          <motion.div key={label} {...rise(i)} className="rounded-2xl border border-line bg-primary/5 p-4">
            <p className="text-xs text-muted">{label}</p>
            <p className={`mt-1 text-3xl font-bold tabular-nums ${i === 0 ? 'text-primary' : ''}`}>{format(totals[card.total])}</p>
          </motion.div>
        ))}
      </div>
      {card.lists?.map(([title, key], i) => <RankList key={key} index={i} title={title} rows={data[key]} name={key === 'pages' ? pageName : undefined} />)}
      <div>
        <h3 className="mb-2 font-semibold">Visits{visits && ` (${visits.length})`}</h3>
        {error && <p role="alert" className="text-sm">{error}</p>}
        {!visits ? (!error && <Skeleton className="h-24 w-full" />) : visits.length === 0 ? <p className="rounded-2xl border border-line py-8 text-center text-sm text-muted">No visits to show.</p> : (
          <ul className="overflow-hidden rounded-2xl border border-line">{visits.slice(0, shown).map((v) => <VisitRow key={v._id} visit={v} />)}</ul>
        )}
        {visits?.length > shown && <button type="button" className={`${btnGhost} mt-3 w-full justify-center`} onClick={() => setShown((n) => n + PAGE_STEP)}>Show more</button>}
      </div>
    </div>
  );
}

// Text from visitors is quoted, and spreadsheet formulas are defused.
const cell = (v) => {
  const s = String(v ?? '');
  return `"${(/^[=+\-@]/.test(s) ? `'${s}` : s).replace(/"/g, '""')}"`;
};

async function downloadCsv() {
  const { visits } = await api('/activity/export');
  const rows = [['Started', 'Visitor', 'IP address', 'Device name', 'Type', 'Source', 'Device', 'Browser', 'System', 'Timezone', 'Seconds', 'Pages', 'Clicks'],
    ...visits.map((v) => [v.startedAt, v.visitor, v.ip, v.deviceName, v.firstVisit ? 'New' : 'Returning', v.source, v.device, v.browser, v.os, v.timezone,
      v.pages.reduce((s, p) => s + (p.seconds ?? 0), 0), v.pages.map((p) => p.path).join(' > '), v.actions.map((a) => a.name).join(' | ')])];
  const url = URL.createObjectURL(new Blob([rows.map((r) => r.map(cell).join(',')).join('\r\n')], { type: 'text/csv' }));
  const link = Object.assign(document.createElement('a'), { href: url, download: 'skytech-visitors.csv' });
  link.click();
  URL.revokeObjectURL(url);
}

export default function Activity() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [days, setDays] = useState(14);
  const [filter, setFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [busy, setBusy] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [card, setCard] = useState(null);
  const [picked, setPicked] = useState(null);
  const [countMe, setCountMe] = useState(() => {
    excludeThisBrowser(); // the layout does this too, but only after this first render
    return countsThisBrowser();
  });
  const [permission, setPermission] = useState(() => window.Notification?.permission ?? 'unsupported');

  const load = useCallback(async () => {
    setBusy(true);
    try {
      const d = await api(`/activity?days=${days}&filter=${filter}&page=${page}`);
      if (!d.totals) throw new Error('The server is still updating. Try again in a few minutes.');
      setData(d);
      setError('');
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }, [days, filter, page]);

  useEffect(() => {
    load();
    const timer = setInterval(() => { if (!document.hidden) load(); }, REFRESH_MS);
    return () => clearInterval(timer);
  }, [load]);

  const act = async (fn) => {
    try {
      await fn();
    } catch (e) {
      setError(e.message);
    }
  };
  const clearAll = () => act(async () => {
    setConfirm(false);
    await api('/activity', { method: 'DELETE' });
    setPage(1);
    await load();
  });

  const t = data?.totals;
  const p = data?.previous;
  // Keep the popup up to date while the visitor is still online.
  const pickedVisit = data?.live.find((v) => v._id === picked?._id) ?? picked;

  return (
    <div className="space-y-6">
      <motion.div {...rise()} className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold sm:text-3xl">Visitor activity</h1>
          <p className="mt-1 flex items-center gap-2 text-sm text-muted">
            <RefreshCw size={13} aria-hidden="true" className={busy ? 'animate-spin' : ''} /> Live, refreshes every 10 seconds
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Segmented id="va-range" label="Time range" value={days} onChange={(v) => { setDays(v); setPage(1); }} options={RANGES.map((r) => ({ value: r.days, label: r.label }))} />
          {permission === 'default' && (
            <button type="button" className={btnGhost} onClick={() => window.Notification.requestPermission().then(setPermission)}><Bell size={16} aria-hidden="true" /> Alerts</button>
          )}
          <button type="button" className={btnGhost} onClick={() => act(downloadCsv)}><Download size={16} aria-hidden="true" /> CSV</button>
          <button type="button" className={btnDanger} onClick={() => setConfirm(true)}><Trash2 size={16} aria-hidden="true" /> Clear</button>
        </div>
      </motion.div>

      <label className={`${cardClass} flex cursor-pointer items-center justify-between gap-4 px-5 py-3.5 text-sm`}>
        <span>
          <span className="font-semibold">Count my own visits from this browser</span>
          <span className="block text-xs text-muted">{countMe ? 'On: open the website in another tab to test.' : 'Off: your own visits are left out of the numbers.'}</span>
        </span>
        <input type="checkbox" checked={countMe} onChange={(e) => { setCountThisBrowser(e.target.checked); setCountMe(e.target.checked); }} className="size-5 accent-[var(--color-primary)]" />
      </label>

      {error && <p role="alert" className="rounded-xl border border-line bg-surface p-4 text-sm">{error}</p>}
      {!data ? (!error && <Skeleton className="h-96 w-full" />) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
            <Stat index={0} label="Visitors" onOpen={() => setCard('visitors')} icon={Users} value={t.visitors} previous={p.visitors} />
            <Stat index={1} label="Page views" onOpen={() => setCard('views')} icon={Eye} value={t.views} previous={p.views} />
            <Stat index={2} label="Avg. time on site" onOpen={() => setCard('time')} icon={Clock} value={t.avgSeconds} previous={p.avgSeconds} format={duration} />
            <Stat index={3} label="Left after one page" onOpen={() => setCard('bounce')} icon={Bounce} value={t.bounceRate} previous={p.bounceRate} format={(v) => `${v}%`} lowerIsBetter />
            <Stat index={4} label="Important clicks" onOpen={() => setCard('clicks')} icon={MousePointerClick} value={t.clicks} previous={p.clicks} />
          </div>

          <div className="grid gap-6 xl:grid-cols-[1.8fr_1fr]">
            <motion.section {...rise(4)} className={`${cardClass} p-5`}>
              <h2 className="mb-3 flex items-center gap-2 text-lg font-semibold"><Pulse size={18} aria-hidden="true" className="text-primary" /> Visitors {days === 1 ? 'today' : `in the last ${days} days`}</h2>
              <AreaChart data={data.series} label={dayLabel} />
            </motion.section>
            <LivePanel visits={data.live} onPick={setPicked} />
          </div>

          <ActivityInsights data={data} onPick={setPicked} />

          <div className="grid gap-6 lg:grid-cols-2">
            <RankList index={6} title="Most viewed pages" rows={data.pages} name={pageName} detail={(r) => `Average ${duration(r.seconds)} · seen ${r.scroll}% of the page`} />
            <div className="space-y-6">
              <motion.section {...rise(7)} className={`${cardClass} p-5`}>
                <h2 className="mb-4 text-lg font-semibold">Busiest hours <span className="text-xs font-normal text-muted">India time</span></h2>
                <HourBars hours={data.hours} />
              </motion.section>
              <RankList index={8} title="What visitors clicked" rows={data.actions} />
            </div>
          </div>

          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            <RankList index={1} title="Where they came from" rows={data.sources} />
            <RankList index={2} title="Devices" rows={data.devices} />
            <RankList index={3} title="Browsers" rows={data.browsers} />
            <RankList index={4} title="Operating systems" rows={data.systems} />
            <RankList index={5} title="Regions (by timezone)" rows={byRegion(data.timezones)} />
          </div>

          <section className={`${cardClass} overflow-hidden`}>
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4">
              <h2 className="text-lg font-semibold">Visits</h2>
              <Segmented id="va-filter" label="Filter visits" value={filter} onChange={(v) => { setFilter(v); setPage(1); }} options={FILTERS.map((f) => ({ value: f.id, label: f.label }))} />
            </div>
            {data.recent.length === 0 ? <p className="px-5 py-12 text-center text-sm text-muted">No visits to show.</p> : <ul>{data.recent.map((v) => <VisitRow key={v._id} visit={v} />)}</ul>}
            {data.totalPages > 1 && (
              <div className="flex items-center justify-between border-t border-line px-5 py-3 text-sm">
                <button type="button" className={btnGhost} disabled={page <= 1} onClick={() => setPage((n) => n - 1)}>Previous</button>
                <span className="text-muted">Page {data.page} of {data.totalPages}</span>
                <button type="button" className={btnGhost} disabled={page >= data.totalPages} onClick={() => setPage((n) => n + 1)}>Next</button>
              </div>
            )}
          </section>
        </>
      )}

      <Modal wide open={Boolean(card && data)} onClose={() => setCard(null)} title={card ? CARDS[card].title : ''}>
        {card && data && <CardDetail key={card} kind={card} data={data} days={days} />}
      </Modal>
      <Modal wide open={Boolean(picked)} onClose={() => setPicked(null)} title="Visitor details">
        {pickedVisit && <ul className="overflow-hidden rounded-2xl border border-line"><VisitRow key={pickedVisit._id} visit={pickedVisit} defaultOpen /></ul>}
      </Modal>

      <ClientReports />
      <ConfirmDialog open={confirm} title="Clear all visitor data?" text="This permanently deletes every recorded visit. It cannot be undone." confirmLabel="Clear data" onConfirm={clearAll} onClose={() => setConfirm(false)} />
    </div>
  );
}
