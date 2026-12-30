import { useEffect, useState } from 'react';
import { usePalette } from '../theme/PaletteContext';

/** The admin's own text (for example a special date), as a glowing chip. Set in Cursor control. */
export function SignatureBadge({ className = 'inline-flex', large = false }) {
  const { cursorTag } = usePalette();
  if (!cursorTag) return null;
  return (
    <span className={`signature-badge shrink-0 items-center gap-2 rounded-full font-mono font-bold tracking-[0.18em] ${large ? 'px-5 py-2.5 text-lg' : 'px-3.5 py-1.5 text-xs'} ${className}`}>
      <span aria-hidden="true" className="text-success">◆</span>
      {cursorTag}
    </span>
  );
}

/** A live clock, like a server console. */
export function SystemClock() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);
  return (
    <span className="hidden shrink-0 items-center gap-2 rounded-lg border border-line bg-surface/60 px-3 py-1.5 font-mono text-xs text-muted xl:inline-flex">
      <span aria-hidden="true" className="size-1.5 rounded-full bg-success shadow-[0_0_8px_var(--color-success)]" />
      SYS <time dateTime={now.toISOString()} className="tabular-nums text-ink">{now.toLocaleTimeString('en-GB')}</time>
    </span>
  );
}
