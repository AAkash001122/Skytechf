import { useEffect } from 'react';
import { CircleAlert, CircleCheck, ShieldCheck } from 'lucide-react';
import Logo from '../components/Logo';
import MedalStage from '../components/MedalStage';
import WaveField from '../components/WaveField';
import useLite from '../hooks/useLite';

export const inputClass =
  'mt-2 w-full rounded-xl border border-line bg-bg/60 px-4 py-3 text-ink placeholder:text-muted/70 transition-colors focus-visible:border-primary focus-visible:outline-primary';
export const primaryBtn =
  'inline-flex w-full items-center justify-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-bg shadow-md shadow-primary/20 transition-all hover:bg-primary/85 disabled:opacity-60';

/** Card beside the 3D medallion, over waves and aurora light; shared by the admin login / forgot / reset pages. */
export default function AuthShell({ title, subtitle, children, footer }) {
  const lite = useLite();
  useEffect(() => {
    let meta = document.head.querySelector('meta[name="robots"]');
    if (!meta) {
      meta = document.createElement('meta');
      meta.name = 'robots';
      document.head.appendChild(meta);
    }
    meta.content = 'noindex, nofollow';
  }, []);

  return (
    <div className="relative flex min-h-screen items-center justify-center gap-16 overflow-hidden px-4 py-12">
      <i aria-hidden="true" className="aurora" />
      <i aria-hidden="true" className="aurora aurora-two" />
      <i aria-hidden="true" className="aurora aurora-three" />
      <WaveField lite={lite} />
      <div className="relative w-full max-w-md">
        <div className="rounded-3xl border border-line bg-surface/80 p-7 shadow-2xl shadow-black/40 backdrop-blur sm:p-10">
          <div className="flex flex-col items-center text-center">
            <Logo sizeClass="h-14" />
            <span className="mt-5 inline-flex items-center gap-1.5 rounded-full border border-accent/40 bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
              <ShieldCheck size={13} aria-hidden="true" /> Admin area
            </span>
            <h1 className="mt-4 text-2xl font-semibold sm:text-3xl">{title}</h1>
            {subtitle && <p className="mt-2 text-sm text-muted">{subtitle}</p>}
          </div>
          <div className="mt-8">{children}</div>
        </div>
        {footer && <p className="mt-6 text-center text-sm text-muted">{footer}</p>}
      </div>
      {!lite && (
        <aside className="relative hidden w-full max-w-lg lg:block">
          <MedalStage chips={['Messages', 'Visitors', 'Announcements', 'Secure session']} />
          <p className="mt-2 text-center text-3xl font-bold">Your company, <em className="text-serif">one control room.</em></p>
          <p className="mt-2 text-center text-sm text-muted">Enquiries, visitors and your website, in one place.</p>
        </aside>
      )}
    </div>
  );
}

export function Notice({ kind = 'error', children }) {
  const Icon = kind === 'error' ? CircleAlert : CircleCheck;
  return (
    <p
      role={kind === 'error' ? 'alert' : 'status'}
      className={`flex items-start gap-3 rounded-xl border bg-bg p-3 text-sm ${kind === 'error' ? 'border-line' : 'border-success/50'}`}
    >
      <Icon aria-hidden="true" size={18} className={`mt-0.5 shrink-0 ${kind === 'error' ? 'text-primary-text' : 'text-success'}`} />
      <span>{children}</span>
    </p>
  );
}
