import { ArrowUpRight, History, Search } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useOutletContext } from 'react-router-dom';
import { Input, Modal } from './ui';
import { matchesSearch } from '../utils/search';

// Store only pages that successfully loaded in the current signed-in layout.
export const useRecentPage = (label) => {
  const remember = useOutletContext()?.remember;
  const { pathname } = useLocation();
  useEffect(() => {
    if (label) remember?.({ label, to: pathname });
  }, [label, pathname, remember]);
};

export const QuickSearch = ({ links, recent, canCreate }) => {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const close = () => {
    setQuery('');
    setOpen(false);
  };

  useEffect(() => {
    const shortcut = (event) => {
      if (!(event.ctrlKey || event.metaKey) || event.key.toLowerCase() !== 'k') return;
      if (document.querySelector('[role="dialog"]')) return;
      event.preventDefault();
      setOpen(true);
    };
    window.addEventListener('keydown', shortcut);
    return () => window.removeEventListener('keydown', shortcut);
  }, []);
  useEffect(close, [pathname]);

  const pages = canCreate && pathname !== '/exams/new' ? [...links, { label: 'New exam', to: '/exams/new' }] : links;
  const results = [...recent, ...pages].filter((item) => matchesSearch(item.label, query));

  return (
    <>
      <button type="button" className="btn-ghost w-10 px-0 xl:w-auto xl:px-3" aria-label="Search pages" aria-keyshortcuts="Control+k Meta+k" onClick={() => setOpen(true)}>
        <Search /><span className="hidden xl:inline">Search</span>
        <kbd className="kbd hidden xl:inline">Ctrl K</kbd>
      </button>
      <Modal open={open} onClose={close} title="Search pages" size="sm">
        <form onSubmit={(event) => {
          event.preventDefault();
          if (results.length) {
            navigate(results[0].to);
            close();
          }
        }}>
          <Input type="search" data-focus-first aria-label="Find a page" placeholder="Search pages and recent exams" value={query} onChange={(event) => setQuery(event.target.value)} />
        </form>
        <div className="mt-4 space-y-1">
          {!results.length && <p role="status" className="muted py-4">No matching pages. Try a shorter search.</p>}
          {results.map(({ to, label, icon: Icon = History }, index) => (
            <Link key={to} to={to} onClick={close} className={`flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm hover:bg-brand-50 dark:hover:bg-slate-800 ${!index ? 'bg-slate-50 dark:bg-slate-800' : ''}`}>
              {to === '/exams/new' ? <ArrowUpRight /> : <Icon />}
              <span className="flex-1">{label}</span>
              {recent.some((item) => item.to === to) && <span className="muted">Recent</span>}
            </Link>
          ))}
        </div>
      </Modal>
    </>
  );
};
