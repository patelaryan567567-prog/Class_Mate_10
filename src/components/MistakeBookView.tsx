import { useMemo, useState } from 'react';
import { BookMarked, CheckCircle2, ChevronLeft, ChevronRight, Play, Plus, RotateCcw, Search, Trash2 } from 'lucide-react';
import { SUBJECT_CONFIGS } from '../data/subjectsAndDatesheet';
import { getSubjectTheme } from '../utils/subjectTheme';
import { MathContent } from './MathContent';
import type { MistakeCategory, MistakeEntry } from '../types/boardmate';

interface MistakeBookViewProps {
  mistakes: MistakeEntry[];
  onAddMistake: (m: Omit<MistakeEntry, 'id' | 'uid' | 'mastered' | 'createdAtMs'>) => void;
  onToggleMastered: (id: string, mastered: boolean) => void;
  onDeleteMistake: (id: string) => void;
}

const CATEGORIES: MistakeCategory[] = [
  'Conceptual mistake',
  'Calculation mistake',
  'Incorrect formula',
  'Misreading the question',
  'Incomplete answer',
  'Incorrect map location',
  'Grammar or presentation mistake',
];

export function MistakeBookView({
  mistakes,
  onAddMistake,
  onToggleMastered,
  onDeleteMistake,
}: MistakeBookViewProps) {
  const [filterCat, setFilterCat] = useState<'All' | MistakeCategory>('All');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'mastered'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [revisionTestMode, setRevisionTestMode] = useState(false);
  const [revIdx, setRevIdx] = useState(0);
  const [revShowAnswer, setRevShowAnswer] = useState(false);

  // Add form fields
  const [subject, setSubject] = useState(SUBJECT_CONFIGS[0].shortName);
  const [chapter, setChapter] = useState('');
  const [question, setQuestion] = useState('');
  const [attemptedAnswer, setAttemptedAnswer] = useState('');
  const [correctAnswer, setCorrectAnswer] = useState('');
  const [category, setCategory] = useState<MistakeCategory>('Conceptual mistake');
  const [explanation, setExplanation] = useState('');

  const unmastered = useMemo(() => mistakes.filter((m) => !m.mastered), [mistakes]);
  const masteredCount = mistakes.length - unmastered.length;

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return mistakes.filter((m) => {
      if (filterCat !== 'All' && m.category !== filterCat) return false;
      if (statusFilter === 'active' && m.mastered) return false;
      if (statusFilter === 'mastered' && !m.mastered) return false;
      if (q && !(`${m.subject} ${m.chapter} ${m.question} ${m.explanation}`.toLowerCase().includes(q))) return false;
      return true;
    });
  }, [mistakes, filterCat, statusFilter, searchQuery]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chapter.trim() || !question.trim() || !correctAnswer.trim()) return;
    onAddMistake({
      subject,
      chapter: chapter.trim(),
      question: question.trim(),
      attemptedAnswer: attemptedAnswer.trim(),
      correctAnswer: correctAnswer.trim(),
      category,
      explanation: explanation.trim(),
    });
    setChapter('');
    setQuestion('');
    setAttemptedAnswer('');
    setCorrectAnswer('');
    setExplanation('');
    setShowAddForm(false);
  };

  const safeIdx = unmastered.length > 0 ? Math.min(revIdx, unmastered.length - 1) : 0;
  const activeRevItem = unmastered[safeIdx];

  return (
    <div className="space-y-6 animate-panel-in">
      <div className="rounded-2xl border border-rose-200/80 dark:border-rose-900/60 bg-gradient-to-r from-rose-600/10 via-amber-500/8 to-transparent dark:from-rose-950/45 dark:via-amber-950/25 p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl md:text-2xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <BookMarked className="w-6 h-6 text-rose-600 dark:text-rose-400" />
            Personal Mistake Book
          </h1>
          <p className="text-xs md:text-sm text-slate-600 dark:text-slate-300 mt-1">
            {unmastered.length} active mistakes to revise · {masteredCount} mastered. Captures mock &amp; map errors automatically.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {unmastered.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setRevisionTestMode((v) => !v);
                setRevIdx(0);
                setRevShowAnswer(false);
              }}
              className="min-h-[40px] px-4 py-2 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              {revisionTestMode ? <RotateCcw className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              {revisionTestMode ? 'Exit Revision' : `Revise ${unmastered.length}`}
            </button>
          )}
          <button
            type="button"
            onClick={() => setShowAddForm((s) => !s)}
            className="min-h-[40px] px-4 py-2 rounded-xl bg-[#0F2942] hover:bg-[#173B5E] text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" /> Log Mistake
          </button>
        </div>
      </div>

      {revisionTestMode && activeRevItem && (
        <div className="max-w-3xl rounded-2xl border-2 border-[#2563EB] bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-4 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
            <span className="font-mono-num font-semibold text-[#2563EB] dark:text-blue-400">
              Card {safeIdx + 1} of {unmastered.length}
            </span>
            <span>{activeRevItem.subject} · {activeRevItem.chapter}</span>
          </div>
          <MathContent content={activeRevItem.question} className="font-semibold text-base text-slate-900 dark:text-white" />
          {!revShowAnswer ? (
            <button
              type="button"
              onClick={() => setRevShowAnswer(true)}
              className="min-h-[42px] px-4 py-2 rounded-xl bg-[#0F2942] text-white text-xs font-semibold"
            >
              Reveal Correct Answer &amp; Explanation
            </button>
          ) : (
            <div className="space-y-3 text-xs bg-slate-50 dark:bg-slate-800/60 p-4 rounded-xl">
              <div><strong className="text-emerald-700 dark:text-emerald-400">Correct Answer:</strong> <MathContent content={activeRevItem.correctAnswer} /></div>
              {activeRevItem.explanation && (
                <div><strong>Explanation:</strong> <MathContent content={activeRevItem.explanation} /></div>
              )}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={unmastered.length <= 1}
                    onClick={() => {
                      setRevShowAnswer(false);
                      setRevIdx((i) => (i - 1 + unmastered.length) % unmastered.length);
                    }}
                    className="min-h-[38px] px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 font-medium inline-flex items-center gap-1 disabled:opacity-40"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" /> Prev
                  </button>
                  <button
                    type="button"
                    disabled={unmastered.length <= 1}
                    onClick={() => {
                      setRevShowAnswer(false);
                      setRevIdx((i) => (i + 1) % unmastered.length);
                    }}
                    className="min-h-[38px] px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 font-medium inline-flex items-center gap-1 disabled:opacity-40"
                  >
                    Next <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onToggleMastered(activeRevItem.id, true);
                    setRevShowAnswer(false);
                    setRevIdx((i) => Math.max(0, Math.min(i, unmastered.length - 2)));
                  }}
                  className="min-h-[38px] px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold"
                >
                  Mark Mastered
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {showAddForm && (
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3"
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <select
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
            >
              {SUBJECT_CONFIGS.map((s) => (
                <option key={s.id} value={s.shortName}>{s.name} ({s.code})</option>
              ))}
            </select>
            <input
              type="text"
              value={chapter}
              onChange={(e) => setChapter(e.target.value)}
              placeholder="Chapter name"
              required
              className="px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
            />
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as MistakeCategory)}
              className="px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
          <textarea
            rows={2}
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Question statement"
            required
            className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
          />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <input
              type="text"
              value={attemptedAnswer}
              onChange={(e) => setAttemptedAnswer(e.target.value)}
              placeholder="Your attempted mistake (optional)"
              className="px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
            />
            <input
              type="text"
              value={correctAnswer}
              onChange={(e) => setCorrectAnswer(e.target.value)}
              placeholder="Correct answer"
              required
              className="px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
            />
          </div>
          <input
            type="text"
            value={explanation}
            onChange={(e) => setExplanation(e.target.value)}
            placeholder="Why it went wrong / rule to remember"
            className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
          />
          <button type="submit" className="min-h-[40px] px-4 py-2 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white text-xs font-semibold">
            Save to Mistake Book
          </button>
        </form>
      )}

      {/* Search & Status Filters */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search mistakes by chapter, keyword, or subject..."
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
            />
          </div>
          <div className="flex p-1 bg-slate-100 dark:bg-slate-800 rounded-xl text-xs">
            {[
              { id: 'all', label: `All (${mistakes.length})` },
              { id: 'active', label: `Active (${unmastered.length})` },
              { id: 'mastered', label: `Mastered (${masteredCount})` },
            ].map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setStatusFilter(s.id as typeof statusFilter)}
                className={`px-3 py-1.5 rounded-lg font-semibold whitespace-nowrap ${
                  statusFilter === s.id ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm' : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-1">
          {(['All', ...CATEGORIES] as const).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setFilterCat(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs border whitespace-nowrap shrink-0 ${
                filterCat === cat
                  ? 'bg-[#0F2942] dark:bg-[#2563EB] text-white border-transparent font-semibold'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Mistake List */}
      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 text-center text-sm text-slate-500">
            No mistakes match this filter. Incorrect Mock Test or SST Map answers appear here automatically.
          </div>
        ) : (
          filtered.map((m) => {
            const theme = getSubjectTheme(m.subject);
            return (
              <div
                key={m.id}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden"
              >
                <div className={`h-1 w-full ${theme.stripClass}`} />
                <div className="p-4 sm:p-5 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="text-slate-500">
                      <strong className={theme.textClass}>{m.subject}</strong> · {m.chapter} ·{' '}
                      <strong className="text-amber-700 dark:text-amber-400">{m.category}</strong>
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onToggleMastered(m.id, !m.mastered)}
                        className={`min-h-[34px] px-2.5 py-1 rounded-lg border inline-flex items-center gap-1 font-medium ${
                          m.mastered
                            ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300'
                            : 'border-slate-200 dark:border-slate-700 hover:border-emerald-400'
                        }`}
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        {m.mastered ? 'Mastered' : 'Mark Mastered'}
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteMistake(m.id)}
                        aria-label="Delete mistake"
                        className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/30"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  <MathContent content={m.question} className="font-medium text-slate-900 dark:text-white" />
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs pt-1">
                    {m.attemptedAnswer && (
                      <div className="rounded-lg bg-rose-50 dark:bg-rose-950/30 p-2.5 text-rose-900 dark:text-rose-200">
                        <strong>Attempted:</strong> <MathContent content={m.attemptedAnswer} />
                      </div>
                    )}
                    <div className="rounded-lg bg-emerald-50 dark:bg-emerald-950/30 p-2.5 text-emerald-900 dark:text-emerald-200">
                      <strong>Correct:</strong> <MathContent content={m.correctAnswer} />
                    </div>
                  </div>
                  {m.explanation && (
                    <div className="text-xs text-slate-600 dark:text-slate-300">
                      <strong>Key Note:</strong> <MathContent content={m.explanation} />
                    </div>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
