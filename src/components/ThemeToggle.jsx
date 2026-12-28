import { Moon, Sun } from 'lucide-react';

export default function ThemeToggle({ theme, onToggle }) {
  const light = theme === 'light';
  const label = light ? 'Switch to dark mode' : 'Switch to light mode';
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={label}
      title={label}
      className="rounded-lg border border-ink/10 p-2 text-ink transition-colors hover:bg-ink/10"
    >
      {light ? <Moon size={20} aria-hidden="true" /> : <Sun size={20} aria-hidden="true" />}
    </button>
  );
}
