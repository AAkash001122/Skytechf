import { motion } from 'framer-motion';
import { Flame, Inbox, Radar, Target } from 'lucide-react';
import { CountUp } from './ActivityCharts';
import { cardClass, timeAgo } from './ui';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const STEPS = [
  ['visits', 'Visited the website'],
  ['explored', 'Explored it (2+ pages or half a page)'],
  ['stayed', 'Stayed 30 seconds or more'],
  ['sawWork', 'Opened Services or Experience'],
  ['sawContact', 'Went to contact'],
  ['reached', 'Contacted you (WhatsApp, call, email, form)'],
];
const share = (part, whole) => (whole ? Math.round((part / whole) * 100) : 0);

function Title({ icon: Icon, children, note }) {
  return (
    <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
      <h2 className="flex items-center gap-2.5 text-lg font-semibold">
        <span className="flex size-9 items-center justify-center rounded-xl border border-primary/40 bg-primary/10 text-primary"><Icon size={17} aria-hidden="true" /></span>
        {children}
      </h2>
      {note && <span className="text-xs text-muted">{note}</span>}
    </div>
  );
}

/** How far visitors got, step by step, from visit to enquiry. */
function Journey({ behaviour, enquiries }) {
  return (
    <section className={`${cardClass} min-w-0 p-5`} aria-label="Client journey">
      <Title icon={Target} note="share of all visits">Client journey</Title>
      <ol className="space-y-3">
        {STEPS.map(([key, label], i) => (
          <li key={key}>
            <div className="flex justify-between gap-3 text-sm">
              <span>{label}</span>
              <span className="shrink-0 font-mono tabular-nums text-muted">{behaviour[key]} · {share(behaviour[key], behaviour.visits)}%</span>
            </div>
            <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-primary/10">
              <motion.div className={`h-full rounded-full ${key === 'reached' ? 'bg-success' : 'bg-linear-to-r from-blue-500 to-primary'}`} initial={{ width: 0 }} animate={{ width: `${share(behaviour[key], behaviour.visits)}%` }} transition={{ delay: i * 0.08, duration: 0.8, ease: 'easeOut' }} />
            </div>
          </li>
        ))}
      </ol>
      <div className="mt-5 flex items-center gap-3 rounded-2xl border border-success/30 bg-success/10 p-4">
        <Inbox size={20} aria-hidden="true" className="text-success" />
        <p className="text-sm">
          <strong className="text-xl tabular-nums"><CountUp value={enquiries.now} /></strong> enquiry form{enquiries.now === 1 ? '' : 's'} received
          <span className="block text-xs text-muted">{enquiries.before} in the period before · {share(behaviour.newVisits, behaviour.visits)}% of visits were first-time visitors</span>
        </p>
      </div>
    </section>
  );
}

/** Visits most likely to become clients, with the reasons. */
function Interested({ visits, onPick }) {
  return (
    <section className={`${cardClass} min-w-0 p-5`} aria-label="Interested visitors">
      <Title icon={Flame} note="scored from what they did">Most interested visitors</Title>
      {visits.length === 0 ? <p className="py-10 text-center text-sm text-muted">No one has shown strong interest in this period yet.</p> : (
        <ul className="space-y-2.5">
          {visits.map((v) => (
            <li key={v._id}>
              <button type="button" onClick={() => onPick(v)} aria-haspopup="dialog" className="flex w-full items-center gap-3 rounded-2xl border border-line bg-bg/40 p-3 text-left transition-colors hover:border-primary/60">
                <span className="relative flex size-12 shrink-0 items-center justify-center rounded-full" style={{ background: `conic-gradient(var(--color-primary) ${v.score * 3.6}deg, color-mix(in srgb, var(--color-primary) 14%, transparent) 0)` }}>
                  <span className="flex size-9 items-center justify-center rounded-full bg-surface font-mono text-xs font-bold tabular-nums">{v.score}</span>
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold">{v.deviceName || v.device}{v.ip ? ` · ${v.ip}` : ''}</span>
                  <span className="block truncate text-xs text-muted">{v.reasons.join(' · ')}</span>
                </span>
                <span className="shrink-0 text-xs text-muted">{v.online ? <span className="text-success">online</span> : timeAgo(v.lastSeen)}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

/** Which day and hour people visit, so you know when to be ready. */
function WeekMap({ week }) {
  const max = Math.max(1, ...week.flat());
  return (
    <section className={`${cardClass} min-w-0 p-5`} aria-label="Weekly heat map">
      <Title icon={Radar} note="India time · brighter means more visits">When visitors come</Title>
      <div className="overflow-x-auto">
        <div className="min-w-[34rem] space-y-1">
          {week.map((hours, d) => (
            <div key={DAYS[d]} className="flex items-center gap-1">
              <span className="w-9 shrink-0 font-mono text-[10px] uppercase text-muted">{DAYS[d]}</span>
              {hours.map((count, h) => (
                <span key={h} title={`${DAYS[d]} ${h}:00 - ${count} visits`} className="h-5 flex-1 rounded-[3px] bg-primary" style={{ opacity: count ? 0.3 + 0.7 * (count / max) : 0.08 }} />
              ))}
            </div>
          ))}
          <div className="flex justify-between pl-10 font-mono text-[10px] text-muted"><span>12 am</span><span>6 am</span><span>12 pm</span><span>6 pm</span><span>11 pm</span></div>
        </div>
      </div>
    </section>
  );
}

export default function ActivityInsights({ data, onPick }) {
  // An older server does not send these yet.
  if (!data.behaviour) return null;
  return (
    <>
      <div className="grid gap-6 xl:grid-cols-2">
        <Journey behaviour={data.behaviour} enquiries={data.enquiries} />
        <Interested visits={data.interested} onPick={onPick} />
      </div>
      <WeekMap week={data.week} />
    </>
  );
}
