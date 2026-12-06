import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { fetchGuessesFromSheet, saveGuessToSheet } from './services/sheetsService';
import Logo from './components/Logo';
import HanukkahAtmosphere from './components/HanukkahAtmosphere';
import HeaderMenorah from './components/HeaderMenorah';
import { GuessRecord, GuessSubmission } from './types';
// @ts-ignore
import confetti from 'canvas-confetti';

type SortMode = 'asc' | 'desc' | 'recent';

const CoinMark = ({ gleam = false }: { gleam?: boolean }) => {
  const uid = React.useId();
  const rimGradId = `gold-rim-${uid}`;
  const faceGradId = `gold-face-${uid}`;

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      className={`h-5 w-5 shrink-0 ${gleam ? 'animate-coin-gleam' : ''}`}
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={rimGradId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FEF08A" />
          <stop offset="45%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="#92400E" />
        </linearGradient>
        <linearGradient id={faceGradId} x1="15%" y1="10%" x2="85%" y2="90%">
          <stop offset="0%" stopColor="#FEF9C3" />
          <stop offset="35%" stopColor="#FACC15" />
          <stop offset="75%" stopColor="#EAB308" />
          <stop offset="100%" stopColor="#CA8A04" />
        </linearGradient>
      </defs>
      {/* Outer beveled gold rim */}
      <circle cx="12" cy="12" r="10.5" fill={`url(#${rimGradId})`} stroke="#B45309" strokeWidth="0.75" />
      {/* Inner recessed coin face */}
      <circle cx="12" cy="12" r="8.2" fill={`url(#${faceGradId})`} stroke="#FEF08A" strokeWidth="0.6" strokeOpacity="0.85" />
      {/* Embossed milled ring */}
      <circle
        cx="12"
        cy="12"
        r="6.9"
        fill="none"
        stroke="#B45309"
        strokeWidth="0.55"
        strokeDasharray="1.2 1.2"
        opacity="0.5"
      />
      {/* Embossed Star of David (Hanukkah gold coin motif) */}
      <path
        d="M12 6.8L15.8 13.4H8.2L12 6.8Z"
        fill="none"
        stroke="#92400E"
        strokeWidth="1.15"
        strokeLinejoin="round"
        opacity="0.65"
      />
      <path
        d="M12 17.2L8.2 10.6H15.8L12 17.2Z"
        fill="none"
        stroke="#92400E"
        strokeWidth="1.15"
        strokeLinejoin="round"
        opacity="0.65"
      />
      {/* Specular diagonal gleam */}
      <path
        d="M6.5 7.5C8.5 5.2 11.8 4.4 14.5 5.2"
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="1.1"
        strokeLinecap="round"
        opacity="0.6"
      />
    </svg>
  );
};

const DreidelMark = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    className="h-4 w-4 text-[#0f2d6b] shrink-0 hover-dreidel-spin cursor-pointer"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.8}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M12 2v4M7 6h10l1 9-6 6-6-6 1-9z" />
    <path d="M7 10h10" opacity="0.5" />
  </svg>
);

const SearchIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    className="h-4 w-4 text-slate-400"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
    strokeWidth={2}
    aria-hidden="true"
  >
    <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-4.35-4.35M17 11a6 6 0 11-12 0 6 6 0 0112 0z" />
  </svg>
);

const RefreshIcon = ({ spinning }: { spinning: boolean }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    className={`h-4 w-4 ${spinning ? 'animate-spin' : ''}`}
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
    strokeWidth={1.9}
    aria-hidden="true"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
    />
  </svg>
);

const CheckIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    className="h-4 w-4 shrink-0"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
    strokeWidth={2.2}
    aria-hidden="true"
  >
    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
  </svg>
);

const AlertIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    className="h-4 w-4 shrink-0"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
    strokeWidth={2.2}
    aria-hidden="true"
  >
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v4m0 4h.01M10.29 3.86l-7.4 12.82A2 2 0 004.62 19.5h14.76a2 2 0 001.73-2.82l-7.4-12.82a2 2 0 00-3.42 0z" />
  </svg>
);

const STORAGE_KEY = 'rotem_hanukkah_guesses';

