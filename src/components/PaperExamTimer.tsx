import { useEffect, useState } from 'react';
import { BookOpen, Clock, Pause, Play, RotateCcw, Timer } from 'lucide-react';

interface PaperExamTimerProps {
  title?: string;
  defaultMinutes?: number;
  className?: string;
}

const PRESET_MINUTES = [30, 60, 90, 120, 180] as const;

function inferDefaultMinutes(title?: string, explicit?: number): number {
  if (explicit && explicit >= 10 && explicit <= 240) return explicit;
  const lower = (title ?? '').toLowerCase();
  if (/\b(it|402|ai|417|information technology|artificial intelligence)\b/.test(lower)) {
    return 120;
  }
  if (/\b(40m|mini|half)\b/.test(lower)) {
    return 90;
  }
  return 180;
}

function formatClock(totalSeconds: number): string {
  const safe = Math.max(0, totalSeconds);
  const h = Math.floor(safe / 3600);
  const m = Math.floor((safe % 3600) / 60);
  const s = safe % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function PaperExamTimer({ title, defaultMinutes, className = '' }: PaperExamTimerProps) {
  const initialMins = inferDefaultMinutes(title, defaultMinutes);
  const [selectedMinutes, setSelectedMinutes] = useState(initialMins);
  const [secondsLeft, setSecondsLeft] = useState(initialMins * 60);
  const [running, setRunning] = useState(false);
  const [readingPhase, setReadingPhase] = useState(false);

  // Sync duration if user switches to a different uploaded paper (e.g. Science -> IT)
  useEffect(() => {
    const nextMins = inferDefaultMinutes(title, defaultMinutes);
    setSelectedMinutes(nextMins);
    setSecondsLeft(nextMins * 60);
    setRunning(false);
    setReadingPhase(false);
  }, [title, defaultMinutes]);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          if (readingPhase) {
            setReadingPhase(false);
            return selectedMinutes * 60;
          }
          setRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running, readingPhase, selectedMinutes]);

  const handleToggleRun = () => {
    if (!running && secondsLeft === 0) {
      setSecondsLeft(selectedMinutes * 60);
      setReadingPhase(false);
    }
    setRunning((r) => !r);
  };

  const handleStartReading = () => {
    setReadingPhase(true);
    setSecondsLeft(15 * 60);
    setRunning(true);
  };

  const handleReset = () => {
    setRunning(false);
    setReadingPhase(false);
    setSecondsLeft(selectedMinutes * 60);
  };

  const handleSelectPreset = (mins: number) => {
    setSelectedMinutes(mins);
    setReadingPhase(false);
    setRunning(false);
    setSecondsLeft(mins * 60);
  };

  const isDone = secondsLeft === 0 && !running;
  const isCritical = !readingPhase && secondsLeft > 0 && secondsLeft <= 300;
  const isWarning = !readingPhase && secondsLeft > 300 && secondsLeft <= 600;

  const badgeClass = isDone
    ? 'border-rose-500 bg-rose-50 dark:bg-rose-950/70 text-rose-700 dark:text-rose-200 animate-pulse'
    : isCritical
      ? 'border-rose-400 bg-rose-50/90 dark:bg-rose-950/50 text-rose-700 dark:text-rose-200 animate-pulse'
      : isWarning
        ? 'border-amber-400 bg-amber-50/90 dark:bg-amber-950/50 text-amber-800 dark:text-amber-200'
        : readingPhase
          ? 'border-indigo-300 bg-indigo-50/90 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-200'
          : running
            ? 'border-emerald-300 bg-emerald-50/90 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-200'
            : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100';

  return (
    <div
      className={`no-print sticky top-0 z-20 px-2.5 sm:px-4 py-1.5 bg-slate-50/95 dark:bg-slate-900/95 backdrop-blur border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-1.5 overflow-x-auto no-scrollbar ${className}`}
    >
      <div className="flex items-center gap-1.5 shrink-0">
        <div
          className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg border text-[11px] sm:text-xs font-mono-num font-bold whitespace-nowrap ${badgeClass}`}
        >
          <Timer className="w-3.5 h-3.5 shrink-0" />
          {readingPhase && (
            <span className="text-[9px] uppercase tracking-wider font-sans font-extrabold">
              Read
            </span>
          )}
          <span>{isDone ? 'TIME UP!' : formatClock(secondsLeft)}</span>
        </div>

        <button
          type="button"
          onClick={handleToggleRun}
          className={`min-h-[30px] px-2.5 py-1 rounded-lg text-[11px] sm:text-xs font-semibold inline-flex items-center gap-1 whitespace-nowrap transition-colors ${
            running
              ? 'bg-amber-500 hover:bg-amber-600 text-white'
              : 'bg-[#2563EB] hover:bg-[#1D4ED8] text-white'
          }`}
          title={running ? 'Pause exam timer' : 'Start exam timer'}
        >
          {running ? <Pause className="w-3 h-3 shrink-0" /> : <Play className="w-3 h-3 shrink-0" />}
          <span className="sm:hidden">{running ? 'Pause' : secondsLeft === 0 ? 'Retry' : 'Start'}</span>
          <span className="hidden sm:inline">{running ? 'Pause' : secondsLeft === 0 ? 'Restart' : 'Start Timer'}</span>
        </button>

        <button
          type="button"
          onClick={handleReset}
          className="min-h-[30px] min-w-[30px] rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 inline-flex items-center justify-center shrink-0"
          title="Reset timer"
          aria-label="Reset timer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="flex items-center gap-1.5 shrink-0">
        <button
          type="button"
          onClick={handleStartReading}
          className={`min-h-[30px] px-2 py-1 rounded-lg border text-[11px] sm:text-xs font-semibold inline-flex items-center gap-1 whitespace-nowrap transition-colors ${
            readingPhase
              ? 'border-indigo-400 bg-indigo-100 dark:bg-indigo-900/60 text-indigo-800 dark:text-indigo-200'
              : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700'
          }`}
          title="Start 15-minute CBSE reading time before main exam countdown"
        >
          <BookOpen className="w-3 h-3 shrink-0" />
          <span className="sm:hidden">15m</span>
          <span className="hidden sm:inline">15m Read</span>
        </button>

        {/* Compact duration selector on mobile/tablet */}
        <label className="md:hidden inline-flex items-center relative">
          <Clock className="w-3 h-3 text-slate-400 absolute left-2 pointer-events-none" />
          <select
            value={selectedMinutes}
            onChange={(e) => handleSelectPreset(Number(e.target.value))}
            aria-label="Exam duration"
            className="min-h-[30px] pl-6 pr-2 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-[11px] font-semibold text-slate-700 dark:text-slate-200"
          >
            {PRESET_MINUTES.map((mins) => (
              <option key={mins} value={mins}>
                {mins >= 60 ? `${mins / 60}h` : `${mins}m`}
              </option>
            ))}
          </select>
        </label>

        {/* Preset pills on desktop */}
        <div className="hidden md:flex items-center gap-1">
          {PRESET_MINUTES.map((mins) => (
            <button
              key={mins}
              type="button"
              onClick={() => handleSelectPreset(mins)}
              className={`min-h-[28px] px-2 rounded-md text-[11px] font-semibold transition-colors ${
                selectedMinutes === mins && !readingPhase
                  ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900'
                  : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'
              }`}
            >
              {mins >= 60 ? `${mins / 60}h` : `${mins}m`}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
