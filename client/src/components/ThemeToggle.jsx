import { Moon, Sun } from 'lucide-react';
import { flushSync } from 'react-dom';
import { useTheme } from '../hooks/useTheme';

export const ThemeToggle = ({ compact = false }) => {
  const { isDark, toggle } = useTheme();
  const Icon = isDark ? Sun : Moon;
  const label = isDark ? 'Light mode' : 'Dark mode';

  const switchMode = (event) => {
    if (!document.startViewTransition || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      toggle();
      return;
    }
    const rect = event.currentTarget.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;
    const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
    const change = document.startViewTransition(() => flushSync(toggle));
    change.ready.then(() => {
      document.documentElement.animate(
        { clipPath: [0, radius].map((r) => `circle(${r}px at ${x}px ${y}px)`) },
        { duration: 480, easing: 'cubic-bezier(.22,1,.36,1)', pseudoElement: '::view-transition-new(root)' },
      );
    }).catch(() => { /* Rapid switches can skip the visual transition. */ });
  };

  return (
    <button
      aria-label={compact ? `Switch to ${label.toLowerCase()}` : undefined}
      title={compact ? label : undefined}
      className={compact ? 'btn-secondary h-10 w-10 rounded-full px-0' : 'btn-ghost w-full justify-start px-3'}
      onClick={switchMode}
      type="button"
    >
      <Icon key={label} className="icon-change" aria-hidden="true" />
      {!compact && label}
    </button>
  );
};

export default ThemeToggle;
