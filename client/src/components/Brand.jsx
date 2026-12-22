import { Link } from 'react-router-dom';

export const Brand = () => (
  <Link className="inline-flex shrink-0 items-center gap-2 rounded-lg text-[22px] font-bold tracking-[-.045em] text-slate-950 dark:text-white" to="/dashboard">
    <img alt="" width="36" height="36" src="/mark.svg" />
    ExamGuard
  </Link>
);
