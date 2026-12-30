import { useEffect, useState } from 'react';

const sections = [
  { id: 'top', label: 'home' },
  { id: 'services', label: 'services' },
  { id: 'work', label: 'work' },
  { id: 'process', label: 'process' },
  { id: 'integrations', label: 'integrations' },
  { id: 'console', label: 'terminal' },
];

/** Side navigator for wide screens: shows which section is on screen and how far down the page you are. */
export default function SectionRail() {
  const [active, setActive] = useState('top');
  const [percent, setPercent] = useState(0);

  useEffect(() => {
    let frame = 0;
    const read = () => {
      frame = 0;
      const middle = window.innerHeight / 2;
      let current = 'top';
      sections.forEach(({ id }) => {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= middle) current = id;
      });
      setActive(current);
      const room = document.documentElement.scrollHeight - window.innerHeight;
      setPercent(room > 0 ? Math.round((window.scrollY / room) * 100) : 0);
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(read); };
    read();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  return (
    <nav aria-label="Page sections" className="fixed left-4 top-1/2 z-30 hidden -translate-y-1/2 flex-col gap-1 min-[1360px]:flex">
      {sections.map(({ id, label }, i) => (
        <a key={id} href={`#${id}`} onClick={(e) => { e.preventDefault(); document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' }); }} aria-current={active === id ? 'true' : undefined} className="group flex items-center gap-2 py-1 font-mono text-[10px] uppercase tracking-widest">
          <span aria-hidden="true" className={`h-px transition-all duration-300 ${active === id ? 'w-7 bg-primary shadow-[0_0_8px_var(--color-primary)]' : 'w-3.5 bg-muted/50 group-hover:w-5 group-hover:bg-primary'}`} />
          <span className={`rounded bg-bg/90 px-1.5 py-0.5 transition-opacity ${active === id ? 'text-primary' : 'text-muted'} opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100`}>{label}</span>
          <span aria-hidden="true" className={`absolute left-9 transition-opacity group-hover:opacity-0 ${active === id ? 'text-primary opacity-100' : 'opacity-0'}`}>{String(i + 1).padStart(2, '0')}</span>
          <span className="sr-only">{label}</span>
        </a>
      ))}
      <span aria-hidden="true" className="mt-2 font-mono text-[10px] tabular-nums text-muted">{percent}%</span>
    </nav>
  );
}
