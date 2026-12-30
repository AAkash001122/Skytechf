import { useState } from 'react';
import { ArrowUpRight, Mail, Search } from 'lucide-react';
import { useNotifications } from './NotificationsContext';
import { ConnectGmail, external, MailRow } from './MailParts';
import { btnPrimary, cardClass, Skeleton } from './ui';

export default function GmailInbox() {
  const { mail } = useNotifications();
  const [query, setQuery] = useState('');
  const [onlyUnread, setOnlyUnread] = useState(false);
  const term = query.trim().toLowerCase();
  const shown = (mail?.inbox ?? []).filter((m) => (!onlyUnread || m.unread) && (!term || `${m.subject} ${m.from} ${m.address}`.toLowerCase().includes(term)));

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="flex items-center gap-3 text-3xl font-bold"><Mail size={28} aria-hidden="true" className="text-primary" /> Gmail inbox</h1>
          <p className="mt-1 text-sm text-muted">{mail?.connected ? `${mail.inboxUnread} unread · latest ${mail.inbox?.length ?? 0} mails · checks every minute` : 'Your latest mails, as they arrive.'}</p>
        </div>
        <a href="https://mail.google.com/mail/u/0/" {...external} className={btnPrimary}>Open tool <ArrowUpRight size={16} aria-hidden="true" /></a>
      </div>

      {!mail ? <Skeleton className="mt-6 h-96 w-full" /> : mail.failed || !mail.connected ? (
        <section className={`${cardClass} mt-6`}><ConnectGmail mail={mail} /></section>
      ) : (
        <section className={`${cardClass} mt-6 overflow-hidden`}>
          <div className="flex flex-wrap items-center gap-3 border-b border-line p-4">
            <label className="flex min-w-0 flex-1 items-center gap-2 rounded-xl border border-line px-3 py-2">
              <Search size={16} aria-hidden="true" className="shrink-0 text-muted" />
              <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search sender or subject" aria-label="Search mails" className="w-full min-w-0 bg-transparent text-sm outline-none" />
            </label>
            <button type="button" aria-pressed={onlyUnread} onClick={() => setOnlyUnread((v) => !v)} className={`rounded-xl border px-4 py-2 text-sm font-medium ${onlyUnread ? 'border-primary bg-primary/10 text-primary' : 'border-line text-muted'}`}>Unread only</button>
          </div>
          {shown.length === 0 ? (
            <p className="px-5 py-14 text-center text-sm text-muted">No mails to show.</p>
          ) : (
            <ul className="max-h-[38rem] overflow-y-auto">{shown.map((m, i) => <MailRow key={m.id} item={m} index={i} />)}</ul>
          )}
        </section>
      )}
    </div>
  );
}
