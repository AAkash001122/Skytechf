import { Moon, Sun } from 'lucide-react';

/** Icon button on desktop; with `menu` it is a full-width row inside the mobile menu. */
export default function ThemeToggle({ theme, onToggle, menu = false }) {
  const light = theme === 'light';
  const label = light ? 'Switch to dark mode' : 'Switch to light mode';
  const Icon = light ? Moon : Sun;
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={label}
      title={label}
      className={
        menu
          ? 'mt-1 flex w-full items-center justify-between rounded-xl px-4 py-3 text-base font-medium text-muted hover:bg-ink/5 hover:text-ink'
          : 'hidden rounded-lg border border-ink/10 p-2 text-ink transition-colors hover:bg-ink/10 lg:block'
      }
    >
      {menu && <span>{light ? 'Dark mode' : 'Light mode'}</span>}
      <Icon size={20} aria-hidden="true" />
    </button>
  );
}
