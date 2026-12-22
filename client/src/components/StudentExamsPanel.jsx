import { CalendarDays, Timer, Plus, Radio, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';

import { loadAvailableExams } from '../api/availableExams';
import apiClient, { unwrap } from '../api/client';
import { useCountdown } from '../hooks/useCountdown';
import { matchesSearch } from '../utils/search';
import { cn } from '../utils/cn';
import { getApiError } from '../utils/errors';
import { formatDate, formatDateTime, formatDuration, formatSeconds, formatTime } from '../utils/format';
import { EmptyState, ErrorState, InlineError } from './States';
import { Badge, Modal, PageHeader } from './ui';

const tabs = [
  { value: 'all', label: 'All' },
  { value: 'live', label: 'Live' },
  { value: 'upcoming', label: 'Upcoming' },
  { value: 'past', label: 'Past' },
];

const availabilityBadge = (exam) => {
  if (exam.attemptStatus === 'submitted') return { tone: 'green', label: 'Submitted' };
  if (exam.canResume) return { tone: 'amber', label: 'In progress' };
  if (exam.availability === 'live') return { tone: 'green', label: 'Live now' };
  if (exam.availability === 'upcoming') return { tone: 'amber', label: 'Upcoming' };
  if (exam.availability === 'ended') return { tone: 'slate', label: 'Ended' };
  return { tone: 'slate', label: exam.availability || 'Unavailable' };
};

const WindowCountdown = ({ endAt, startAt, onChange }) => {
  const { remainingSeconds } = useCountdown(endAt || startAt, { onExpire: onChange });
  const urgent = endAt && remainingSeconds <= 300;
  return (
    <span className={`inline-flex items-center gap-2 text-[13px] ${urgent ? 'text-amber-200' : endAt ? 'text-brand-100' : 'text-slate-600 dark:text-slate-300'}`}>
      <Timer />
      {endAt ? 'Closes in' : 'Starts in'} <span className="font-semibold">{formatSeconds(remainingSeconds)}</span>
    </span>
  );
};

const ExamCard = ({ exam, onInvalidate }) => {
  const badge = availabilityBadge(exam);
  const live = exam.availability === 'live' && exam.attemptStatus !== 'submitted';
  const startButton = live ? 'btn bg-brand-100 text-brand-950 hover:bg-white' : 'btn-primary';
  const sameDay = formatDate(exam.startAt) === formatDate(exam.endAt);

  return (
    <article className={cn(
      'flex min-w-0 flex-col p-5 sm:p-6',
      live ? 'rounded-2xl bg-brand-900 text-white dark:bg-brand-950 dark:ring-1 dark:ring-brand-800' : 'card',
    )}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-[1_1_12rem]">
          <h3 className="text-balance text-xl font-semibold tracking-tight">{exam.title}</h3>
          {exam.description && (
            <p className={cn("mt-1 line-clamp-2 text-sm leading-6", live ? "text-brand-100" : "text-slate-600 dark:text-slate-400")}>{exam.description}</p>
          )}
        </div>
        {live ? (
          <span className="flex items-center gap-2 text-[13px] text-brand-100"><Radio />{badge.label}</span>
        ) : <Badge tone={badge.tone}>{badge.label}</Badge>}
      </div>

      <dl className={cn(
        'my-5 grid grid-cols-2 gap-3 border-y py-4 text-xs min-[380px]:grid-cols-4 sm:text-[13px]',
        live ? 'border-white/20 text-brand-100 [&_dd]:text-white' : 'border-slate-200 text-slate-500 dark:border-slate-800 dark:text-slate-400',
      )}>
        <div>
          <dt>Duration</dt>
          <dd className="mt-1 text-sm font-medium text-slate-900 dark:text-slate-100">{formatDuration(exam.durationMinutes)}</dd>
        </div>
        <div>
          <dt>Questions</dt>
          <dd className="mt-1 text-sm font-medium text-slate-900 dark:text-slate-100">{exam.itemCount ?? '—'}</dd>
        </div>
        <div>
          <dt>Total marks</dt>
          <dd className="mt-1 text-sm font-medium text-slate-900 dark:text-slate-100">{exam.totalMarks ?? '—'}</dd>
        </div>
        <div>
          <dt>Pass mark</dt>
          <dd className="mt-1 text-sm font-medium text-slate-900 dark:text-slate-100">
            {exam.policy?.passPercentage !== undefined ? `${exam.policy.passPercentage}%` : '—'}
          </dd>
        </div>
      </dl>

      <p className={cn('mt-auto flex items-center gap-2 text-[13px] leading-5', live ? 'text-brand-100' : 'text-slate-600 dark:text-slate-400')}>
        <CalendarDays /> {formatDateTime(exam.startAt)} – {sameDay ? formatTime(exam.endAt) : formatDateTime(exam.endAt)}
      </p>

      <div className="mt-5 flex flex-wrap items-center gap-2">
        {!exam.canResume && exam.availability === 'live' && exam.canStart && (
          <div className="flex flex-wrap items-center gap-2">
            <Link className={startButton} to={`/exams/${exam.id}/instructions`}>
              Start exam
            </Link>
            <WindowCountdown endAt={exam.endAt} onChange={onInvalidate} />
          </div>
        )}
        {exam.canResume && exam.availability === 'live' && (
          <div className="flex flex-wrap items-center gap-2">
            <Link className={startButton} to={`/attempts/${exam.attemptId}`}>
              Resume attempt
            </Link>
            <WindowCountdown endAt={exam.endAt} onChange={onInvalidate} />
          </div>
        )}
        {exam.canResume && exam.availability !== 'live' && (
          <Link className={startButton} to={`/attempts/${exam.attemptId}`}>
            Resume attempt
          </Link>
        )}
        {exam.availability === 'upcoming' && !exam.attemptStatus && (
          <div className="flex flex-wrap items-center gap-2">
            <WindowCountdown startAt={exam.startAt} onChange={onInvalidate} />
            <span className="text-xs text-slate-500 dark:text-slate-400">
              Opens {formatDateTime(exam.startAt)}
            </span>
          </div>
        )}
        {exam.resultAvailable && exam.attemptId && (
          <Link className="btn-secondary btn-sm" to={`/attempts/${exam.attemptId}/result`}>
            View result
          </Link>
        )}
        {exam.attemptStatus === 'submitted' && !exam.resultAvailable && (
          <span className="badge-slate">Result awaiting release</span>
        )}
        {exam.availability === 'ended' && !exam.attemptStatus && <span className="badge-slate">Not attempted</span>}
      </div>
    </article>
  );
};

const JoinCodeForm = ({ onJoined }) => {
  const queryClient = useQueryClient();
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    const joinCode = code.trim().toUpperCase();
    if (!/^[A-Z0-9-]{4,32}$/.test(joinCode)) {
      setError('Use 4–32 letters, numbers, or dashes.');
      return;
    }
    setBusy(true);
    try {
      const response = await apiClient.post('/exams/join', { joinCode });
      const exam = unwrap(response);
      await queryClient.invalidateQueries({ queryKey: ['student-exams'] });
      toast.success(`Added “${exam.title}”.`, { id: 'exam-joined' });
      onJoined?.(exam);
    } catch (requestError) {
      setError(getApiError(requestError).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className="space-y-3" onSubmit={submit}>
      <label className="label" htmlFor="join-code">
        Exam join code
      </label>
      <input
        autoComplete="off"
        data-focus-first
        className="input font-mono text-lg uppercase tracking-wide"
        id="join-code"
        maxLength={32}
        onChange={(event) => setCode(event.target.value.toUpperCase())}
        placeholder="PHY-LIVE"
        value={code}
      />
      {error && <InlineError>{error}</InlineError>}
      <p className="text-xs leading-5 text-slate-500 dark:text-slate-400">
        Your teacher shares this code for exams outside your assigned batch. Codes are not case-sensitive.
      </p>
      <button className="btn-primary w-full" aria-busy={busy} disabled={busy} type="submit">
        {busy ? 'Checking code…' : 'Join exam'}
      </button>
    </form>
  );
};

export const StudentExamsPanel = ({
  heading = true,
  initialTab = 'all',
  title = 'My exams',
  description = 'Exams assigned to you or joined with a code',
}) => {
  const [tab, setTab] = useState(initialTab);
  const [search, setSearch] = useState('');
  const [joinOpen, setJoinOpen] = useState(false);
  const query = useQuery({
    queryKey: ['student-exams', 'all'],
    queryFn: loadAvailableExams,
  });

  const rows = query.data || [];
  const counts = useMemo(
    () => ({
      all: rows.length,
      live: rows.filter((exam) => exam.availability === 'live' && exam.attemptStatus !== 'submitted').length,
      upcoming: rows.filter((exam) => exam.availability === 'upcoming').length,
      past: rows.filter((exam) => exam.availability === 'ended' || exam.attemptStatus === 'submitted').length,
    }),
    [rows],
  );

  const filtered = useMemo(() => {
    if (tab === 'all') {
      const priority = (exam) => exam.attemptStatus === 'submitted' ? 2
        : exam.availability === 'live' ? 0 : exam.availability === 'upcoming' ? 1 : 2;
      return [...rows].sort((a, b) => priority(a) - priority(b));
    }
    if (tab === 'past') return rows.filter((exam) => exam.availability === 'ended' || exam.attemptStatus === 'submitted');
    if (tab === 'live') return rows.filter((exam) => exam.availability === 'live' && exam.attemptStatus !== 'submitted');
    return rows.filter((exam) => exam.availability === tab);
  }, [rows, tab]);
  const visible = search.trim() ? filtered.filter((exam) => matchesSearch(exam.title, search)) : filtered;

  return (
    <section>
      {heading && (
        <PageHeader
          actions={
            <button className="btn-primary" onClick={() => setJoinOpen(true)} type="button">
              <Plus /> Join with code
            </button>
          }
          description={description}
          title={title}
        />
      )}

      <div className="summary-grid mb-5">
        <div className="stat-card">
          <p className="stat-label">Live now</p>
          <p className="stat-value">{counts.live}</p>
        </div>
        <div className="stat-card">
          <p className="stat-label">Upcoming</p>
          <p className="stat-value">{counts.upcoming}</p>
        </div>
        <div className="stat-card">
          <p className="stat-label">Submitted</p>
          <p className="stat-value">{rows.filter((exam) => exam.attemptStatus === 'submitted').length}</p>
        </div>
        <div className="stat-card">
          <p className="stat-label">Total exams</p>
          <p className="stat-value">{rows.length}</p>
        </div>
      </div>

      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div aria-label="Exam filters" className="exam-tabs" role="tablist">
          <span className="tab-slide" aria-hidden="true" style={{ transform: 'translateX(' + 100 * tabs.findIndex((item) => item.value === tab) + '%)' }} />
          {tabs.map((item) => (
            <button
              aria-selected={tab === item.value}
              className={`relative min-h-10 rounded-lg text-xs font-medium sm:text-sm transition-colors ${
                tab === item.value
                  ? 'text-brand-700 dark:text-brand-200'
                  : 'border-transparent text-slate-600 hover:text-slate-950 dark:text-slate-400 dark:hover:text-white'
              }`}
              key={item.value}
              onClick={() => setTab(item.value)}
              role="tab"
              type="button"
            >
              {item.label}
              <span className="ml-1 text-xs opacity-80 sm:ml-2">{counts[item.value]}</span>
            </button>
          ))}
        </div>
        <label className="relative block w-full sm:w-auto">
          <Search className="pointer-events-none absolute inset-y-0 left-3 my-auto text-slate-500 dark:text-slate-400" />
          <input type="search" className="input pl-10" placeholder="Search exams" aria-label="Search exams"
            value={search} onChange={(event) => setSearch(event.target.value)} />
        </label>
        {!heading && (
          <button className="btn-secondary btn-sm" onClick={() => setJoinOpen(true)} type="button">
            Join with code
          </button>
        )}
      </div>

      <p className="sr-only" role="status" aria-atomic="true">
        {query.isSuccess && search.trim() && (
          visible.length ? visible.length + (visible.length === 1 ? ' matching exam' : ' matching exams') : 'No matching exams'
        )}
      </p>
      {query.isPending && (
        <div className="grid gap-5 xl:grid-cols-2">
          {Array.from({ length: 4 }).map((_, index) => (
            <div className="skeleton h-56" key={index} />
          ))}
        </div>
      )}

      {query.isError && <ErrorState message={getApiError(query.error).message} onRetry={query.refetch} />}

      {query.isSuccess && visible.length === 0 && (
        <EmptyState
          message={
            search.trim() ? 'Try a shorter title or choose another tab.' : rows.length === 0
              ? 'No exams are assigned to your batch yet. Ask your teacher for a join code.'
              : 'Nothing in this tab right now. Try another filter.'
          }
          title={search.trim() ? 'No matching exams' : rows.length === 0 ? 'No exams yet' : 'Nothing here'}
        />
      )}

      {query.isSuccess && visible.length > 0 && (
        <div className="grid gap-5 xl:grid-cols-2">
          {visible.map((exam) => (
            <ExamCard
              exam={exam}
              key={exam.id}
              onInvalidate={() => queryClient.invalidateQueries({ queryKey: ['student-exams'] })}
            />
          ))}
        </div>
      )}

      <Modal
        onClose={() => setJoinOpen(false)}
        open={joinOpen}
        size="sm"
        title="Join an exam"
        description="Enter the code your teacher shared."
      >
        <JoinCodeForm
          onJoined={() => {
            setJoinOpen(false);
          }}
        />
      </Modal>
    </section>
  );
};

export default StudentExamsPanel;
