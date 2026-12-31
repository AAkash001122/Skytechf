import { useEffect, useState } from 'react';
import { Activity, GitCommitHorizontal, ShieldCheck, TimerReset } from 'lucide-react';
import useServerStatus from '../hooks/useServerStatus';
import { useNotifications } from './NotificationsContext';

const IDLE_MS = 30 * 60 * 1000;

function Tile({ icon: Icon, label, value, note }) {
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-line bg-bg/50 p-3.5">
      <span className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-primary/40 bg-primary/10 text-primary">
        <Icon size={18} aria-hidden="true" />
      </span>
      <span className="min-w-0">
        <span className="block font-mono text-[10px] uppercase tracking-widest text-muted">{label}</span>
        <span className="block truncate font-mono text-base font-bold tabular-nums">{value}</span>
        <span className="block truncate text-[11px] text-muted">{note}</span>
      </span>
    </div>
  );
}

/** Real readings only: how fast the server answers right now, which version it runs, and this session. */
export default function SystemMonitor() {
  const status = useServerStatus(4000);
  const { online } = useNotifications();
  const [history, setHistory] = useState([]);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (status?.online) setHistory((h) => [...h.slice(-39), status.ms]);
  }, [status]);
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  const last = Number(sessionStorage.getItem('skytech-admin-active')) || now;
  const left = Math.max(0, IDLE_MS - (now - last));
  const clock = `${String(Math.floor(left / 60000)).padStart(2, '0')}:${String(Math.floor(left / 1000) % 60).padStart(2, '0')}`;
  const top = Math.max(100, ...history);
  const points = history.map((ms, i) => `${(i / 39) * 400},${58 - (ms / top) * 52}`).join(' ');
  const down = status && !status.online;

  return (
    <section aria-label="System monitor" className="admin-card mt-6 rounded-3xl border border-line bg-surface p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-semibold">System monitor</h2>
        <span className={`flex items-center gap-2 rounded-full border px-3 py-1 font-mono text-xs ${down ? 'border-red-400/40 text-red-300' : 'border-success/40 bg-success/10 text-success'}`}>
          <span aria-hidden="true" className={`size-1.5 rounded-full ${down ? 'bg-red-400' : 'animate-pulse bg-success'}`} />
          {!status ? 'CHECKING' : down ? 'SERVER NOT REACHABLE' : 'ALL SYSTEMS ONLINE'}
        </span>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-[1.3fr_1fr]">
        <figure className="relative overflow-hidden rounded-2xl border border-line bg-[#050914] p-3">
          <figcaption className="relative z-10 flex justify-between font-mono text-[10px] uppercase tracking-widest text-blue-200/70">
            <span>Server response time</span>
            <span className="text-success">{status?.online ? `${status.ms} ms` : '...'}</span>
          </figcaption>
          <div aria-hidden="true" className="dot-grid absolute inset-0 opacity-30" />
          <svg viewBox="0 0 400 60" preserveAspectRatio="none" className="relative mt-2 h-32 w-full" role="img" aria-label="Recent response times">
            {history.length > 1 && (
              <>
                <polygon points={`0,60 ${points} ${((history.length - 1) / 39) * 400},60`} className="fill-primary/15" />
                <polyline points={points} fill="none" className="stroke-primary" strokeWidth="2" vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
              </>
            )}
          </svg>
        </figure>
        <div className="grid gap-3 sm:grid-cols-2">
          <Tile icon={Activity} label="Visitors now" value={online ?? 0} note="on the website" />
          <Tile icon={GitCommitHorizontal} label="Server build" value={status ? status.build || 'local' : '...'} note="version running" />
          <Tile icon={ShieldCheck} label="Connection" value={window.location.protocol === 'https:' ? 'HTTPS' : 'LOCAL'} note={window.location.protocol === 'https:' ? 'encrypted' : 'test copy'} />
          <Tile icon={TimerReset} label="Auto logout" value={clock} note="if you stay idle" />
        </div>
      </div>
    </section>
  );
}
