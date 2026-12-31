import useServerStatus from '../../hooks/useServerStatus';

const Cell = ({ label, value, good }) => (
  <span className="flex items-center gap-1.5 whitespace-nowrap">
    <span className="text-muted">{label}</span>
    <span className={good ? 'text-success' : 'text-ink'}>{value}</span>
  </span>
);

/** A console-style status line with real measurements of this visit. */
export default function LiveStatus() {
  const status = useServerStatus(30000);
  const secure = window.location.protocol === 'https:';
  return (
    <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-1.5 rounded-lg border border-line bg-bg/60 px-3.5 py-2 font-mono text-[11px] uppercase tracking-wider sm:inline-flex">
      <Cell label="api" value={status ? (status.online ? 'online' : 'offline') : '...'} good={status?.online} />
      <Cell label="latency" value={status?.online ? `${status.ms} ms` : '...'} />
      <Cell label="link" value={secure ? 'tls secure' : 'local'} good={secure} />
    </div>
  );
}
