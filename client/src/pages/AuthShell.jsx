import { ChartNoAxesColumn, CloudCheck, Timer, ChevronDown } from 'lucide-react';
import { Brand } from '../components/Brand';
import { ThemeToggle } from '../components/ThemeToggle';
import { GeometryPreview } from '../components/GeometryPreview';

export const AuthShell = ({ title, description, children, footer }) => (
  <main className="min-h-[100dvh] bg-[#fcfbf6] text-slate-950 dark:bg-slate-950 dark:text-slate-100 lg:grid lg:grid-cols-2">
    <a href="#account" className="sr-only focus:not-sr-only focus:absolute focus:z-10 focus:bg-white focus:p-3 focus:text-brand-900">Skip to account form</a>
    <div className="hidden bg-brand-900 px-10 py-8 text-[#fffbed] dark:bg-brand-950 lg:flex lg:flex-col lg:items-start lg:justify-between lg:gap-8 xl:px-12">
      <Brand inverse />
      <GeometryPreview />
      <ul className="flex w-full justify-between gap-4 border-t border-white/20 pt-5 text-[13px] text-brand-100">
        <li className="flex items-center gap-2"><Timer />Timed exams</li>
        <li className="flex items-center gap-2"><CloudCheck />Autosaved answers</li>
        <li className="flex items-center gap-2"><ChartNoAxesColumn />Score reports</li>
      </ul>
    </div>
    <section id="account" className="flex min-h-[100dvh] flex-col px-6 py-5 sm:px-10 lg:py-8">
      <div className="flex items-center justify-between lg:justify-end">
        <span className="lg:hidden"><Brand /></span>
        <ThemeToggle compact />
      </div>
      <div className="mx-auto my-auto w-full max-w-[25rem] pb-16 pt-10">
        <h1 className="text-balance font-display text-[44px] font-medium leading-[1.08] sm:text-5xl">{title}</h1>
        {description && <p className="mt-2 text-[15px] leading-6 text-slate-600 dark:text-slate-400">{description}</p>}
        <div className="mt-8">{children}</div>
        {footer && <div className="mt-6 text-center text-sm text-slate-600 dark:text-slate-400">{footer}</div>}
      </div>
      <details className="group rounded-xl bg-brand-900 text-[#fffbed] lg:hidden">
        <summary className="flex cursor-pointer list-none items-center justify-between px-5 py-4 text-sm font-medium">
          Try a sample question
          <ChevronDown className="transition-transform group-open:rotate-180" />
        </summary>
        <div className="px-4 pb-4 pt-5">
          <GeometryPreview />
        </div>
      </details>
    </section>
  </main>
);

export default AuthShell;
