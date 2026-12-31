import { useEffect, useState } from 'react';
import { ArrowUpRight, ShieldCheck } from 'lucide-react';
import { projects } from '../../config/projects';
import Section, { SectionHeading } from '../Section';
import Reveal from '../Reveal';

const API_URL = import.meta.env.VITE_API_URL ?? '';
const domain = (url) => new URL(url).hostname.replace(/^www\./, '');

/** Our client websites, checked by the server: proof that what we build keeps running. */
export default function LiveProof() {
  const [data, setData] = useState(null);

  useEffect(() => {
    let alive = true;
    fetch(`${API_URL}/api/showcase`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => alive && setData(d))
      .catch(() => {}); // no answer: the section is not shown
    return () => { alive = false; };
  }, []);

  const online = (data?.sites ?? [])
    .filter((s) => s.online)
    .map((s) => ({ ...s, project: projects.find((p) => p.liveUrl && domain(p.liveUrl) === s.host) }))
    .filter((s) => s.project);
  if (!online.length) return null;
  const time = new Date(data.checkedAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });

  return (
    <Section id="live" bg="glow">
      <SectionHeading
        eyebrow="Running right now"
        title="Our work does not stop at launch"
        text={`${online.length} websites we built are online as you read this. Open any of them and try it yourself.`}
        className="mx-auto text-center"
      />
      <ul className="mt-12 flex flex-wrap justify-center gap-4">
        {online.map((s, i) => (
          <li key={s.host} className="w-full sm:w-[calc(50%-0.5rem)] lg:w-[calc(25%-0.75rem)]">
            <Reveal delay={(i % 4) * 0.06} className="h-full">
              <a href={s.project.liveUrl} target="_blank" rel="noopener noreferrer" className="card-bright group flex h-full flex-col rounded-2xl border border-ink/10 p-5 transition-all hover:-translate-y-1 hover:border-accent/60">
                <span className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-success">
                    <span aria-hidden="true" className="relative flex size-2.5">
                      <span className="absolute size-2.5 rounded-full bg-success opacity-60 motion-safe:animate-ping" />
                      <span className="size-2.5 rounded-full bg-success" />
                    </span>
                    Online
                  </span>
                  <ArrowUpRight size={16} aria-hidden="true" className="text-muted transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-primary" />
                </span>
                <span className="mt-4 font-display text-lg font-semibold">{s.project.name}</span>
                <span className="text-sm text-muted">{s.project.category}</span>
                <span className="mt-3 flex items-center gap-1.5 border-t border-ink/10 pt-3 text-xs text-muted">
                  <ShieldCheck size={13} aria-hidden="true" className="text-success" /> Secure HTTPS · {s.host}
                </span>
              </a>
            </Reveal>
          </li>
        ))}
      </ul>
      <p className="mt-6 text-center text-xs text-muted">Checked automatically by our server at {time}.</p>
    </Section>
  );
}
