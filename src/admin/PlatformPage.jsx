import { useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, ArrowUpRight, Bell, Inbox, MailOpen, MessageSquare, Send } from 'lucide-react';
import { platforms } from '../config/workLinks';
import { useNotifications } from './NotificationsContext';
import BrandIcon from './BrandIcon';
import { ConnectGmail, external, MailRow } from './MailParts';
import { GitHubPanel } from './WorkHub';
import { cardClass, Skeleton } from './ui';
import './workhub.css';

const mailStats = [
  { id: 'all', label: 'Mails received', icon: Inbox, match: () => true },
  { id: 'unread', label: 'Unread', icon: MailOpen, match: (m) => m.unread },
  { id: 'applied', label: 'Applications', icon: Send, match: (m) => m.kind === 'applied' },
  { id: 'message', label: 'Messages', icon: MessageSquare, match: (m) => m.kind === 'message' },
  { id: 'alert', label: 'Notifications', icon: Bell, match: (m) => m.kind === 'alert' },
];

function Header({ platform }) {
  return (
    <motion.section initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="theme-dark relative overflow-hidden rounded-3xl border border-white/10 bg-[#070B18] p-6 sm:p-9">
      <div aria-hidden="true" className="hub-aurora -right-16 -top-28 size-96" style={{ background: platform.color }} />
      <div aria-hidden="true" className="grid-fade absolute inset-0 opacity-30" />
      <div className="relative">
        <Link to="/admin/work" className="inline-flex items-center gap-1.5 text-xs font-medium text-white/70 hover:text-white"><ArrowLeft size={14} aria-hidden="true" /> Work Hub</Link>
        <div className="mt-5 flex flex-wrap items-center justify-between gap-5">
          <div className="flex items-center gap-4">
            <BrandIcon platform={platform} size={30} />
            <div>
              <h1 className="text-3xl font-bold sm:text-4xl">{platform.name}</h1>
              <p className="mt-1 text-sm text-white/70">{platform.tagline}</p>
            </div>
          </div>
          <a href={platform.url} {...external} className="btn-shine inline-flex items-center gap-2 rounded-xl px-6 py-3.5 text-sm font-semibold text-white shadow-lg transition-all hover:-translate-y-0.5 hover:brightness-110 active:scale-95" style={{ background: `linear-gradient(135deg, ${platform.color}, color-mix(in srgb, ${platform.color} 55%, #000))` }}>
            Open tool <ArrowUpRight size={17} aria-hidden="true" />
          </a>
        </div>
        {platform.links.length > 0 && (
          <div className="mt-6 flex flex-wrap gap-2">
            {platform.links.map((l) => (
              <a key={l.label} href={l.url} {...external} className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-medium text-white/85 transition-all hover:-translate-y-0.5 hover:border-white/40">
                {l.label} <ArrowUpRight size={12} aria-hidden="true" />
              </a>
            ))}
          </div>
        )}
      </div>
    </motion.section>
  );
}

function MailActivity({ platform }) {
  const { mail } = useNotifications();
  const [filter, setFilter] = useState('all');
  if (!mail) return <Skeleton className="mt-6 h-72 w-full" />;
  if (mail.failed || !mail.connected) return <section className={`${cardClass} mt-6`}><ConnectGmail mail={mail} /></section>;

  const items = (mail.items ?? []).filter((m) => m.source === platform.id);
  const active = mailStats.find((s) => s.id === filter);
  const shown = items.filter(active.match);

  return (
    <>
      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {mailStats.map(({ id, label, icon: Icon, match }, i) => (
          <motion.button key={id} type="button" aria-pressed={filter === id} onClick={() => setFilter(id)} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 * i }} className={`${cardClass} p-4 text-left transition-all hover:-translate-y-0.5 ${filter === id ? 'border-primary! shadow-[0_0_30px_-12px_var(--color-primary)]' : ''}`}>
            <Icon size={18} aria-hidden="true" className="text-primary" />
            <span className="mt-3 block text-3xl font-bold tabular-nums">{items.filter(match).length}</span>
            <span className="block text-xs text-muted">{label}</span>
          </motion.button>
        ))}
      </div>
      <section className={`${cardClass} mt-6 overflow-hidden`}>
        <h2 className="border-b border-line px-5 py-4 text-lg font-semibold">{active.label}</h2>
        {shown.length === 0 ? (
          <p className="px-5 py-12 text-center text-sm text-muted">Nothing here from {platform.name} in the last 90 days.</p>
        ) : (
          <ul className="max-h-[32rem] overflow-y-auto">{shown.map((m, i) => <MailRow key={m.id} item={m} index={i} />)}</ul>
        )}
      </section>
      <p className="mt-3 text-xs text-muted">Counted from the mails {platform.name} sent to your Gmail in the last 90 days. Activity that sends no mail is only visible on {platform.name} itself.</p>
    </>
  );
}

export default function PlatformPage() {
  const { id } = useParams();
  const { github } = useNotifications();
  const platform = platforms.find((p) => p.id === id);
  if (!platform) return <Navigate to="/admin/work" replace />;
  return (
    <div key={id}>
      <Header platform={platform} />
      {id === 'github' ? <div className="mt-6"><GitHubPanel data={github} /></div> : <MailActivity platform={platform} />}
    </div>
  );
}
