import { useState } from 'react';
import { ArrowLeft, ArrowRight, ChartNoAxesColumn, CloudCheck, Timer } from 'lucide-react';

const slides = [
  {
    icon: CloudCheck,
    label: 'Autosave',
    title: 'Pick up where you left off.',
    description: 'ExamGuard saves your answers as you go. Reopen an active exam to continue from your last save.',
  },
  {
    icon: Timer,
    label: 'Exam timer',
    title: 'Keep track of your time.',
    description: 'Your exam clock stays in sync with the server. Even after a refresh, you’ll see how much time remains.',
  },
  {
    icon: ChartNoAxesColumn,
    label: 'Results',
    title: 'See where to improve.',
    description: 'Once results are released, review your score and see how you did on each question.',
  },
];

export const FeatureCarousel = () => {
  const [page, setPage] = useState(0);
  const { icon: Icon, label, title, description } = slides[page];
  const move = (delta) => setPage((current) => (current + delta + slides.length) % slides.length);

  return (
    <section aria-label="ExamGuard features" aria-roledescription="carousel" className="feature-panel">
      <div className="feature-art"><img alt="" src="/flight.svg" /></div>
      <div className="feature-body">
        <div aria-live="polite" aria-atomic="true">
          <div key={page} className="animate-fade-in">
            <div className="mb-4 flex items-center gap-2 text-sm font-medium text-brand-100">
              <Icon aria-hidden="true" /> {label}
            </div>
            <h2 className="text-balance text-2xl font-semibold leading-tight tracking-[-.035em] lg:text-[clamp(1.75rem,2.6vw,2.75rem)]">{title}</h2>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-brand-100 lg:text-base">{description}</p>
          </div>
        </div>
        <div className="mt-6 flex items-center justify-between gap-3 lg:mt-9">
          <div className="flex gap-1">
            {slides.map((slide, index) => (
              <button type="button" key={slide.label} className="grid min-h-11 min-w-7 place-items-center rounded-md focus-visible:outline-white"
                aria-label={slide.label} aria-current={index === page ? 'true' : undefined} onClick={() => setPage(index)}>
                <span className={`h-1 w-7 rounded-full ${index === page ? 'bg-white' : 'bg-white/30'}`} />
              </button>
            ))}
          </div>
          <div className="flex gap-2">
            <button type="button" onClick={() => move(-1)} className="feature-arrow" aria-label="Previous feature"><ArrowLeft /></button>
            <button type="button" onClick={() => move(1)} className="feature-arrow" aria-label="Next feature"><ArrowRight /></button>
          </div>
        </div>
      </div>
    </section>
  );
};
