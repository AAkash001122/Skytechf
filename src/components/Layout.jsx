import { useCallback, useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Navbar from './Navbar';
import Footer from './Footer';
import AiChat from './chat/AiChat';
import AmbientBackground from './AmbientBackground';
import ScrollProgress from './ScrollProgress';
import WelcomeIntro from './welcome/WelcomeIntro';
import AnnouncementPopup from './AnnouncementPopup';
import useTheme from '../hooks/useTheme';
import { usePalette } from '../theme/PaletteContext';
import useVisitorTracking from '../hooks/useVisitorTracking';

export default function Layout() {
  const { pathname, hash } = useLocation();
  const { palette } = usePalette();
  // The light/dark button belongs to the default colours; an admin-chosen colour theme defines its own background.
  const custom = palette !== 'default';
  const [theme, toggleTheme] = useTheme(!custom);
  useVisitorTracking();
  // Overlay on the existing homepage only. Layout stays mounted across route changes, so it shows once per page load.
  const [intro, setIntro] = useState(pathname === '/');
  const closeIntro = useCallback(() => setIntro(false), []);

  useEffect(() => {
    window.scrollTo(0, 0);
    if (!hash) return undefined;
    // The page is loaded on demand, so wait for the linked block to appear before scrolling to it.
    let tries = 0;
    const timer = setInterval(() => {
      const target = document.getElementById(hash.slice(1));
      tries += 1;
      if (target) target.scrollIntoView({ block: 'start', behavior: 'smooth' });
      if (target || tries > 30) clearInterval(timer);
    }, 100);
    return () => clearInterval(timer);
  }, [pathname, hash]);

  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-bg"
      >
        Skip to content
      </a>
      <AmbientBackground />
      <ScrollProgress />
      <Navbar theme={theme} onToggleTheme={custom ? null : toggleTheme} />
      <main id="main"><Outlet /></main>
      <Footer />
      <AiChat />
      <WelcomeIntro open={intro} onClose={closeIntro} />
      <AnnouncementPopup ready={!intro} />
    </>
  );
}
