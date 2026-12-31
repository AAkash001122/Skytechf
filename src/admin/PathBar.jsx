import { useLocation } from 'react-router-dom';
import useServerStatus from '../hooks/useServerStatus';

/** Where you are in the admin panel, with the real server status beside it. */
export default function PathBar() {
  const { pathname } = useLocation();
  const status = useServerStatus(20000);
  const page = pathname.replace(/^\/admin\/?/, '').replace(/\/[0-9a-f]{24}$/i, '').replace(/^hub\//, '') || 'dashboard';
  const title = page.replace(/-/g, ' ').replace(/^./, (c) => c.toUpperCase());

  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 rounded-xl border border-line bg-surface/60 px-4 py-2.5 text-xs">
      <p className="min-w-0 truncate">
        <span className="text-muted">Admin</span>
        <span aria-hidden="true" className="mx-2 text-muted">/</span>
        <span className="font-semibold">{title}</span>
      </p>
      <p className="flex items-center gap-4">
        <span className="flex items-center gap-1.5">
          <span aria-hidden="true" className={`size-1.5 rounded-full ${status?.online === false ? 'bg-red-400' : 'bg-success'}`} />
          <span className="text-muted">Server</span> {status ? (status.online ? `${status.ms} ms` : 'offline') : '...'}
        </span>
        {window.location.protocol === 'https:' && <span className="text-success">Secure (HTTPS)</span>}
      </p>
    </div>
  );
}
