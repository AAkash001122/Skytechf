import { useState } from 'react';
import { ArrowUpRight, MessageCircle, Send } from 'lucide-react';
import { external } from './MailParts';
import { btnPrimary, cardClass } from './ui';

const field = 'mt-1.5 w-full rounded-xl border border-line bg-transparent px-3.5 py-2.5 text-sm outline-none focus:border-primary';

export default function WhatsApp() {
  const [phone, setPhone] = useState('');
  const [text, setText] = useState('');
  const [error, setError] = useState('');

  const send = (e) => {
    e.preventDefault();
    let digits = phone.replace(/\D/g, '');
    if (digits.length === 10) digits = `91${digits}`; // Indian mobile typed without the country code
    if (digits.length < 11 || digits.length > 15) return setError('Enter a 10-digit mobile number, or a number with its country code.');
    setError('');
    window.open(`https://wa.me/${digits}${text ? `?text=${encodeURIComponent(text)}` : ''}`, '_blank', 'noopener,noreferrer');
    return undefined;
  };

  return (
    <div>
      <section className="theme-dark relative overflow-hidden rounded-3xl border border-white/10 bg-[#070B18] p-6 sm:p-9">
        <div aria-hidden="true" className="grid-fade absolute inset-0 opacity-30" />
        <div className="relative flex flex-wrap items-center justify-between gap-5">
          <div className="flex items-center gap-4">
            <span aria-hidden="true" className="rounded-2xl bg-[#25D366] p-3.5 text-white shadow-[0_12px_30px_-12px_#25D366]"><MessageCircle size={28} /></span>
            <div>
              <h1 className="text-3xl font-bold">WhatsApp</h1>
              <p className="mt-1 text-sm text-white/70">Open your chats, or message any number without saving it.</p>
            </div>
          </div>
          <a href="https://web.whatsapp.com/" {...external} className={btnPrimary}>Open tool <ArrowUpRight size={16} aria-hidden="true" /></a>
        </div>
      </section>

      <div className="mt-6 grid gap-5 lg:grid-cols-[1.3fr_1fr]">
        <form onSubmit={send} noValidate className={`${cardClass} p-5 sm:p-6`}>
          <h2 className="text-lg font-semibold">Quick message</h2>
          <label className="mt-4 block text-sm font-medium">Mobile number
            <input type="tel" inputMode="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="98765 43210" className={field} />
          </label>
          <label className="mt-4 block text-sm font-medium">Message (optional)
            <textarea rows={4} value={text} onChange={(e) => setText(e.target.value)} className={field} />
          </label>
          {error && <p role="alert" className="mt-3 text-sm text-primary-text">{error}</p>}
          <button type="submit" className={`${btnPrimary} mt-5`}><Send size={16} aria-hidden="true" /> Open chat</button>
        </form>
        <div className={`${cardClass} p-5 text-sm sm:p-6`}>
          <h2 className="text-lg font-semibold">Why chats are not shown here</h2>
          <p className="mt-3 text-muted">WhatsApp does not allow a personal account to be shown inside another website. Unofficial tools that do it can get your number banned, so none is used here.</p>
          <p className="mt-3 text-muted">For chats inside your own panel, WhatsApp offers the official <strong>Business Platform</strong>, set up through a Meta business account.</p>
          <a href="https://business.whatsapp.com/products/business-platform" {...external} className="mt-4 inline-flex items-center gap-1.5 font-medium text-primary">Learn about Business Platform <ArrowUpRight size={14} aria-hidden="true" /></a>
        </div>
      </div>
    </div>
  );
}
