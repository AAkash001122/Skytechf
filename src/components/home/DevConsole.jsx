import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { TerminalSquare } from 'lucide-react';
import { projects } from '../../config/projects';
import { site, whatsappLink } from '../../config/site';
import Section, { SectionHeading } from '../Section';

const external = { target: '_blank', rel: 'noopener noreferrer' };
const link = 'text-primary underline underline-offset-2 hover:text-ink';
const quick = ['services', 'projects', 'process', 'stack', 'contact', 'clear'];

const list = (rows) => rows.map(([key, value]) => (
  <span key={key} className="flex gap-3"><span className="w-7 shrink-0 text-muted">{key}</span><span className="min-w-0">{value}</span></span>
));

// Every answer comes from the site's own content.
const commands = {
  help: () => <>Commands: <span className="text-success">{[...quick, 'whoami', 'hire'].join('  ')}</span></>,
  whoami: () => <>visitor@skytech. {site.about.intro}</>,
  services: () => list(site.services.map((s, i) => [String(i + 1).padStart(2, '0'), s.title])),
  projects: () => list(projects.map((p, i) => [String(i + 1).padStart(2, '0'), p.liveUrl ? <a href={p.liveUrl} {...external} className={link}>{p.name}</a> : p.name])),
  process: () => <>{site.process.map((p) => p.title).join('  →  ')}</>,
  stack: () => list(site.techGroups.map((g, i) => [String(i + 1).padStart(2, '0'), `${g.title}: ${g.items.map((t) => t.name).join(', ')}`])),
  contact: () => (
    <>
      <span className="block">mail: <a href={`mailto:${site.contact.email}`} className={link}>{site.contact.email}</a></span>
      <span className="block">chat: <a href={whatsappLink()} {...external} className={link}>WhatsApp {site.contact.phone}</a></span>
      <span className="block">city: {site.contact.location}</span>
    </>
  ),
  hire: () => <>Great choice. <Link to="/contact" className={link}>Open the project form →</Link></>,
};

/** A small terminal visitors can type in. */
export default function DevConsole() {
  const [log, setLog] = useState([{ id: 0, command: 'help', output: commands.help() }]);
  const [value, setValue] = useState('');
  const [history, setHistory] = useState([]);
  const [at, setAt] = useState(-1); // position while walking the history
  const screen = useRef(null);
  const input = useRef(null);
  const next = useRef(1);

  // Scrolls only the terminal, never the page.
  useEffect(() => {
    if (screen.current) screen.current.scrollTop = screen.current.scrollHeight;
  }, [log]);

  const run = (raw) => {
    const command = raw.trim().slice(0, 60);
    if (!command) return;
    const key = command.toLowerCase();
    setHistory((h) => [command, ...h].slice(0, 20));
    setAt(-1);
    setValue('');
    if (key === 'clear') return setLog([]);
    const output = Object.hasOwn(commands, key) ? commands[key]() : <span className="text-red-300">command not found: {command}. Type help.</span>;
    const id = next.current;
    next.current += 1;
    return setLog((l) => [...l, { id, command, output }].slice(-12));
  };

  const onKeyDown = (e) => {
    if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;
    e.preventDefault();
    const to = Math.max(-1, Math.min(history.length - 1, at + (e.key === 'ArrowUp' ? 1 : -1)));
    setAt(to);
    setValue(to < 0 ? '' : history[to]);
  };

  return (
    <Section id="console" bg="glow">
      <SectionHeading eyebrow="Terminal" title="Ask our system" text="Type a command, or tap one below." className="mx-auto text-center" />
      <div className="hud-frame mx-auto mt-10 max-w-3xl">
        <div className="theme-dark overflow-hidden rounded-[calc(1.5rem-1px)] bg-[#050914] text-left font-mono text-[13px]">
          <div className="flex items-center gap-2 border-b border-line bg-white/5 px-4 py-2.5 text-muted">
            <TerminalSquare size={15} aria-hidden="true" className="text-success" />
            <span className="text-xs">visitor@skytech: ~</span>
            <span className="ml-auto flex items-center gap-1.5 text-[10px] uppercase tracking-widest text-success"><span aria-hidden="true" className="size-1.5 animate-pulse rounded-full bg-success" /> online</span>
          </div>
          <div ref={screen} role="log" aria-live="polite" tabIndex={0} aria-label="Terminal output" className="h-72 space-y-3 overflow-y-auto px-4 py-4 leading-6">
            {log.map((entry) => (
              <div key={entry.id}>
                <p><span className="text-success">$</span> {entry.command}</p>
                <div className="mt-0.5 break-words text-ink/85">{entry.output}</div>
              </div>
            ))}
          </div>
          <form onSubmit={(e) => { e.preventDefault(); run(value); }} className="flex items-center gap-2 border-t border-line px-4 py-3">
            <span aria-hidden="true" className="text-success">$</span>
            <input ref={input} value={value} onChange={(e) => setValue(e.target.value)} onKeyDown={onKeyDown} maxLength={60} aria-label="Terminal command" placeholder="type help and press Enter" autoComplete="off" autoCapitalize="off" spellCheck="false" className="w-full min-w-0 bg-transparent text-base outline-none sm:text-[13px]" />
          </form>
          <div className="flex flex-wrap gap-2 border-t border-line px-4 py-3">
            {quick.map((c) => (
              <button key={c} type="button" onClick={() => run(c)} className="rounded-md border border-line px-3 py-1.5 text-xs text-muted transition-all hover:-translate-y-0.5 hover:border-primary hover:text-primary">{c}</button>
            ))}
          </div>
        </div>
      </div>
    </Section>
  );
}
