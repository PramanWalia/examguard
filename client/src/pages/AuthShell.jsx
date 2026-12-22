import { ShieldCheck, ChevronDown } from 'lucide-react';
import { Brand } from '../components/Brand';
import { ThemeToggle } from '../components/ThemeToggle';
import { FeatureCarousel } from '../components/FeatureCarousel';

export const AuthShell = ({ title, description, children, footer }) => (
  <main className="auth-screen min-h-[100dvh] bg-white text-slate-950 dark:bg-slate-950 dark:text-slate-100 lg:grid lg:grid-cols-2">
    <a href="#account" className="sr-only focus:not-sr-only focus:absolute focus:z-10 focus:bg-white focus:p-3 focus:text-brand-900">Skip to account form</a>
    <section id="account" className="flex min-h-[100dvh] flex-col px-6 py-6 sm:px-10 lg:px-[4vw] lg:py-10">
      <div className="flex items-center justify-between">
        <Brand />
        <ThemeToggle compact />
      </div>
      <div className="mx-auto my-auto w-full max-w-[25rem] py-12">
        <h1 className="text-balance text-[40px] font-semibold leading-tight tracking-[-.045em] sm:text-[44px]">{title}</h1>
        {description && <p className="mt-2 text-[15px] leading-6 text-slate-600 dark:text-slate-400">{description}</p>}
        <div className="mt-8">{children}</div>
        {footer && <div className="mt-6 text-center text-sm text-slate-600 dark:text-slate-400">{footer}</div>}
      </div>
      <p className="hidden items-center justify-center gap-2 text-[13px] text-slate-500 dark:text-slate-400 lg:flex"><ShieldCheck /> ExamGuard · Online assessments</p>
      <details className="group mx-auto w-full max-w-[25rem] rounded-2xl bg-brand-50 dark:bg-slate-900 lg:hidden">
        <summary className="auth-guide flex cursor-pointer list-none items-center justify-between px-5 py-4 text-sm font-semibold">
          How ExamGuard works
          <ChevronDown className="transition-transform group-open:rotate-180" />
        </summary>
        <FeatureCarousel />
      </details>
    </section>
    <div className="hidden p-5 pl-0 lg:flex">
      <FeatureCarousel />
    </div>
  </main>
);

export default AuthShell;
