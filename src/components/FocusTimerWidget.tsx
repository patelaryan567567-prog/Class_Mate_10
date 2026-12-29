import { useEffect, useState } from 'react';
import { Coffee, Pause, Play, RotateCcw, Timer, X } from 'lucide-react';

interface TimerPreset {
  id: 'classic' | 'board' | 'reading' | 'break';
  label: string;
  minutes: number;
  desc: string;
  color: string;
}

const PRESETS: TimerPreset[] = [
  { id: 'classic', label: '25m Focus', minutes: 25, desc: 'Pomodoro sprint for chapters & PYQs', color: '#2563EB' },
  { id: 'board', label: '50m Deep', minutes: 50, desc: 'Extended mock section writing block', color: '#059669' },
  { id: 'reading', label: '15m Read', minutes: 15, desc: 'CBSE official reading-time drill', color: '#D97706' },
  { id: 'break', label: '5m Break', minutes: 5, desc: 'Rest eyes, stretch & hydrate', color: '#4F46E5' },
];

interface FocusTimerWidgetProps {
  open: boolean;
  totalMinutesLogged: number;
  onClose: () => void;
  onLogMinutes: (minutes: number) => void;
  onToast: (title: string, tone?: 'info' | 'success' | 'warning' | 'error') => void;
}

export function FocusTimerWidget({
  open,
  totalMinutesLogged,
  onClose,
  onLogMinutes,
  onToast,
}: FocusTimerWidgetProps) {
  const [preset, setPreset] = useState<TimerPreset>(PRESETS[0]);
  const [secondsLeft, setSecondsLeft] = useState(PRESETS[0].minutes * 60);
  const [running, setRunning] = useState(false);

  const totalSeconds = preset.minutes * 60;
  const elapsedSeconds = Math.max(0, totalSeconds - secondsLeft);
  const pct = totalSeconds > 0 ? Math.min(100, (elapsedSeconds / totalSeconds) * 100) : 0;

  useEffect(() => {
    if (!running) return;
    const t = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          if (preset.id !== 'break') {
            onLogMinutes(preset.minutes);
            onToast(`Completed ${preset.minutes}m focus session! Logged to your study time.`, 'success');
          } else {
            onToast('Break finished! Ready for your next study sprint.', 'info');
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(t);
  }, [running, preset, onLogMinutes, onToast]);

  const selectPreset = (p: TimerPreset) => {
    setRunning(false);
    setPreset(p);
    setSecondsLeft(p.minutes * 60);
  };

  const handleReset = () => {
    setRunning(false);
    setSecondsLeft(preset.minutes * 60);
  };

  const handleLogNow = () => {
    const mins = Math.max(1, Math.round(elapsedSeconds / 60));
    if (elapsedSeconds < 60 || preset.id === 'break') return;
    onLogMinutes(mins);
    onToast(`Logged ${mins} min of focused study.`, 'success');
    handleReset();
  };

  if (!open) return null;

  const mins = Math.floor(secondsLeft / 60);
  const secs = secondsLeft % 60;
  const radius = 64;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (pct / 100) * circumference;

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/60 backdrop-blur-xs p-0 sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Study Focus Timer"
    >
      <div
        className="animate-panel-in w-full sm:max-w-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-t-2xl sm:rounded-2xl shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-3.5 bg-[#0B1324] text-white flex items-center justify-between">
          <div className="flex items-center gap-2">
            {preset.id === 'break' ? <Coffee className="w-4 h-4 text-indigo-400" /> : <Timer className="w-4 h-4 text-emerald-400" />}
            <h2 className="text-sm font-bold">Board Study Focus Timer</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close timer"
            className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-5">
          {/* Preset Switcher */}
          <div className="grid grid-cols-4 gap-1.5">
            {PRESETS.map((p) => {
              const active = preset.id === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => selectPreset(p)}
                  className={`min-h-[40px] px-2 py-1.5 rounded-lg text-[11px] font-semibold border transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-[#0F2942] dark:bg-[#2563EB] text-white border-transparent'
                      : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                  }`}
                >
                  {p.label}
                </button>
              );
            })}
          </div>

          {/* Circular Gauge */}
          <div className="flex flex-col items-center justify-center py-2">
            <div className="relative w-44 h-44 flex items-center justify-center">
              <svg className="w-44 h-44 -rotate-90" viewBox="0 0 160 160">
                <circle
                  cx="80"
                  cy="80"
                  r={radius}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="10"
                  className="text-slate-100 dark:text-slate-800"
                />
                <circle
                  cx="80"
                  cy="80"
                  r={radius}
                  fill="none"
                  stroke={preset.color}
                  strokeWidth="10"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                  style={{ transition: 'stroke-dashoffset 0.5s ease' }}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <div className="text-4xl font-extrabold font-mono-num text-slate-900 dark:text-white tracking-tight">
                  {String(mins).padStart(2, '0')}:{String(secs).padStart(2, '0')}
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 px-4">
                  {running ? 'Stay focused...' : preset.label}
                </div>
              </div>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 text-center mt-1">{preset.desc}</p>
          </div>

          {/* Controls */}
          <div className="flex items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                if (secondsLeft === 0) setSecondsLeft(preset.minutes * 60);
                setRunning((r) => !r);
              }}
              className="min-h-[44px] flex-1 px-5 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
            >
              {running ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              {running ? 'Pause' : secondsLeft === 0 ? 'Restart' : 'Start Focus'}
            </button>
            <button
              type="button"
              onClick={handleReset}
              aria-label="Reset timer"
              className="min-h-[44px] min-w-[44px] rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 inline-flex items-center justify-center text-slate-700 dark:text-slate-200"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>

          <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800 text-xs">
            <span className="text-slate-500 font-mono-num">
              Total logged: <strong className="text-slate-900 dark:text-white">{totalMinutesLogged} min</strong>
            </span>
            {elapsedSeconds >= 60 && preset.id !== 'break' && (
              <button
                type="button"
                onClick={handleLogNow}
                className="font-semibold text-emerald-600 dark:text-emerald-400 hover:underline"
              >
                Log {Math.round(elapsedSeconds / 60)}m now
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
