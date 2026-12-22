import { Link } from 'react-router-dom';
import { Radio } from 'lucide-react';
import { useCountdown } from '../hooks/useCountdown';
import { formatDateTime, formatSeconds } from '../utils/format';

export const LiveExam = ({ exam, onExpire }) => {
  const { remainingSeconds } = useCountdown(exam.endAt, { onExpire });
  const windowSeconds = (Date.parse(exam.endAt) - Date.parse(exam.startAt)) / 1000;
  const remaining = windowSeconds > 0 ? Math.min(1, remainingSeconds / windowSeconds) : 0;

  return (
    <article className="rounded-2xl bg-brand-900 p-5 text-white dark:bg-brand-950 dark:ring-1 dark:ring-brand-800">
      <div className="flex items-center gap-2 text-sm text-brand-200">
        <Radio /> Live now
      </div>
      <h3 className="mt-3 text-lg font-medium">{exam.title}</h3>
      <div className="my-5 flex items-center gap-4">
        <svg aria-hidden="true" className="h-16 w-16 shrink-0" viewBox="0 0 64 64" fill="none">
          <circle cx="32" cy="32" r="28" stroke="#5179f8" strokeWidth="5" />
          <circle cx="32" cy="32" r="28" stroke="#ffffff" strokeWidth="5" strokeLinecap="round"
            transform="rotate(-90 32 32)" pathLength="100" strokeDasharray={`${remaining * 100} 100`} />
          {Array.from({ length: 12 }, (_, i) => (
            <path d="M32 10v4" stroke="#bfd6ff" transform={`rotate(${i * 30} 32 32)`} key={i} />
          ))}
        </svg>
        <div>
          <p className="text-xs text-brand-100">Time until close</p>
          <p className="mt-1 text-[28px] font-medium leading-8">{formatSeconds(remainingSeconds)}</p>
        </div>
      </div>
      <p className="text-[13px] text-brand-100">Ends {formatDateTime(exam.endAt)}</p>
      <div className="mt-4 flex flex-wrap gap-2">
        <Link className="btn flex-1 bg-brand-100 text-brand-950 hover:bg-white" to={`/exams/${exam.id}/monitor`}>Monitor</Link>
        <Link className="btn border border-white/30 hover:bg-white/10" to={`/exams/${exam.id}`}>Details</Link>
      </div>
    </article>
  );
};
