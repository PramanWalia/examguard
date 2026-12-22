import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';

import { loadAvailableExams } from '../api/availableExams';
import { EmptyState, ErrorState } from '../components/States';
import { Badge, PageHeader } from '../components/ui';
import { getApiError } from '../utils/errors';
import { formatDateTime, formatPercent } from '../utils/format';

const tabs = [
  { value: 'available', label: 'Available' },
  { value: 'pending', label: 'Pending release' },
];

export const StudentResultsPage = () => {
  const [tab, setTab] = useState('available');
  const query = useQuery({
    queryKey: ['student-exams', 'all'],
    queryFn: loadAvailableExams,
  });

  const submitted = useMemo(
    () => (query.data || []).filter((exam) => exam.attemptStatus === 'submitted' && exam.attemptId),
    [query.data],
  );
  const available = submitted.filter((exam) => exam.resultAvailable);
  const pending = submitted.filter((exam) => !exam.resultAvailable);
  const rows = tab === 'available' ? available : pending;

  return (
    <section>
      <PageHeader
        description="Review your scores and see which results are awaiting release."
        title="Results"
      />

      <div aria-label="Result filters" className="exam-tabs mb-5 grid-cols-2" role="tablist">
        <span aria-hidden="true" className="tab-slide" style={{ width: 'calc((100% - 8px) / 2)', transform: tab === 'pending' ? 'translateX(100%)' : undefined }} />
        {tabs.map((item) => (
          <button
            aria-selected={tab === item.value}
            className={`relative min-h-10 rounded-lg px-1 text-xs sm:text-sm font-medium transition-colors ${
              tab === item.value
                ? 'text-brand-700 dark:text-brand-200'
                : 'text-slate-600 hover:text-slate-950 dark:text-slate-400 dark:hover:text-white'
            }`}
            key={item.value}
            onClick={() => setTab(item.value)}
            role="tab"
            type="button"
          >
            {item.label}
            <span className="ml-1.5 rounded-full bg-slate-200 px-1.5 py-0.5 text-xs dark:bg-slate-700">
              {item.value === 'available' ? available.length : pending.length}
            </span>
          </button>
        ))}
      </div>

      {query.isPending && <div className="skeleton h-48" />}
      {query.isError && <ErrorState message={getApiError(query.error).message} onRetry={query.refetch} />}

      {query.isSuccess && rows.length === 0 && (
        <EmptyState
          message={
            submitted.length === 0
              ? 'Once you submit an exam, its result will be tracked here.'
              : 'Nothing in this tab. Results may still be waiting for release.'
          }
          title={tab === 'available' ? 'No released results yet' : 'No pending results'}
        />
      )}

      {rows.length > 0 && (
        <div className="space-y-3">
          {rows.map((exam) => (
            <article className="card flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between" key={exam.id}>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-semibold text-slate-950 dark:text-white">{exam.title}</h2>
                  {exam.resultAvailable ? (
                    <Badge tone={exam.passed ? 'green' : 'red'}>{exam.passed ? 'Passed' : 'Failed'}</Badge>
                  ) : (
                    <Badge tone="amber">Awaiting release</Badge>
                  )}
                </div>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  {exam.resultAvailable
                    ? `${formatPercent(exam.percentage)}${exam.score !== null && exam.score !== undefined ? ` · ${exam.score}/${exam.totalMarks} marks` : ''}`
                    : `Submitted · window closed ${formatDateTime(exam.endAt)}`}
                </p>
              </div>
              {exam.resultAvailable ? (
                <Link className="btn-primary btn-sm shrink-0" to={`/attempts/${exam.attemptId}/result`}>
                  Open result
                </Link>
              ) : (
                <span className="text-xs text-slate-500 dark:text-slate-400">Your teacher has not released this result.</span>
              )}
            </article>
          ))}
        </div>
      )}
    </section>
  );
};

export default StudentResultsPage;
