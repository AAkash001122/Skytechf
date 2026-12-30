import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, Bell, BookMarked, Mail, Star } from 'lucide-react';
import { platforms } from '../config/workLinks';
import { useNotifications } from './NotificationsContext';
import BrandIcon from './BrandIcon';
import { btnGhost, cardClass, Skeleton, timeAgo } from './ui';
import './workhub.css';

const external = { target: '_blank', rel: 'noopener noreferrer' };
const byId = Object.fromEntries(platforms.map((p) => [p.id, p]));
const rise = (i = 0) => ({ initial: { opacity: 0, y: 28 }, animate: { opacity: 1, y: 0 }, transition: { delay: 0.08 * i, duration: 0.55, ease: [0.22, 1, 0.36, 1] } });

// Card tilts towards the pointer.
const tilt = (e) => {
  const r = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty('--ry', `${((e.clientX - r.left) / r.width - 0.5) * 9}deg`);
  e.currentTarget.style.setProperty('--rx', `${(0.5 - (e.clientY - r.top) / r.height) * 9}deg`);
};
const untilt = (e) => {
  e.currentTarget.style.setProperty('--rx', '0deg');
  e.currentTarget.style.setProperty('--ry', '0deg');
};

function Hero({ total }) {
  return (
    <motion.section {...rise()} className="theme-dark relative overflow-hidden rounded-3xl border border-white/10 bg-[#070B18] p-6 sm:p-10">
      <div aria-hidden="true" className="hub-aurora -left-20 -top-24 size-80" style={{ background: byId.upwork.color }} />
      <div aria-hidden="true" className="hub-aurora left-1/3 -top-32 size-96" style={{ background: byId.indeed.color, animationDelay: '-4s' }} />
      <div aria-hidden="true" className="hub-aurora -right-20 bottom-[-9rem] size-80" style={{ background: byId.github.color, animationDelay: '-8s' }} />
      <div aria-hidden="true" className="grid-fade absolute inset-0 opacity-30" />
      <div className="relative flex items-center justify-between gap-8">
        <div>
          <p className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-medium tracking-widest text-white/80 backdrop-blur">
            <span aria-hidden="true" className="relative flex size-2"><span className="hub-ping absolute size-2 rounded-full bg-success" /><span className="size-2 rounded-full bg-success" /></span>
            LIVE WORKSPACE
          </p>
          <h1 className="mt-4 text-3xl font-bold leading-tight sm:text-5xl">Work Hub</h1>
          <p className="mt-3 max-w-md text-sm text-white/70 sm:text-base">Upwork, Indeed, WorkIndia, Apna and GitHub in one command centre.</p>
          <motion.p key={total} initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="mt-6 flex items-center gap-3">
            <span className="text-5xl font-bold tabular-nums">{total}</span>
            <span className="text-sm text-white/60">unread<br />alerts</span>
          </motion.p>
        </div>
        <div aria-hidden="true" className="relative hidden size-60 shrink-0 md:block">
          <div className="absolute inset-0 rounded-full border border-dashed border-white/20" />
          <div className="absolute inset-9 rounded-full border border-white/10" />
          <div className="absolute inset-0 m-auto flex size-16 items-center justify-center rounded-2xl bg-white/10 backdrop-blur"><Bell size={26} /></div>
          <div className="hub-orbit absolute inset-0">
            {platforms.map((p, i) => (
              <div key={p.id} className="absolute inset-0" style={{ transform: `rotate(${(i * 360) / platforms.length}deg)` }}>
                <div className="absolute -top-6 left-1/2 -translate-x-1/2" style={{ transform: `rotate(${(-i * 360) / platforms.length}deg)` }}>
                  <div className="hub-orbit-back"><BrandIcon platform={p} size={20} /></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </motion.section>
  );
}

function PlatformCard({ platform, unread, index }) {
  return (
    <motion.div {...rise(index + 1)} className="h-full">
      <article className="hub-card h-full" style={{ '--brand': platform.color }} onPointerMove={tilt} onPointerLeave={untilt}>
        <div className="group relative flex h-full flex-col overflow-hidden rounded-[calc(1.5rem-1.5px)] bg-surface p-6">
          <div aria-hidden="true" className="pointer-events-none absolute -right-16 -top-16 size-52 rounded-full opacity-30 transition-all duration-500 group-hover:scale-125 group-hover:opacity-60" style={{ background: `radial-gradient(closest-side, ${platform.color}, transparent)` }} />
          <div className="relative flex items-start justify-between gap-3">
            <BrandIcon platform={platform} size={24} className="transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-110" />
            {unread > 0 && (
              <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 400, damping: 14 }} className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold text-white" style={{ background: platform.color }}>
                <Bell size={12} aria-hidden="true" /> {unread} new
              </motion.span>
            )}
          </div>
          <h2 className="relative mt-5 text-2xl font-semibold">{platform.name}</h2>
          <p className="relative mt-1 text-sm text-muted">{platform.tagline}</p>
          <div className="relative mt-5 flex flex-wrap gap-2">
            {platform.links.map((l) => (
              <a key={l.label} href={l.url} {...external} className="rounded-full border border-line px-3 py-1.5 text-xs font-medium transition-all hover:-translate-y-0.5 hover:border-accent hover:text-primary">{l.label}</a>
            ))}
          </div>
          <div className="flex-1" />
          <a href={platform.url} {...external} className="btn-shine relative mt-6 inline-flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold text-white transition-all hover:brightness-110 active:scale-95" style={{ background: `linear-gradient(135deg, ${platform.color}, color-mix(in srgb, ${platform.color} 55%, #000))` }}>
            {platform.action} <ArrowUpRight size={16} aria-hidden="true" />
          </a>
        </div>
      </article>
    </motion.div>
  );
}

const tabs = [{ id: 'all', name: 'All' }, byId.upwork, byId.indeed, byId.workindia, byId.apna];

function MailFeed({ mail }) {
  const [tab, setTab] = useState('all');
  if (!mail) return <Skeleton className="h-72 w-full" />;
  const items = mail.items?.filter((m) => tab === 'all' || m.source === tab) ?? [];

  return (
    <section className={`${cardClass} overflow-hidden`}>
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4">
        <h2 className="flex items-center gap-2 text-lg font-semibold"><Mail size={18} aria-hidden="true" className="text-primary" /> Job alerts</h2>
        <div role="tablist" aria-label="Filter alerts" className="flex flex-wrap gap-1 rounded-2xl border border-line p-1">
          {tabs.map((t) => (
            <button key={t.id} type="button" role="tab" aria-selected={tab === t.id} onClick={() => setTab(t.id)} className={`relative rounded-full px-3.5 py-1.5 text-xs font-semibold ${tab === t.id ? 'text-bg' : 'text-muted'}`}>
              {tab === t.id && <motion.span layoutId="hub-tab" className="absolute inset-0 rounded-full bg-primary" transition={{ type: 'spring', stiffness: 380, damping: 30 }} />}
              <span className="relative">{t.name}</span>
            </button>
          ))}
        </div>
      </div>

      {mail.failed || !mail.connected ? (
        <div className="p-5 text-sm">
          <p className="font-semibold">Connect Gmail to see Upwork, Indeed, WorkIndia and Apna alerts here</p>
          <ol className="mt-3 list-decimal space-y-1.5 pl-5 text-muted">
            <li>Turn on 2-Step Verification for the Gmail account that receives these alerts.</li>
            <li>Create a Google <strong>app password</strong>.</li>
            <li>In your backend settings add <code>ALERTS_GMAIL_USER</code> and <code>ALERTS_GMAIL_APP_PASSWORD</code>.</li>
            <li>Redeploy the backend.</li>
          </ol>
          <a href="https://myaccount.google.com/apppasswords" {...external} className={`${btnGhost} mt-4`}>Create app password <ArrowUpRight size={14} aria-hidden="true" /></a>
          {(mail.error || mail.failed) && <p role="alert" className="mt-3 text-primary-text">{mail.error || mail.failed}</p>}
        </div>
      ) : items.length === 0 ? (
        <p className="px-5 py-14 text-center text-sm text-muted">No alerts in the last 30 days.</p>
      ) : (
        <ul className="max-h-[30rem] overflow-y-auto">
          <AnimatePresence mode="popLayout" initial>
            {items.map((m, i) => (
              <motion.li key={m.id} layout initial={{ opacity: 0, x: -24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 24 }} transition={{ delay: Math.min(i, 8) * 0.05 }} className="border-b border-line last:border-0">
                <a href={m.url} {...external} className="group flex items-center gap-4 px-5 py-3.5 transition-colors hover:bg-primary/5">
                  <BrandIcon platform={byId[m.source]} size={16} className="p-2.5! transition-transform group-hover:scale-110" />
                  <span className="min-w-0 flex-1">
                    <span className={`block truncate text-sm ${m.unread ? 'font-semibold' : 'text-muted'}`}>{m.subject}</span>
                    <span className="block truncate text-xs text-muted">{m.from} · {timeAgo(m.date)}</span>
                  </span>
                  {m.unread && <span aria-label="Unread" className="size-2.5 shrink-0 rounded-full" style={{ background: byId[m.source].color }} />}
                  <ArrowUpRight size={16} aria-hidden="true" className="shrink-0 opacity-0 transition-all group-hover:translate-x-0.5 group-hover:opacity-100" />
                </a>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      )}
    </section>
  );
}

function GitHubPanel({ data }) {
  if (!data) return <Skeleton className="h-72 w-full" />;
  if (data.failed) return <p role="alert" className={`${cardClass} p-5 text-sm`}>GitHub data could not be loaded: {data.failed}</p>;
  const { profile, repos, notifications, connected, error } = data;

  return (
    <section className={`${cardClass} overflow-hidden`}>
      {profile ? (
        <div className="flex items-center gap-4 border-b border-line px-5 py-4">
          <span className="rounded-full p-0.5" style={{ background: `linear-gradient(135deg, ${byId.github.color}, ${byId.indeed.color})` }}>
            <img src={profile.avatar} alt="" width="52" height="52" className="size-13 rounded-full" />
          </span>
          <div className="min-w-0">
            <p className="truncate font-semibold">{profile.name || profile.login}</p>
            <p className="text-xs text-muted">{profile.repos} repositories · {profile.followers} followers · {profile.following} following</p>
          </div>
        </div>
      ) : (
        <p className="border-b border-line px-5 py-4 text-sm text-muted">{error || 'Profile unavailable.'}</p>
      )}

      <h3 className="px-5 pt-4 text-xs font-semibold uppercase tracking-widest text-muted">Notifications</h3>
      {!connected ? (
        <div className="px-5 pb-4 pt-2 text-sm text-muted">
          <p>Add a classic token with the <code>notifications</code> permission to your backend as <code>GITHUB_TOKEN</code>.</p>
          <a href="https://github.com/settings/tokens/new?scopes=notifications&description=SkyTech%20admin" {...external} className={`${btnGhost} mt-3`}>Create token <ArrowUpRight size={14} aria-hidden="true" /></a>
          {error && <p role="alert" className="mt-2">{error}</p>}
        </div>
      ) : notifications.length === 0 ? (
        <p className="px-5 py-4 text-sm text-muted">No unread notifications.</p>
      ) : (
        <ul className="max-h-52 overflow-y-auto">
          {notifications.map((n) => (
            <li key={n.id}>
              <a href={n.url} {...external} className="block px-5 py-2.5 hover:bg-primary/5">
                <span className="block truncate text-sm font-semibold">{n.title}</span>
                <span className="block truncate text-xs text-muted">{n.repo} · {n.reason} · {timeAgo(n.updatedAt)}</span>
              </a>
            </li>
          ))}
        </ul>
      )}

      <h3 className="border-t border-line px-5 pt-4 text-xs font-semibold uppercase tracking-widest text-muted">Latest repositories</h3>
      <ul className="py-2">
        {repos.map((r, i) => (
          <motion.li key={r.name} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.06 * i }}>
            <a href={r.url} {...external} className="flex items-center gap-3 px-5 py-2 transition-all hover:translate-x-1 hover:bg-primary/5">
              <BookMarked size={16} aria-hidden="true" className="shrink-0 text-primary" />
              <span className="min-w-0 flex-1 truncate text-sm">{r.name}</span>
              <span className="shrink-0 text-xs text-muted">{timeAgo(r.pushedAt)}</span>
              {r.stars > 0 && <span className="inline-flex items-center gap-1 text-xs text-muted"><Star size={12} aria-hidden="true" /> {r.stars}</span>}
            </a>
          </motion.li>
        ))}
      </ul>
    </section>
  );
}

export default function WorkHub() {
  const { github, mail, workUnread } = useNotifications();
  const reduce = useReducedMotion();
  const total = Object.values(workUnread).reduce((a, b) => a + b, 0);
  return (
    <div className={reduce ? '[&_*]:!transform-none' : undefined}>
      <Hero total={total} />
      <div className="mt-6 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {platforms.map((p, i) => <PlatformCard key={p.id} platform={p} index={i} unread={workUnread[p.id]} />)}
      </div>
      <motion.div {...rise(4)} className="mt-6 grid items-start gap-6 xl:grid-cols-[1.5fr_1fr]">
        <MailFeed mail={mail} />
        <GitHubPanel data={github} />
      </motion.div>
    </div>
  );
}
