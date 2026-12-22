import { LayoutGrid, Users, Library, ClipboardList, ChartColumn, Menu, X, LogOut, Compass } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';

import { useAuthStore } from '../store/authStore';
import { cn } from '../utils/cn';
import { Brand } from './Brand';
import { ConnectivityBanner } from './ConnectivityBanner';
import { ThemeToggle } from './ThemeToggle';
import { QuickSearch } from './QuickSearch';
import { Avatar } from './ui';

const linksByRole = {
  admin: [
    { to: '/dashboard', label: 'Overview', icon: LayoutGrid },
    { to: '/users', label: 'Users', icon: Users },
    { to: '/questions', label: 'Question bank', icon: Library },
    { to: '/exams', label: 'Exams', icon: ClipboardList },
  ],
  teacher: [
    { to: '/dashboard', label: 'Overview', icon: LayoutGrid },
    { to: '/questions', label: 'Question bank', icon: Library },
    { to: '/exams', label: 'Exams', icon: ClipboardList },
  ],
  student: [
    { to: '/dashboard', label: 'My exams', icon: LayoutGrid },
    { to: '/exams/available', label: 'Explore exams', icon: Compass },
    { to: '/results', label: 'Results', icon: ChartColumn },
  ],
};

const NavigationLinks = ({ links, onNavigate, role, horizontal = false }) => (
  <nav aria-label="Main navigation" className={horizontal ? "flex items-center gap-1" : "space-y-1"}>
    <p className={horizontal ? "text-xs font-medium text-slate-500 dark:text-slate-400 max-[1399px]:sr-only pr-3" : "pb-1 px-3 text-xs font-medium text-slate-500 dark:text-slate-400"}>
      <span className="capitalize">{role}</span> workspace
    </p>
    {links.map(({ to, label, icon: Icon }) => (
      <NavLink
        className={({ isActive }) =>
          cn(
            'flex min-h-11 items-center gap-2 rounded-xl px-3 text-sm font-medium lg:min-h-10 transition-colors',
            isActive
              ? 'bg-brand-50 text-brand-700 dark:bg-brand-950 dark:text-brand-200'
              : 'text-slate-600 hover:bg-slate-100 hover:text-slate-950 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white',
          )
        }
        key={to}
        onClick={onNavigate}
        to={to}
      >
        <Icon aria-hidden="true" />
        {label}
      </NavLink>
    ))}
  </nav>
);

export const AppLayout = () => {
  const user = useAuthStore((state) => state.user);
  return <Workspace key={user?.id + ':' + user?.role} user={user} />;
};

const Workspace = ({ user }) => {
  const logout = useAuthStore((state) => state.logout);
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [recent, setRecent] = useState([]);
  const remember = useCallback((entry) => {
    setRecent((items) => [entry, ...items.filter((item) => item.to !== entry.to)].slice(0, 5));
  }, []);
  const forget = (to) => setRecent((items) => items.filter((item) => item.to !== to));
  const links = linksByRole[user?.role] || [];

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!mobileOpen) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setMobileOpen(false);
    };
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = originalOverflow;
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [mobileOpen]);

  const handleLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <a
        className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[60] focus:rounded-lg focus:bg-brand-600 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
        href="#main-content"
      >
        Skip to content
      </a>
      <ConnectivityBanner />

      <header className="border-b border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <div className="mx-auto flex min-h-16 max-w-[96rem] items-center justify-between gap-2 px-4 sm:px-8 lg:min-h-[76px] lg:px-10">
          <Brand />
          <div className="hidden lg:block">
            <NavigationLinks horizontal role={user?.role} links={links} />
          </div>
          <div className="flex items-center gap-1 sm:gap-2">
            <QuickSearch links={links} canCreate={user?.role !== 'student'} recent={recent} />
            <ThemeToggle compact />
            <div className="ml-2 hidden items-center gap-3 border-l border-slate-200 pl-4 dark:border-slate-700 lg:flex">
              <Avatar name={user?.name} />
              <div className="hidden min-w-0 2xl:block">
                <p className="max-w-36 truncate text-sm font-semibold">{user?.name}</p>
                <p className="text-xs capitalize text-slate-500 dark:text-slate-400">{user?.role}</p>
              </div>
              <button className="btn-ghost px-2" onClick={handleLogout} type="button">
                <LogOut /><span className="max-xl:sr-only">Sign out</span>
              </button>
            </div>
            <button aria-expanded={mobileOpen} aria-label="Open navigation" className="btn-ghost w-10 px-0 lg:hidden"
              onClick={() => setMobileOpen(true)} type="button"><Menu /></button>
          </div>
        </div>
      </header>

      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <button
            aria-label="Close navigation"
            className="absolute inset-0 bg-slate-950/50 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
            type="button"
          />
          <aside className="drawer absolute inset-y-0 left-0 flex w-[min(19rem,88vw)] flex-col overflow-y-auto rounded-r-2xl border-r border-slate-200 bg-white p-4 shadow-2xl dark:border-slate-800 dark:bg-slate-900">
            <div className="mb-6 flex items-center justify-between">
              <Brand />
              <button
                aria-label="Close navigation"
                className="rounded-lg p-2 text-xl leading-none text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                onClick={() => setMobileOpen(false)}
                type="button"
              >
                <X />
              </button>
            </div>
            <NavigationLinks role={user?.role} links={links} onNavigate={() => setMobileOpen(false)} />
            <div className="mt-auto border-t border-slate-200 pt-4 dark:border-slate-800">
              <div className="mb-3 flex items-center gap-3 px-2">
                <Avatar name={user?.name} size="sm" />
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">{user?.name}</p>
                  <p className="truncate text-xs capitalize text-slate-500 dark:text-slate-400">{user?.role}</p>
                </div>
              </div>
              <ThemeToggle />
              <button className="btn-ghost w-full justify-start px-3" onClick={handleLogout} type="button">
                <LogOut /> Sign out
              </button>
            </div>
          </aside>
        </div>
      )}

      <main className="min-w-0" id="main-content">
        <div className="page">
          {/* Keep form and confirmation state scoped to one screen and exam ID. */}
          <Outlet key={location.pathname} context={{ remember, forget }} />
        </div>
      </main>
    </div>
  );
};

export default AppLayout;
