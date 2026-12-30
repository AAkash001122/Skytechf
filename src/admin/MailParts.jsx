import { motion } from 'framer-motion';
import { ArrowUpRight, Mail } from 'lucide-react';
import { platforms } from '../config/workLinks';
import BrandIcon from './BrandIcon';
import { btnGhost, timeAgo } from './ui';

export const external = { target: '_blank', rel: 'noopener noreferrer' };

export function ConnectGmail({ mail }) {
  return (
    <div className="p-5 text-sm">
      <p className="font-semibold">Connect Gmail to see your mails and job alerts here</p>
      <ol className="mt-3 list-decimal space-y-1.5 pl-5 text-muted">
        <li>Turn on 2-Step Verification for your Gmail account.</li>
        <li>Create a Google <strong>app password</strong>.</li>
        <li>In your backend settings add <code>ALERTS_GMAIL_USER</code> and <code>ALERTS_GMAIL_APP_PASSWORD</code>.</li>
        <li>Redeploy the backend.</li>
      </ol>
      <a href="https://myaccount.google.com/apppasswords" {...external} className={`${btnGhost} mt-4`}>Create app password <ArrowUpRight size={14} aria-hidden="true" /></a>
      {(mail.error || mail.failed) && <p role="alert" className="mt-3 text-primary-text">{mail.error || mail.failed}</p>}
    </div>
  );
}

/** One mail row; opens that exact message in Gmail. */
export function MailRow({ item, index = 0 }) {
  const platform = platforms.find((p) => p.id === item.source);
  return (
    <motion.li initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: Math.min(index, 10) * 0.035 }} className="border-b border-line last:border-0">
      <a href={item.url} {...external} className="group flex items-center gap-4 px-5 py-3.5 transition-colors hover:bg-primary/5">
        {platform ? (
          <BrandIcon platform={platform} size={16} className="p-2.5! transition-transform group-hover:scale-110" />
        ) : (
          <span aria-hidden="true" className="inline-flex shrink-0 items-center justify-center rounded-2xl border border-line bg-white/5 p-2.5 text-primary transition-transform group-hover:scale-110"><Mail size={16} /></span>
        )}
        <span className="min-w-0 flex-1">
          <span className={`block truncate text-sm ${item.unread ? 'font-semibold' : 'text-muted'}`}>{item.subject}</span>
          <span className="block truncate text-xs text-muted">{item.from} · {timeAgo(item.date)}</span>
        </span>
        {item.unread && <span role="img" aria-label="Unread" className="size-2.5 shrink-0 rounded-full bg-primary" />}
        <ArrowUpRight size={16} aria-hidden="true" className="shrink-0 opacity-0 transition-all group-hover:translate-x-0.5 group-hover:opacity-100" />
      </a>
    </motion.li>
  );
}
