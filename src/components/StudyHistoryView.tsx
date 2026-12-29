import { useEffect, useMemo, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Clock,
  History,
  Search,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { MathContent } from './MathContent';
import {
  clearStudyHistory,
  deleteStudyHistoryItem,
  getStudyHistory,
  HISTORY_CATEGORY_META,
  STUDY_HISTORY_EVENT,
  type StudyHistoryCategory,
  type StudyHistoryItem,
} from '../services/studyHistoryService';

interface StudyHistoryViewProps {
  onToast: (title: string, tone?: 'success' | 'info' | 'warning' | 'error') => void;
}

const FILTER_OPTIONS: Array<{ id: 'all' | StudyHistoryCategory; label: string }> = [
  { id: 'all', label: 'All Activity' },
  { id: 'writing', label: 'Writing' },
  { id: 'grammar', label: 'Grammar' },
  { id: 'literature', label: 'Literature' },
  { id: 'science-diagram', label: 'Diagrams' },
  { id: 'science-equation', label: 'Equations' },
  { id: 'maths-solver', label: 'Maths' },
  { id: 'ncert-quiz', label: 'NCERT Quiz' },
  { id: 'sst-quiz', label: 'SST Practice' },
  { id: 'sst-map', label: 'SST Maps' },
];

function formatRelativeDate(ms: number): string {
  const diffSec = Math.floor((Date.now() - ms) / 1000);
  if (diffSec < 60) return 'Just now';
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`;
  if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h ago`;
  return new Date(ms).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function StudyHistoryView({ onToast }: StudyHistoryViewProps) {
  const [items, setItems] = useState<StudyHistoryItem[]>(() => getStudyHistory());
  const [filter, setFilter] = useState<'all' | StudyHistoryCategory>('all');
  const [query, setQuery] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);

  useEffect(() => {
    const sync = () => setItems(getStudyHistory());
    window.addEventListener(STUDY_HISTORY_EVENT, sync);
    return () => window.removeEventListener(STUDY_HISTORY_EVENT, sync);
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      if (filter !== 'all' && item.category !== filter) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.subject.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q) ||
        (item.detailText || '').toLowerCase().includes(q)
      );
    });
  }, [items, filter, query]);

  const stats = useMemo(() => {
    const total = items.length;
    const scored = items.filter((i) => typeof i.scorePct === 'number');
    const avgPct =
      scored.length > 0
        ? Math.round(scored.reduce((acc, i) => acc + (i.scorePct || 0), 0) / scored.length)
        : null;
    const writingCount = items.filter((i) => i.category === 'writing').length;
    const scienceCount = items.filter(
      (i) => i.category === 'science-diagram' || i.category === 'science-equation'
    ).length;
    return { total, avgPct, writingCount, scienceCount };
  }, [items]);

  const handleDelete = (id: string) => {
    const next = deleteStudyHistoryItem(id);
    setItems(next);
    if (expandedId === id) setExpandedId(null);
    onToast('Removed from Study History.', 'info');
  };

  const handleClearFiltered = () => {
    if (!confirmClear) {
      setConfirmClear(true);
      window.setTimeout(() => setConfirmClear(false), 4000);
      return;
    }
    const next = clearStudyHistory(filter === 'all' ? undefined : filter);
    setItems(next);
    setConfirmClear(false);
    setExpandedId(null);
    onToast(filter === 'all' ? 'Study History cleared.' : 'Category history cleared.', 'info');
  };

  return (
    <div className="space-y-6 animate-panel-in">
      {/* Header Banner */}
      <div className="rounded-2xl border border-indigo-200/80 dark:border-indigo-900/60 bg-gradient-to-r from-indigo-600/10 via-cyan-600/10 to-transparent dark:from-indigo-950/50 dark:via-cyan-950/35 p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl md:text-2xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <History className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
            Study History &amp; Saved Attempts
          </h1>
          <p className="text-xs md:text-sm text-slate-600 dark:text-slate-300 mt-1">
            Revisit your evaluated English drafts, AI Maths solutions, Science diagram &amp; equation scores, grammar drills, and chapter revision quizzes anytime.
          </p>
        </div>

        {items.length > 0 && (
          <button
            type="button"
            onClick={handleClearFiltered}
            className={`min-h-[38px] px-3.5 py-1.5 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 transition-colors ${
              confirmClear
                ? 'border-rose-600 bg-rose-600 text-white'
                : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:border-rose-400 hover:text-rose-600'
            }`}
          >
            <Trash2 className="w-3.5 h-3.5" />
            {confirmClear ? 'Click Again to Confirm' : filter === 'all' ? 'Clear All' : 'Clear Filter'}
          </button>
        )}
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <div className="text-[11px] font-medium text-slate-500">Saved Entries</div>
          <div className="text-2xl font-extrabold font-mono-num text-slate-900 dark:text-white mt-0.5">
            {stats.total}
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <div className="text-[11px] font-medium text-slate-500">Avg. Quiz Score</div>
          <div className="text-2xl font-extrabold font-mono-num text-emerald-600 dark:text-emerald-400 mt-0.5">
            {stats.avgPct === null ? '—' : `${stats.avgPct}%`}
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <div className="text-[11px] font-medium text-slate-500">Writing Drafts</div>
          <div className="text-2xl font-extrabold font-mono-num text-indigo-600 dark:text-indigo-400 mt-0.5">
            {stats.writingCount}
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <div className="text-[11px] font-medium text-slate-500">Science Lab Runs</div>
          <div className="text-2xl font-extrabold font-mono-num text-teal-600 dark:text-teal-400 mt-0.5">
            {stats.scienceCount}
          </div>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="space-y-3">
        <div className="relative max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search history by chapter, subject, or topic..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-1">
          {FILTER_OPTIONS.map((opt) => {
            const count =
              opt.id === 'all' ? items.length : items.filter((i) => i.category === opt.id).length;
            const active = filter === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  setFilter(opt.id);
                  setConfirmClear(false);
                }}
                className={`min-h-[34px] px-3 py-1.5 rounded-xl border text-[11px] font-semibold whitespace-nowrap shrink-0 transition-colors ${
                  active
                    ? 'bg-indigo-600 border-indigo-600 text-white'
                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                {opt.label} {count > 0 ? `(${count})` : ''}
              </button>
            );
          })}
        </div>
      </div>

      {/* History Timeline List */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 bg-white/60 dark:bg-slate-900/50 p-10 text-center space-y-2">
          <Sparkles className="w-8 h-8 text-indigo-500/70 mx-auto" />
          <div className="text-sm font-bold text-slate-900 dark:text-white">
            No history saved here yet
          </div>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            Attempt a Science Diagram quiz, balance a Chemical Equation, evaluate an English Letter, solve a Maths question, or complete an NCERT / Grammar / SST drill — your work automatically saves here for revision.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((item) => {
            const meta = HISTORY_CATEGORY_META[item.category];
            const isOpen = expandedId === item.id;
            const hasDetails = Boolean(item.detailText || item.extraText);
            return (
              <div
                key={item.id}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden transition-shadow hover:shadow-sm"
              >
                <div className="p-4 flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md border ${meta.badgeClass}`}>
                        {meta.label}
                      </span>
                      <span className="text-[11px] text-slate-500 font-medium">{item.subject}</span>
                      <span className="text-[11px] text-slate-400 inline-flex items-center gap-1 font-mono-num">
                        <Clock className="w-3 h-3" /> {formatRelativeDate(item.createdAtMs)}
                      </span>
                    </div>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white leading-snug">
                      {item.title}
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      {item.summary}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {item.scoreLabel && (
                      <span className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-extrabold font-mono-num text-slate-900 dark:text-white">
                        {item.scoreLabel}
                      </span>
                    )}
                    {hasDetails && (
                      <button
                        type="button"
                        onClick={() => setExpandedId(isOpen ? null : item.id)}
                        className="min-h-[34px] px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 text-[11px] font-semibold text-indigo-700 dark:text-indigo-300 inline-flex items-center gap-1 hover:bg-indigo-50 dark:hover:bg-indigo-950/40"
                      >
                        {isOpen ? 'Hide' : 'Review'}
                        {isOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => handleDelete(item.id)}
                      aria-label="Delete history entry"
                      className="min-h-[34px] min-w-[34px] rounded-lg border border-slate-200 dark:border-slate-700 text-slate-400 hover:text-rose-600 hover:border-rose-300 inline-flex items-center justify-center"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {isOpen && hasDetails && (
                  <div className="border-t border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 p-4 space-y-3 text-xs">
                    {item.detailText && (
                      <div className="space-y-1">
                        <div className="font-bold text-slate-700 dark:text-slate-200">
                          Saved Work / Questions
                        </div>
                        <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-3 max-h-72 overflow-y-auto">
                          <MathContent content={item.detailText} />
                        </div>
                      </div>
                    )}
                    {item.extraText && (
                      <div className="space-y-1">
                        <div className="font-bold text-emerald-700 dark:text-emerald-300">
                          Model Feedback / Solution
                        </div>
                        <div className="rounded-xl bg-white dark:bg-slate-900 border border-emerald-200/70 dark:border-emerald-900/50 p-3 max-h-80 overflow-y-auto">
                          <MathContent content={item.extraText} />
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
