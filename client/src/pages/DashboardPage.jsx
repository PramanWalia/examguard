import { CalendarDays, ChevronRight, FilePlus2, Library, Plus } from 'lucide-react';
import { LiveExam } from '../components/LiveExam';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';

import apiClient, { unwrap, unwrapMeta } from '../api/client';
import { StudentExamsPanel } from '../components/StudentExamsPanel';
import { EmptyState, ErrorState } from '../components/States';
import { Avatar, Badge, PageHeader, StatCard } from '../components/ui';
import { useAuthStore } from '../store/authStore';
import { getApiError } from '../utils/errors';
import { formatDate, formatTime, formatDuration, phaseMeta } from '../utils/format';

const TeacherDashboard = () => {
  const query = useQuery({
    queryKey: ['teacher-exams', 'dashboard'],
    queryFn: async () => {
      const response = await apiClient.get('/exams', { params: { limit: 100 } });
      return { rows: unwrap(response) || [], meta: unwrapMeta(response) || {} };
    },
  });

  const rows = query.data?.rows || [];
  const summary = query.data?.meta?.summary || {};
  const live = rows.filter((exam) => exam.phase === 'live');
  const upcoming = rows.filter((exam) => exam.phase === 'upcoming');
  const recent = rows.slice(0, 5);

  return (
    <section>
      <PageHeader
        actions={
          <>
            <Link className="btn-secondary" to="/questions">
              Question bank
            </Link>
            <Link className="btn-primary" to="/exams/new">
              <Plus /> New exam
            </Link>
          </>
        }
        description={new Intl.DateTimeFormat(undefined, { dateStyle: 'full' }).format(new Date())}
        title="Overview"
      />

      {query.isError && <ErrorState message={getApiError(query.error).message} onRetry={query.refetch} />}

      <div className="summary-grid">
        <StatCard label="Live now" value={query.isPending ? '—' : summary.live ?? live.length} />
        <StatCard label="Upcoming" value={query.isPending ? '—' : summary.upcoming ?? upcoming.length} />
        <StatCard label="Published" value={query.isPending ? '—' : summary.published ?? 0} />
        <StatCard label="Drafts" value={query.isPending ? '—' : summary.draft ?? 0} />
      </div>

      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1.8fr)_minmax(17rem,1fr)]">
        <section>
          <div className="mb-3 flex items-center justify-between gap-3">
            <h2 className="text-lg font-semibold text-slate-950 dark:text-white">Recent exams</h2>
            <Link className="text-sm font-semibold text-brand-700 hover:underline dark:text-brand-300" to="/exams">
              View all
            </Link>
          </div>

          {query.isPending && <div className="skeleton h-64" />}
          {query.isSuccess && recent.length === 0 && (
            <EmptyState
              action={
                <Link className="btn-primary btn-sm" to="/exams/new">
                  Build your first exam
                </Link>
              }
              message="Start a draft, add questions, and choose an exam window."
              title="No exams yet"
            />
          )}

          {recent.length > 0 && (
            <div className="divide-y divide-slate-100 overflow-hidden rounded-xl border border-slate-200 bg-white dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-900">
              {recent.map((exam) => {
                const phase = phaseMeta(exam.phase);
                return (
                  <Link
                    className="flex flex-wrap items-center gap-3 px-5 py-5 transition-colors hover:bg-slate-50 dark:hover:bg-slate-800 sm:gap-4"
                    key={exam.id}
                    to={`/exams/${exam.id}`}
                  >
                    <div className="min-w-0 flex-[1_1_12rem]">
                      <p className="font-medium text-slate-950 dark:text-white">{exam.title}</p>
                      <p className="mt-1 text-[13px] leading-5 text-slate-500 dark:text-slate-400">
                        {formatDate(exam.startAt)} · {formatTime(exam.startAt)} · {formatDuration(exam.durationMinutes)} · {exam.itemCount ?? 0} questions
                      </p>
                    </div>
                    <Badge tone={phase.tone}>{phase.label}</Badge>
                    <ChevronRight className="hidden text-slate-400 sm:block" />
                  </Link>
                );
              })}
            </div>
          )}
        </section>

        <aside className="space-y-6">
          <section aria-label="Live exams" className="space-y-3">
            {query.isPending && <div className="skeleton h-48" />}
            {query.isSuccess && live.length === 0 && (
              <div className="panel">
                <h2 className="font-semibold">Live exams</h2>
                <p className="mt-2 muted">No exams in progress</p>
              </div>
            )}
            {live.map((exam) => (
              <LiveExam key={exam.id} exam={exam} onExpire={() => query.refetch()} />
            ))}
          </section>
          <section>
            <h2 className="mb-3 text-lg font-semibold">Quick actions</h2>
            <div className="card divide-y divide-slate-100 px-3 py-1 dark:divide-slate-800">
              {[
                [Library, 'Browse questions', '/questions'],
                [FilePlus2, 'Build a new exam', '/exams/new'],
                [CalendarDays, 'Manage schedule', '/exams'],
              ].map(([Icon, label, to]) => (
                <Link className="flex items-center gap-3 px-2 py-3 text-sm hover:text-brand-700 dark:hover:text-brand-300" key={to} to={to}>
                  <Icon className="text-slate-500 dark:text-slate-400" />
                  {label}
                  <ChevronRight className="ml-auto text-slate-400" />
                </Link>
              ))}
            </div>
          </section>
        </aside>
      </div>
    </section>
  );
};

