import { useEffect, useRef } from 'react';
import logo from '../assets/Skyteck.png';

const CHIPS = ['Web apps', 'SaaS products', 'CRM / ERP', 'Real support'];

/**
 * The 3D medallion: a turning disc, two halo arcs, the logo on a medal that leans towards the mouse,
 * and floating labels around it. The styles are under "Medallion stage" in index.css.
 */
export default function MedalStage({ chips = CHIPS, className = '' }) {
  const ref = useRef(null);

  useEffect(() => {
    if (!window.matchMedia('(pointer: fine)').matches || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const tilt = (e) => {
      const style = ref.current?.style;
      if (!style) return;
      style.setProperty('--tx', `${(e.clientX / window.innerWidth - 0.5) * 26}deg`);
      style.setProperty('--ty', `${(0.5 - e.clientY / window.innerHeight) * 22}deg`);
    };
    window.addEventListener('pointermove', tilt, { passive: true });
    return () => window.removeEventListener('pointermove', tilt);
  }, []);

  return (
    <div ref={ref} className={`medal-stage ${className}`}>
      <i aria-hidden="true" className="medal-glow" />
      <i aria-hidden="true" className="medal-disc" />
      <i aria-hidden="true" className="medal-halo" />
      <i aria-hidden="true" className="medal-halo medal-halo-two" />
      <div className="medal">
        <img src={logo} alt="SkyTech" />
      </div>
      {chips.map((text, i) => (
        <span key={text} className={`medal-chip medal-chip-${i}`}>{text}</span>
      ))}
    </div>
  );
}
