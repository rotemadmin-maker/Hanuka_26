import React, { useState } from 'react';

const CANDLE_COLORS = [
  'from-rose-400 to-rose-600',
  'from-amber-400 to-amber-500',
  'from-emerald-400 to-emerald-600',
  'from-sky-400 to-sky-600',
  'from-[#1d4ed8] to-[#0f2d6b]', // שמש
  'from-violet-400 to-violet-600',
  'from-orange-400 to-orange-600',
  'from-pink-400 to-pink-600',
  'from-teal-400 to-teal-600',
];

const HeaderMenorah: React.FC = () => {
  const [lit, setLit] = useState<boolean[]>(() => Array(9).fill(true));

  const toggleCandle = (index: number) => {
    setLit((prev) => prev.map((v, i) => (i === index ? !v : v)));
  };

  return (
    <div
      className="inline-flex items-end gap-1.5 px-3 py-1.5 rounded-xl bg-white/80 border border-slate-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.04)] backdrop-blur-md"
      title="לחצו על הנרות להדלקה או כיבוי"
      aria-label="חנוכייה אינטראקטיבית"
    >
      {lit.map((isLit, index) => {
        const isShamash = index === 4;
        return (
          <button
            key={index}
            type="button"
            onClick={() => toggleCandle(index)}
            aria-label={isShamash ? 'שמש' : `נר ${index + 1}`}
            aria-pressed={isLit}
            className="group relative flex flex-col items-center pt-4 pb-0.5 px-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 rounded"
          >
            {/* Warm halo behind flame */}
            <span
              className={`pointer-events-none absolute top-0.5 w-4 h-4 rounded-full bg-amber-400/50 blur-[4px] transition-opacity duration-300 ${
                isLit ? 'opacity-100 animate-halo' : 'opacity-0'
              }`}
              style={{ animationDelay: `${index * 0.18}s` }}
              aria-hidden="true"
            />
            {/* Flame */}
            <svg
              viewBox="0 0 12 16"
              className={`absolute top-0.5 w-2.5 h-3.5 transition-opacity duration-200 ${
                isLit ? 'opacity-100 animate-flame' : 'opacity-0'
              }`}
              style={{ animationDelay: `${index * 0.14}s` }}
              aria-hidden="true"
            >
              <path
                d="M6 0.5C6 0.5 10.5 6 10.5 9.8C10.5 12.6 8.5 15 6 15C3.5 15 1.5 12.6 1.5 9.8C1.5 6 6 0.5 6 0.5Z"
                fill="#F59E0B"
              />
              <path
                d="M6 4.5C6 4.5 8.5 8 8.5 10.5C8.5 12.2 7.4 13.5 6 13.5C4.6 13.5 3.5 12.2 3.5 10.5C3.5 8 6 4.5 6 4.5Z"
                fill="#FEF08A"
              />
            </svg>

            {/* Candle body */}
            <span
              className={`block w-1.5 rounded-t-sm bg-gradient-to-b ${CANDLE_COLORS[index]} transition-transform duration-150 group-hover:scale-y-105 origin-bottom ${
                isShamash ? 'h-5' : 'h-3.5'
              }`}
            />
            {/* Brass holder */}
            <span className="block w-2.5 h-[2px] rounded-full bg-amber-600/80 mt-[1px]" />
          </button>
        );
      })}
    </div>
  );
};

export default HeaderMenorah;
