import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Bell, BellRing, Mail, Monitor, Smartphone, Tablet, Users, Volume2, VolumeX } from 'lucide-react';
import { useNotifications } from './NotificationsContext';
import { timeAgo } from './ui';

const icons = { Mobile: Smartphone, Tablet, Desktop: Monitor };

/** The bell: visitor alerts and new contact messages in one panel. */
export default function AlertCenter() {
  const { unread, items, visits, seenAt, unseenVisits, markVisitsSeen, sound, toggleSound } = useNotifications();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState('visitors');
  const [permission, setPermission] = useState(() => window.Notification?.permission ?? 'unsupported');
  const [highlight, setHighlight] = useState(0); // "new" marker as it was when the panel opened
  const ref = useRef(null);
  const total = unread + unseenVisits;

  useEffect(() => {
    if (!open) return undefined;
    const onDoc = (e) => { if (!ref.current?.contains(e.target)) setOpen(false); };
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', onDoc);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDoc);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const toggle = () => {
    if (!open) {
      setHighlight(seenAt);
      setTab('visitors');
      markVisitsSeen();
    }
    setOpen(!open);
  };
  const go = (to) => {
    setOpen(false);
    navigate(to);
  };

  const tabs = [
    { id: 'visitors', label: 'Visitors', icon: Users, count: 0 },
    { id: 'messages', label: 'Messages', icon: Mail, count: unread },
  ];

  return (
    <div ref={ref} className="relative">
      <button type="button" onClick={toggle} aria-label={`Notifications${total ? `, ${total} new` : ''}`} aria-expanded={open} className="relative rounded-xl border border-line p-2.5 transition-all hover:border-accent/60 hover:bg-white/5">
        <motion.span key={total} className="block" animate={total ? { rotate: [0, -18, 16, -12, 8, 0] } : {}} transition={{ duration: 0.7 }}>
          {total ? <BellRing size={18} aria-hidden="true" className="text-primary" /> : <Bell size={18} aria-hidden="true" />}
        </motion.span>
        {total > 0 && <span className="absolute -right-1.5 -top-1.5 flex min-w-5 items-center justify-center rounded-full bg-primary px-1.5 text-[11px] font-bold leading-5 text-bg">{total > 99 ? '99+' : total}</span>}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.96 }}
            transition={{ duration: 0.18 }}
            className="fixed inset-x-3 top-18 z-40 origin-top-right overflow-hidden rounded-2xl border border-line bg-surface shadow-2xl shadow-black/50 sm:absolute sm:inset-x-auto sm:right-0 sm:top-full sm:mt-2 sm:w-104"
          >
            <div className="flex items-center justify-between gap-2 border-b border-line px-4 py-3">
              <p className="font-semibold">Alert center</p>
              <div className="flex items-center gap-2">
                {permission === 'default' && (
                  <button type="button" onClick={() => window.Notification.requestPermission().then(setPermission)} className="rounded-full border border-line px-3 py-1 text-xs font-medium hover:border-accent">
                    Desktop alerts
                  </button>
                )}
                <button type="button" onClick={toggleSound} aria-pressed={sound} aria-label={sound ? 'Turn alert sound off' : 'Turn alert sound on'} title={sound ? 'Sound on' : 'Sound off'} className="rounded-lg border border-line p-1.5 hover:border-accent">
                  {sound ? <Volume2 size={14} aria-hidden="true" /> : <VolumeX size={14} aria-hidden="true" />}
                </button>
              </div>
            </div>

            <div role="tablist" className="flex gap-1 border-b border-line p-2">
              {tabs.map((t) => (
                <button key={t.id} type="button" role="tab" aria-selected={tab === t.id} onClick={() => setTab(t.id)} className={`relative flex flex-1 items-center justify-center gap-2 rounded-xl py-2 text-sm font-semibold ${tab === t.id ? 'text-bg' : 'text-muted'}`}>
                  {tab === t.id && <motion.span layoutId="alert-tab" className="absolute inset-0 rounded-xl bg-primary" />}
                  <t.icon size={14} aria-hidden="true" className="relative" />
                  <span className="relative">{t.label}{t.count > 0 && ` (${t.count})`}</span>
                </button>
              ))}
            </div>

            <ul className="max-h-[55vh] overflow-y-auto">
              {tab === 'visitors' && visits.map((v, i) => {
                const Icon = icons[v.device] ?? Monitor;
                const fresh = new Date(v.startedAt).getTime() > highlight;
                return (
                  <motion.li key={v._id} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.04 }} className="border-b border-line last:border-0">
                    <button type="button" onClick={() => go('/admin/activity')} className={`flex w-full items-start gap-3 px-4 py-3 text-left hover:bg-primary/5 ${fresh ? 'bg-primary/10' : ''}`}>
                      <span className="rounded-xl bg-primary/10 p-2 text-primary"><Icon size={16} aria-hidden="true" /></span>
                      <span className="min-w-0 flex-1">
                        <span className="flex items-center justify-between gap-2">
                          <span className="truncate text-sm font-semibold">{v.deviceName || v.device}</span>
                          <span className="shrink-0 text-[11px] text-muted">{timeAgo(v.startedAt)}</span>
                        </span>
                        <span className="block truncate font-mono text-xs text-success">{v.ip || 'IP not recorded'}</span>
                        <span className="block truncate text-xs text-muted">{v.firstVisit ? 'New' : 'Returning'} · {v.browser} · {v.path} · {v.source}</span>
                      </span>
                    </button>
                  </motion.li>
                );
              })}
              {tab === 'messages' && items.map((n) => (
                <li key={n._id} className="border-b border-line last:border-0">
                  <button type="button" onClick={() => go(`/admin/messages/${n._id}`)} className="block w-full px-4 py-3 text-left hover:bg-primary/5">
                    <span className="flex items-center justify-between gap-3">
                      <span className="truncate text-sm font-semibold">{n.name}</span>
                      <span className="shrink-0 text-[11px] text-muted">{timeAgo(n.createdAt)}</span>
                    </span>
                    <span className="block truncate text-xs text-primary-text">{n.email}</span>
                    <span className="mt-1 line-clamp-2 text-xs text-muted">{n.preview}</span>
                  </button>
                </li>
              ))}
              {(tab === 'visitors' ? visits : items).length === 0 && <li className="px-4 py-10 text-center text-sm text-muted">{tab === 'visitors' ? 'No visitor alerts yet.' : 'You are all caught up.'}</li>}
            </ul>

            <button type="button" onClick={() => go(tab === 'visitors' ? '/admin/activity' : '/admin/messages')} className="w-full border-t border-line py-3 text-sm font-semibold text-primary hover:bg-primary/5">
              {tab === 'visitors' ? 'Open visitor activity' : 'View all messages'}
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
