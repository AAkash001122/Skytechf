import { useEffect } from 'react';

/** Tells the card under the mouse where the pointer is, so its light can follow it (see "tech light" in index.css). */
export default function TechFx() {
  useEffect(() => {
    if (!window.matchMedia('(pointer: fine)').matches) return undefined;
    const move = (e) => {
      const card = e.target.closest?.('.card-bright, .admin-card, .tech-card');
      if (!card) return;
      const r = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${e.clientX - r.left}px`);
      card.style.setProperty('--my', `${e.clientY - r.top}px`);
    };
    document.addEventListener('pointermove', move, { passive: true });
    return () => document.removeEventListener('pointermove', move);
  }, []);
  return null;
}
