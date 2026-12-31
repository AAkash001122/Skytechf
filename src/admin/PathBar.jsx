import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useReducedMotion } from 'framer-motion';
import useServerStatus from '../hooks/useServerStatus';

/** A shell prompt above every admin page: the command types itself, with the real server status beside it. */
export default function PathBar() {
  const { pathname } = useLocation();
  const reduce = useReducedMotion();
  const status = useServerStatus(20000);
  const page = pathname.replace(/^\/admin\/?/, '').replace(/\/[0-9a-f]{24}$/i, '/detail') || 'dashboard';
  const command = `./open ${page.replace(/\//g, ' ')} --secure`;
  const [typed, setTyped] = useState(0);
  const count = reduce ? command.length : typed;

  useEffect(() => { setTyped(0); }, [pathname]);
  useEffect(() => {
    if (count >= command.length) return undefined;
    const timer = setTimeout(() => setTyped((n) => n + 1), 22);
    return () => clearTimeout(timer);
  }, [count, command.length]);

  return (
    <div className="mb-6 flex flex-wrap items-center gap-x-4 gap-y-2 rounded-xl border border-line bg-[#050914]/90 px-4 py-2.5 font-mono text-xs">
      <p aria-hidden="true" className="min-w-0 flex-1 truncate">
        <span className="text-success">root@skytech</span>
        <span className="text-muted">:</span>
        <span className="text-primary">~/admin</span>
        <span className="text-muted">$ </span>
        {command.slice(0, count)}
        <span className="caret ml-0.5 inline-block h-3 w-1.5 translate-y-0.5 bg-success" />
      </p>
      <span className="flex items-center gap-1.5">
        <span aria-hidden="true" className={`size-1.5 rounded-full ${status?.online === false ? 'bg-red-400' : 'bg-success shadow-[0_0_8px_var(--color-success)]'}`} />
        <span className="text-muted">API</span> {status ? (status.online ? `${status.ms} ms` : 'offline') : '...'}
      </span>
      {status?.build && <span className="hidden sm:inline"><span className="text-muted">BUILD</span> {status.build}</span>}
      {window.location.protocol === 'https:' && <span className="rounded border border-success/40 bg-success/10 px-1.5 text-success">HTTPS</span>}
    </div>
  );
}
