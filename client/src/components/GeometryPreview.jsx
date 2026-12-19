import { useId, useState } from 'react';
import { Check } from 'lucide-react';

// A and the centre O see the same arc BC, at 50° and 100° respectively.
const Diagram = ({ hatchId }) => (
  <svg viewBox="0 0 500 360" className="mx-auto my-4 w-full max-h-[42dvh] min-h-56 font-display"
    role="img" aria-label="A, B and C lie on a circle with centre O. Angle BOC is 100 degrees. Find angle BAC.">
    <defs>
      <pattern id={hatchId} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(32)">
        <path d="M0 0V6" stroke="#a3d5b3" strokeWidth="1.5" />
      </pattern>
    </defs>
    <g fill="none" stroke="#abcab9" strokeWidth="1" opacity=".52">
      <path d="M20 180H480M250 4V356M64 272.56H436M222.4 18 123 324M201.2 18 392.5 324" strokeDasharray="4 6" />
      <circle cx="250" cy="180" r="160" strokeDasharray="1 5" />
      {Array.from({ length: 72 }, (_, i) => (
        <path key={i} d={i % 6 === 0 ? 'M250 12v16' : 'M250 20v5'} transform={`rotate(${i * 5} 250 180)`} />
      ))}
      <path d="M76 174v12m-6-6h12m342-6v12m-6-6h12" />
    </g>
    <g strokeLinejoin="round" fill="none">
      <circle cx="250" cy="180" r="144" stroke="#b4d5c2" strokeWidth="1.5" />
      <path d="M139.69 272.56A144 144 0 0 0 360.31 272.56Z" fill={`url(#${hatchId})`} opacity=".75" />
      <path d="M139.69 272.56L215.16 40.28L360.31 272.56Z" stroke="#fff9e9" strokeWidth="2" />
      <path d="M139.69 272.56 250 180 360.31 272.56" stroke="#abdcc2" strokeWidth="1.5" />
      <path d="M250 180l-28.34 23.78a37 37 0 0 0 56.68 0Z" fill="#a9dfbc" fillOpacity=".2" stroke="#abdcc2" />
      <path d="M215.16 40.28 202.8 78.32a40 40 0 0 0 33.56-4.12Z" stroke="#f7d587" fill="#f7d587" fillOpacity=".35" />
      <path d="M139.69 272.56A144 144 0 0 0 360.31 272.56" stroke="#f7d587" strokeWidth="3" />
    </g>
    <g fill="#fff9e9" fontSize="21">
      <circle cx="215.16" cy="40.28" r="4" /><text x="190" y="32">A</text>
      <circle cx="139.69" cy="272.56" r="4" /><text x="115" y="296">B</text>
      <circle cx="360.31" cy="272.56" r="4" /><text x="370" y="296">C</text>
      <circle cx="250" cy="180" r="3.5" /><text x="242" y="168">O</text>
      <text x="250" y="246" textAnchor="middle" fontSize="24">100°</text>
      <text x="222" y="105" textAnchor="middle" fill="#f7d587" fontSize="28">x</text>
    </g>
  </svg>
);

export const GeometryPreview = () => {
  const hatchId = useId();
  const [choice, setChoice] = useState(null);
  return (
    <section aria-label="Sample geometry question" className="mx-auto w-full max-w-[30rem] text-center">
      <p className="text-sm text-brand-200">Sample question <span className="mx-2">/</span> Geometry</p>
      <h2 className="mt-4 font-display text-[28px] sm:text-[clamp(2rem,3vw,2.75rem)] leading-tight">What is the value of x?</h2>
      <Diagram hatchId={hatchId} />
      <div className="grid grid-cols-2 gap-2 min-[380px]:grid-cols-4 sm:gap-3" role="group" aria-label="Try an answer">
        {[25, 40, 50, 80].map((value, index) => (
          <button key={value} type="button" aria-pressed={choice === value}
            className="flex h-12 items-center justify-center gap-1 rounded-lg sm:gap-2 border border-white/30 font-medium transition-colors hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white aria-pressed:bg-brand-100 aria-pressed:text-brand-950"
            onClick={() => setChoice(value)}>
            <span className="grid h-6 w-6 place-items-center rounded-full border border-current text-xs">
              {choice === 50 && value === 50 ? <Check /> : 'ABCD'[index]}
            </span>
            {value}°
          </button>
        ))}
      </div>
      <p className="mt-4 min-h-10 text-sm text-brand-100" aria-live="polite">
        {choice === null ? 'Choose an answer to check your work' : choice === 50
          ? 'Correct. The angle at A is half the central angle at O.'
          : 'Try again. The angle at O is twice the angle at A.'}
      </p>
    </section>
  );
};
