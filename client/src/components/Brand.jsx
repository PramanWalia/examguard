import { Link } from 'react-router-dom';

export const Brand = ({ inverse = false }) => (
  <Link className="inline-flex items-center gap-3 rounded text-xl font-semibold" to="/dashboard">
    <svg aria-hidden="true" className={inverse ? 'text-brand-100' : 'text-brand-600 dark:text-brand-300'}
      width="32" height="32" viewBox="0 0 32 32" stroke="currentColor" strokeWidth="2.4" fill="none">
      <circle cx="8" cy="8" r="6" />
      <circle cx="24" cy="8" r="6" />
      <circle cx="8" cy="24" r="6" />
      <path d="m18 24 4.5 5 8-10" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
    ExamGuard
  </Link>
);