const readLocalGuesses = (): GuessRecord[] => {
  try {
    if (typeof window === 'undefined') return [];
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const writeLocalGuesses = (records: GuessRecord[]) => {
  try {
    if (typeof window !== 'undefined') {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
    }
  } catch {
    // Ignore storage errors
  }
};

const mergeGuesses = (cloud: GuessRecord[], local: GuessRecord[]): GuessRecord[] => {
  const now = Date.now();
  const byName = new Map<string, GuessRecord>();

  for (const item of cloud) {
    byName.set(item.name.trim().replace(/\s+/g, ' ').toLowerCase(), item);
  }

  for (const item of local) {
    const key = item.name.trim().replace(/\s+/g, ' ').toLowerCase();
    // Keep very recent local submission briefly in case Google Sheets write is still propagating
    if (!byName.has(key) && now - item.timestamp < 15000) {
      byName.set(key, item);
    }
  }

  return Array.from(byName.values());
};

const App: React.FC = () => {
  const [allGuesses, setAllGuesses] = useState<GuessRecord[]>(() => readLocalGuesses());
  const [isInitialLoading, setIsInitialLoading] = useState(() => readLocalGuesses().length === 0);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortMode, setSortMode] = useState<SortMode>('asc');

  // Guess entry state
  const [formData, setFormData] = useState<GuessSubmission>({ name: '', guess: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [formSuccess, setFormSuccess] = useState<string | null>(null);

  const loadData = useCallback(async (manual = false) => {
    if (manual) {
      setIsRefreshing(true);
    }
    try {
      const cloudGuesses = await fetchGuessesFromSheet();
      setAllGuesses((prev) => {
        const merged = mergeGuesses(cloudGuesses, prev);
        writeLocalGuesses(merged);
        return merged;
      });
      setFetchError(null);
      setLastUpdated(new Date());
    } catch (err: any) {
      setFetchError(
        err?.message ||
          'החיבור לקובץ Google Sheets אינו פעיל כרגע. הניחושים נשמרים מקומית במחשב זה בלבד.'
      );
    } finally {
      setIsInitialLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadData();
    const intervalId = setInterval(() => {
      loadData(false);
    }, 5000);

    return () => clearInterval(intervalId);
  }, [loadData]);

  const fireHanukkahConfetti = () => {
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }
    confetti({
      particleCount: 70,
      spread: 75,
      origin: { y: 0.35 },
      colors: ['#0f2d6b', '#1d6fe6', '#f59e0b', '#fbbf24', '#ffffff'],
      ticks: 160,
    });
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormError(null);
    setFormSuccess(null);
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const normalizedName = formData.name.trim().replace(/\s+/g, ' ');
    const parsedGuess = parseInt(formData.guess, 10);

    if (!normalizedName || normalizedName.split(' ').length < 2) {
      setFormError('חובה לרשום שם מלא (שם פרטי ושם משפחה).');
      return;
    }

    if (Number.isNaN(parsedGuess) || parsedGuess < 0) {
      setFormError('נא להזין מספר מטבעות תקין.');
      return;
    }

    const isDuplicate = allGuesses.some(
      (record) => record.name.trim().replace(/\s+/g, ' ').toLowerCase() === normalizedName.toLowerCase()
    );

    if (isDuplicate) {
      setFormError('שם זה כבר קיים בלוח. ניתן לנחש פעם אחת בלבד.');
      return;
    }

    setIsSubmitting(true);
    setFormError(null);

    const newGuess: GuessRecord = {
      id: Date.now().toString(),
      name: normalizedName,
      guess: parsedGuess,
      timestamp: Date.now(),
    };

    setAllGuesses((prev) => {
      const next = [...prev, newGuess];
      writeLocalGuesses(next);
      return next;
    });
    setFormData({ name: '', guess: '' });
    fireHanukkahConfetti();

    try {
      await saveGuessToSheet(newGuess);
      setFormSuccess(`חג אורים שמח! הניחוש של ${normalizedName} (${parsedGuess.toLocaleString('he-IL')}) נשמר בלוח וב-Google Sheets.`);
    } catch {
      setFormSuccess(
        `הניחוש של ${normalizedName} (${parsedGuess.toLocaleString('he-IL')}) נוסף ללוח המקומי, אך לא נשמר ב-Google Sheets (אין הרשאת גישה לגיליון).`
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const stats = useMemo(() => {
    if (allGuesses.length === 0) {
      return { total: 0, max: null as GuessRecord | null, min: null as GuessRecord | null, avg: 0 };
    }

    let maxRecord = allGuesses[0];
    let minRecord = allGuesses[0];
    let sum = 0;

    for (const item of allGuesses) {
      sum += item.guess;
      if (item.guess > maxRecord.guess) maxRecord = item;
      if (item.guess < minRecord.guess) minRecord = item;
    }

    return {
      total: allGuesses.length,
      max: maxRecord,
      min: minRecord,
      avg: Math.round(sum / allGuesses.length),
    };
  }, [allGuesses]);

  const visibleGuesses = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const filtered = query
      ? allGuesses.filter((g) => g.name.toLowerCase().includes(query))
      : allGuesses;

    const copy = [...filtered];
    if (sortMode === 'asc') {
      copy.sort((a, b) => a.guess - b.guess);
    } else if (sortMode === 'desc') {
      copy.sort((a, b) => b.guess - a.guess);
    } else {
      copy.sort((a, b) => b.timestamp - a.timestamp);
    }
    return copy;
  }, [allGuesses, searchQuery, sortMode]);

  const formattedLastUpdated = lastUpdated
    ? lastUpdated.toLocaleTimeString('he-IL', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
    : null;

  return (
    <div className="min-h-[100dvh] w-full px-5 py-6 md:px-10 md:py-9 relative" dir="rtl">
      <HanukkahAtmosphere />

      <div className="relative z-10 mx-auto w-full max-w-6xl flex flex-col gap-5">
        {/* Top Masthead */}
        <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-1">
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-3">
              <Logo />
              <span className="h-5 w-px bg-slate-300" aria-hidden="true" />
              <h1
                className="text-xl md:text-2xl font-bold tracking-tight text-slate-900"
                style={{ textWrap: 'balance' }}
              >
                לוח הניחושים
              </h1>
            </div>

            <div className="flex items-center gap-2 text-xs md:text-sm text-slate-600 flex-wrap">
              <span className="inline-flex items-center gap-1.5">
                <DreidelMark />
                <span>חג אורים שמח</span>
              </span>
              <span aria-hidden="true">·</span>
              <span>עדכון אוטומטי בזמן אמת</span>
              {formattedLastUpdated && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono-num">עדכון אחרון {formattedLastUpdated}</span>
                </>
              )}
            </div>
          </div>

          <div className="flex items-center gap-3 self-start sm:self-auto">
            <HeaderMenorah />

            <button
              type="button"
              onClick={() => loadData(true)}
              disabled={isRefreshing}
              className="h-10 px-4 rounded-xl border border-slate-200/90 bg-white/85 backdrop-blur-md hover:bg-white active:scale-[0.98] text-slate-700 text-sm font-medium shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition duration-150 flex items-center gap-2 whitespace-nowrap shrink-0 disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0f2d6b]"
            >
              <RefreshIcon spinning={isRefreshing} />
              <span>רענון</span>
            </button>
          </div>
        </header>

        {/* Summary & Hall of Fame Strip */}
        <section
          aria-label="סיכום והיכל התהילה"
          className="bg-white/90 backdrop-blur-xl rounded-2xl border border-slate-200/90 shadow-[0_1px_2px_rgba(15,23,42,0.03)] overflow-hidden"
        >
          <div className="h-[2px] w-full bg-gradient-to-l from-[#0f2d6b] via-amber-400 to-[#1d6fe6]" />
          <div className="grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x lg:divide-x-reverse divide-slate-200/80">
            <div className="p-5 md:p-6 flex flex-col justify-between gap-2">
              <span className="text-xs font-medium text-slate-500">משתתפים</span>
              <span className="text-2xl md:text-3xl font-bold text-slate-900 font-mono-num tracking-tight">
                {stats.total.toLocaleString('he-IL')}
              </span>
            </div>

            <div className="p-5 md:p-6 flex flex-col justify-between gap-2">
              <span className="text-xs font-medium text-slate-500">ממוצע ניחושים</span>
              <span className="text-2xl md:text-3xl font-bold text-[#0f2d6b] font-mono-num tracking-tight">
                {stats.total > 0 ? stats.avg.toLocaleString('he-IL') : '—'}
              </span>
            </div>

            <div className="p-5 md:p-6 flex flex-col justify-between gap-2">
              <span className="text-xs font-medium text-emerald-700">האופטימי · גבוה ביותר</span>
              {stats.max ? (
                <div className="flex items-baseline justify-between gap-3">
                  <span className="text-base md:text-lg font-bold text-slate-900 truncate">
                    {stats.max.name}
                  </span>
                  <span className="text-xl md:text-2xl font-bold text-emerald-700 font-mono-num shrink-0">
                    {stats.max.guess.toLocaleString('he-IL')}
                  </span>
                </div>
              ) : (
                <span className="text-xl font-bold text-slate-300">—</span>
              )}
            </div>

            <div className="p-5 md:p-6 flex flex-col justify-between gap-2">
              <span className="text-xs font-medium text-amber-700">הזהיר · נמוך ביותר</span>
              {stats.min ? (
                <div className="flex items-baseline justify-between gap-3">
                  <span className="text-base md:text-lg font-bold text-slate-900 truncate">
                    {stats.min.name}
                  </span>
                  <span className="text-xl md:text-2xl font-bold text-amber-700 font-mono-num shrink-0">
                    {stats.min.guess.toLocaleString('he-IL')}
                  </span>
                </div>
              ) : (
                <span className="text-xl font-bold text-slate-300">—</span>
              )}
            </div>
          </div>
        </section>

        {/* Add Guess Entry Bar */}
        <section
          aria-label="הזנת ניחוש חדש"
          className="bg-white/90 backdrop-blur-xl rounded-2xl border border-slate-200/90 shadow-[0_1px_2px_rgba(15,23,42,0.03)] p-5 md:p-6"
        >
          <form
            onSubmit={handleSubmit}
            className="grid grid-cols-1 md:grid-cols-[1fr_220px_auto] items-end gap-4"
          >
            <div className="flex flex-col gap-1.5">
              <label htmlFor="guesser-name" className="text-xs font-semibold text-slate-600">
                שם מלא (פרטי ומשפחה)
              </label>
              <input
                id="guesser-name"
                name="name"
                type="text"
                value={formData.name}
                onChange={handleInputChange}
                placeholder="ישראל ישראלי"
                required
                className="h-11 px-4 rounded-xl border border-slate-200 bg-white/80 focus:bg-white text-sm md:text-base text-slate-900 placeholder:text-slate-400 focus:border-[#0f2d6b] focus:ring-2 focus:ring-[#0f2d6b]/15 outline-none transition duration-150"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="guesser-amount" className="text-xs font-semibold text-slate-600">
                ניחוש (מספר מטבעות)
              </label>
              <div className="relative">
                <input
                  id="guesser-amount"
                  name="guess"
                  type="number"
                  min={0}
                  step={1}
                  value={formData.guess}
                  onChange={handleInputChange}
                  placeholder="0"
                  required
                  className="w-full h-11 pr-4 pl-10 rounded-xl border border-slate-200 bg-white/80 focus:bg-white text-sm md:text-base font-mono-num text-slate-900 placeholder:text-slate-400 focus:border-[#0f2d6b] focus:ring-2 focus:ring-[#0f2d6b]/15 outline-none transition duration-150"
                />
                <div className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2">
                  <CoinMark gleam />
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="h-11 px-6 rounded-xl bg-[#0f2d6b] hover:bg-[#173f8f] active:scale-[0.98] text-white text-sm font-semibold shadow-[0_2px_6px_rgba(15,45,107,0.25)] transition duration-150 whitespace-nowrap shrink-0 disabled:opacity-60 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0f2d6b] focus-visible:ring-offset-2"
            >
              {isSubmitting ? 'שומר...' : 'הוסף ניחוש'}
            </button>
          </form>

          {formError && (
            <div
              role="alert"
              className="mt-3 flex items-center gap-2 text-sm font-medium text-red-700"
            >
              <AlertIcon />
              <span>{formError}</span>
            </div>
          )}

          {formSuccess && (
            <div
              role="status"
              className="mt-3 flex items-center gap-2 text-sm font-medium text-emerald-700"
            >
              <CheckIcon />
              <span>{formSuccess}</span>
            </div>
          )}
        </section>

        {/* Main Guesses Board Surface */}
        <main className="bg-white/90 backdrop-blur-xl rounded-2xl border border-slate-200/90 shadow-[0_1px_3px_rgba(15,23,42,0.04),0_16px_40px_-20px_rgba(15,45,107,0.12)] overflow-hidden">
          {/* Board Toolbar */}
          <div className="px-5 py-4 md:px-6 border-b border-slate-200/80 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
            <div className="flex items-center gap-4 flex-1">
              <div className="relative flex-1 max-w-sm">
                <label htmlFor="guess-search" className="sr-only">
                  חיפוש משתתף לפי שם
                </label>
                <div className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2">
                  <SearchIcon />
                </div>
                <input
                  id="guess-search"
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="חיפוש לפי שם..."
                  className="w-full h-10 pr-10 pl-4 rounded-xl border border-slate-200 bg-white/80 focus:bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0f2d6b] focus:ring-2 focus:ring-[#0f2d6b]/15 outline-none transition duration-150"
                />
              </div>

              {!isInitialLoading && allGuesses.length > 0 && (
                <span className="hidden lg:inline text-xs text-slate-500 font-mono-num whitespace-nowrap">
                  {visibleGuesses.length === allGuesses.length
                    ? `${allGuesses.length} ניחושים`
                    : `${visibleGuesses.length} מתוך ${allGuesses.length}`}
                </span>
              )}
            </div>

            {/* Segmented Sort Control */}
            <div
              role="group"
              aria-label="מיון ניחושים"
              className="flex items-center gap-1 p-1 bg-slate-100/90 rounded-xl border border-slate-200/60 self-start md:self-auto"
            >
              <button
                type="button"
                onClick={() => setSortMode('asc')}
                className={`px-3.5 py-1.5 text-xs md:text-sm font-medium rounded-lg transition duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0f2d6b] ${
                  sortMode === 'asc'
                    ? 'bg-white text-slate-900 shadow-[0_1px_2px_rgba(15,23,42,0.08)]'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                מהנמוך לגבוה
              </button>
              <button
                type="button"
                onClick={() => setSortMode('desc')}
                className={`px-3.5 py-1.5 text-xs md:text-sm font-medium rounded-lg transition duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0f2d6b] ${
                  sortMode === 'desc'
                    ? 'bg-white text-slate-900 shadow-[0_1px_2px_rgba(15,23,42,0.08)]'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                מהגבוה לנמוך
              </button>
              <button
                type="button"
                onClick={() => setSortMode('recent')}
                className={`px-3.5 py-1.5 text-xs md:text-sm font-medium rounded-lg transition duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0f2d6b] ${
                  sortMode === 'recent'
                    ? 'bg-white text-slate-900 shadow-[0_1px_2px_rgba(15,23,42,0.08)]'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                אחרונים שנוספו
              </button>
            </div>
          </div>

          {/* Board Content */}
          <div className="p-5 md:p-6 min-h-[380px]">
            {fetchError && (
              <div
                role="alert"
                className="mb-4 px-4 py-3 rounded-xl border border-amber-200 bg-amber-50/80 text-amber-900 text-xs md:text-sm flex items-center justify-between gap-3 flex-wrap"
              >
                <div className="flex items-center gap-2">
                  <AlertIcon />
                  <span>{fetchError} — הניחושים נשמרים מקומית במחשב זה עד לחיבור הגיליון.</span>
                </div>
                <button
                  type="button"
                  onClick={() => loadData(true)}
                  className="font-semibold text-[#0f2d6b] hover:underline whitespace-nowrap"
                >
                  בדוק חיבור שוב
                </button>
              </div>
            )}

            {isInitialLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8">
                {Array.from({ length: 9 }).map((_, idx) => (
                  <div
                    key={idx}
                    className="h-[60px] border-b border-slate-100 px-2 flex items-center justify-between animate-pulse"
                  >
                    <div className="flex items-center gap-3">
                      <div className="h-3 w-5 rounded bg-slate-200/70" />
                      <div className="h-8 w-8 rounded-lg bg-slate-200/70" />
                      <div className="h-4 w-28 rounded bg-slate-200/70" />
                    </div>
                    <div className="h-5 w-14 rounded bg-slate-200/70" />
                  </div>
                ))}
              </div>
            ) : visibleGuesses.length === 0 ? (
              <div className="py-20 text-center text-slate-500 flex flex-col items-center gap-2">
                <p className="text-lg font-semibold text-slate-700">
                  {searchQuery.trim()
                    ? 'לא נמצאו משתתפים התואמים לחיפוש.'
                    : 'עדיין אין ניחושים בלוח.'}
                </p>
                {searchQuery.trim() && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="text-sm font-medium text-[#0f2d6b] hover:underline"
                  >
                    נקה חיפוש
                  </button>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8">
                {visibleGuesses.map((record, index) => (
                  <div
                    key={record.id}
                    className="group flex items-center justify-between gap-3 px-2 py-3.5 border-b border-slate-100 hover:bg-amber-50/40 transition-colors duration-150"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-6 text-xs font-medium text-slate-400 font-mono-num shrink-0">
                        {String(index + 1).padStart(2, '0')}
                      </span>
                      <div className="w-8 h-8 rounded-lg bg-slate-100 group-hover:bg-amber-100/80 flex items-center justify-center text-[#0f2d6b] group-hover:text-amber-800 font-bold text-sm transition-colors shrink-0">
                        {record.name.charAt(0)}
                      </div>
                      <span className="font-medium text-slate-900 text-[15px] truncate">
                        {record.name}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-slate-900 font-bold text-lg font-mono-num">
                        {record.guess.toLocaleString('he-IL')}
                      </span>
                      <CoinMark />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

export default App;