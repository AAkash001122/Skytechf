import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { CornerDownLeft, Search } from 'lucide-react';

/** Ctrl+K (or the search button): type a page name and press Enter to jump there. */
export default function CommandPalette({ pages }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [picked, setPicked] = useState(0);
  const navigate = useNavigate();
  const input = useRef(null);
  const found = pages.filter((p) => p.label.toLowerCase().includes(query.trim().toLowerCase()));

  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen((v) => !v);
      }
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    if (!open) return;
    setQuery('');
    setPicked(0);
    requestAnimationFrame(() => input.current?.focus());
  }, [open]);

  const go = (page) => {
    if (!page) return;
    setOpen(false);
    navigate(page.to);
  };
  const onKeyDown = (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setPicked((i) => Math.min(found.length - 1, i + 1)); }
    if (e.key === 'ArrowUp') { e.preventDefault(); setPicked((i) => Math.max(0, i - 1)); }
    if (e.key === 'Enter') go(found[picked]);
  };

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} aria-label="Search pages (Ctrl+K)" className="inline-flex shrink-0 items-center gap-2 rounded-xl border border-line p-2.5 text-sm text-muted transition-colors hover:border-primary/60 hover:text-ink">
        <Search size={16} aria-hidden="true" />
        <kbd className="hidden rounded border border-line px-1.5 font-mono text-[10px] md:inline">Ctrl K</kbd>
      </button>
      <AnimatePresence>
        {open && (
          <motion.div className="fixed inset-0 z-[60] flex items-start justify-center bg-black/70 p-4 pt-[12vh] backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(false)}>
            <motion.div role="dialog" aria-modal="true" aria-label="Search pages" initial={{ y: -20, scale: 0.96 }} animate={{ y: 0, scale: 1 }} onClick={(e) => e.stopPropagation()} className="hud-frame w-full max-w-lg">
              <div className="overflow-hidden rounded-[calc(1.5rem-1px)] bg-surface">
                <label className="flex items-center gap-3 border-b border-line px-5 py-4">
                  <Search size={18} aria-hidden="true" className="text-primary" />
                  <input ref={input} value={query} onChange={(e) => { setQuery(e.target.value); setPicked(0); }} onKeyDown={onKeyDown} placeholder="Where do you want to go?" aria-label="Page name" className="w-full bg-transparent text-base outline-none placeholder:text-muted" />
                </label>
                <ul className="max-h-[50vh] overflow-y-auto p-2">
                  {found.length === 0 && <li className="px-3 py-6 text-center text-sm text-muted">No page with that name.</li>}
                  {found.map((p, i) => (
                    <li key={p.to}>
                      <button type="button" onClick={() => go(p)} onMouseEnter={() => setPicked(i)} className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-sm ${i === picked ? 'bg-primary/15 text-primary' : ''}`}>
                        {p.label}
                        {i === picked && <CornerDownLeft size={14} aria-hidden="true" />}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