const AdminDashboard = () => {
  const usersQuery = useQuery({
    queryKey: ['admin-users', 'dashboard'],
    queryFn: async () => {
      const response = await apiClient.get('/users', { params: { limit: 5 } });
      return { rows: unwrap(response) || [], meta: unwrapMeta(response) || {} };
    },
  });
  const examsQuery = useQuery({
    queryKey: ['admin-exams', 'dashboard'],
    queryFn: async () => {
      const response = await apiClient.get('/exams', { params: { limit: 1 } });
      return { rows: unwrap(response) || [], meta: unwrapMeta(response) || {} };
    },
  });

  const summary = usersQuery.data?.meta?.summary || {};
  const examSummary = examsQuery.data?.meta?.summary || {};

  return (
    <section>
      <PageHeader
        actions={
          <Link className="btn-primary" to="/users">
            Manage users
          </Link>
        }
        description="Accounts and exams across ExamGuard"
        title="Platform overview"
      />

      <div className="summary-grid">
        <StatCard hint={`${summary.roleCounts?.student ?? 0} students`} label="Total users" value={usersQuery.isPending ? '—' : summary.total ?? 0} />
        <StatCard hint="Can sign in today" label="Active accounts" value={usersQuery.isPending ? '—' : summary.active ?? 0} />
        <StatCard hint="Created by teachers" label="Exams" value={examsQuery.isPending ? '—' : examSummary.total ?? 0} />
        <StatCard hint="Currently running" label="Live exams" value={examsQuery.isPending ? '—' : examSummary.live ?? 0} />
      </div>

      <div className="mt-8 grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <div className="panel">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-semibold text-slate-950 dark:text-white">Newest accounts</h2>
            <Link className="text-sm font-semibold text-brand-700 hover:underline dark:text-brand-300" to="/users">
              View all
            </Link>
          </div>
          {usersQuery.isPending && <div className="skeleton h-48" />}
          {usersQuery.isError && <ErrorState compact message={getApiError(usersQuery.error).message} onRetry={usersQuery.refetch} />}
          {usersQuery.isSuccess && (
            <ul className="divide-y divide-slate-100 dark:divide-slate-800">
              {(usersQuery.data.rows || []).map((user) => (
                <li className="flex items-center gap-3 py-3" key={user.id}>
                  <Avatar name={user.name} size="sm" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">{user.name}</p>
                    <p className="truncate text-xs text-slate-500 dark:text-slate-400">{user.email}</p>
                  </div>
                  <Badge tone={user.role === 'admin' ? 'brand' : user.role === 'teacher' ? 'amber' : 'slate'}>{user.role}</Badge>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="panel">
          <h2 className="text-lg font-semibold text-slate-950 dark:text-white">Exam health</h2>
          <dl className="mt-4 space-y-4">
            {[
              ['Published', examSummary.published ?? 0],
              ['Upcoming', examSummary.upcoming ?? 0],
              ['Live', examSummary.live ?? 0],
              ['Ended', examSummary.ended ?? 0],
            ].map(([label, value]) => (
              <div className="flex items-center justify-between gap-3" key={label}>
                <dt className="text-sm text-slate-600 dark:text-slate-400">{label}</dt>
                <dd className="text-lg font-semibold text-slate-950 dark:text-white">{examsQuery.isPending ? '—' : value}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-5 rounded-xl bg-slate-50 p-3 text-xs leading-5 text-slate-600 dark:bg-slate-950 dark:text-slate-400">
            Admin accounts can inspect results but cannot change a student’s answers. Toggle an account under Users to revoke access immediately.
          </p>
        </div>
      </div>
    </section>
  );
};

export const DashboardPage = () => {
  const user = useAuthStore((state) => state.user);
  if (user?.role === 'student') return <StudentExamsPanel />;
  if (user?.role === 'admin') return <AdminDashboard />;
  return <TeacherDashboard />;
};

export default DashboardPage;
