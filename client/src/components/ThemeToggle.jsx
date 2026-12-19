import { Moon, Sun } from 'lucide-react';
import { useTheme } from '../hooks/useTheme';

export const ThemeToggle = ({ compact = false }) => {
  const { isDark, toggle } = useTheme();
  const Icon = isDark ? Sun : Moon;
  const label = isDark ? 'Light mode' : 'Dark mode';
  return (
    <button
      aria-label={compact ? `Switch to ${label.toLowerCase()}` : undefined}
      title={compact ? label : undefined}
      className={compact ? 'btn-ghost w-10 px-0' : 'btn-ghost w-full justify-start px-3'}
      onClick={toggle}
      type="button"
    >
      <Icon aria-hidden="true" />
      {!compact && label}
    </button>
  );
};

export default ThemeToggle;
