import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Award,
  BookOpen,
  CheckCircle2,
  Crosshair,
  Eye,
  EyeOff,
  Loader2,
  MapPin,
  PlusCircle,
  RefreshCw,
  RotateCcw,
  Sparkles,
  Target,
  XCircle,
} from 'lucide-react';
import { SST_CHAPTER_PRACTICE, type SstChapterMcq, type SstChapterQa } from '../data/sstChapterPractice';
import { SST_MAP_LOCATIONS } from '../data/sstMapsData';
import type { ChapterItem, MapLocationPin, MistakeCategory } from '../types/boardmate';

interface SstChapterPracticePanelProps {
  chapter: ChapterItem;
  onBack: () => void;
  onStartChapterMapTest: (pins: MapLocationPin[], label: string) => void;
  onAddMistake: (m: {
    subject: string;
    chapter: string;
    question: string;
    attemptedAnswer: string;
    correctAnswer: string;
    category: MistakeCategory;
    explanation: string;
  }) => void;
  onToast: (title: string, tone?: 'success' | 'info' | 'warning' | 'error') => void;
}

const SEEN_QS_STORAGE_KEY = 'boardmate10_sst_seen_qs_v1';

function loadSeenQuestions(chapterId: string): string[] {
  try {
    const raw = localStorage.getItem(SEEN_QS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as Record<string, string[]>;
    return Array.isArray(parsed[chapterId]) ? parsed[chapterId] : [];
  } catch {
    return [];
  }
}

function saveSeenQuestions(chapterId: string, questions: string[]): void {
  try {
    const raw = localStorage.getItem(SEEN_QS_STORAGE_KEY);
    const parsed = raw ? (JSON.parse(raw) as Record<string, string[]>) : {};
    const deduped = Array.from(new Set(questions.map((q) => q.trim()).filter(Boolean))).slice(-60);
    parsed[chapterId] = deduped;
    localStorage.setItem(SEEN_QS_STORAGE_KEY, JSON.stringify(parsed));
  } catch {
    // ignore storage quota errors
  }
}

function formatMapPrompt(pin: MapLocationPin): { prompt: string; clue: string } {
  if (pin.category === 'History') {
    if (pin.subType === 'INC Session') {
      return {
        prompt: `Locate and label the Indian National Congress session site held in ${pin.yearOrRiver}.`,
        clue: `${pin.subType} · ${pin.yearOrRiver}`,
      };
    }
    if (pin.subType === 'Jallianwala Bagh') {
      return {
        prompt: `Identify the place in Punjab associated with the Jallianwala Bagh incident (${pin.yearOrRiver}).`,
        clue: `${pin.subType} · ${pin.yearOrRiver}`,
      };
    }
    if (pin.subType === 'Salt March Endpoint') {
      return {
        prompt: `Locate and label the coastal place where Gandhiji broke the Salt Law (${pin.yearOrRiver}).`,
        clue: `${pin.subType} · ${pin.yearOrRiver}`,
      };
    }
    return {
      prompt: `Locate the centre where Gandhiji led the ${pin.yearOrRiver} Satyagraha movement.`,
      clue: `${pin.subType} · ${pin.yearOrRiver}`,
    };
  }
  if (pin.subType === 'Major Dam') {
    return {
      prompt: `Locate and label the major multipurpose dam built on the ${pin.yearOrRiver}.`,
      clue: `${pin.subType} · ${pin.yearOrRiver}`,
    };
  }
  if (pin.subType === 'Nuclear Power Station') {
    return {
      prompt: `Locate and label the nuclear power station noted as: ${pin.yearOrRiver}.`,
      clue: `${pin.subType} · ${pin.yearOrRiver}`,
    };
  }
  if (pin.subType === 'Iron & Steel Plant') {
    return {
      prompt: `Locate and label the iron & steel plant in the ${pin.yearOrRiver} region.`,
      clue: `${pin.subType} · ${pin.yearOrRiver}`,
    };
  }
  if (pin.subType === 'Software Technology Park') {
    return {
      prompt: `Locate and label the leading Software Technology Park (${pin.yearOrRiver}).`,
      clue: `${pin.subType} · ${pin.yearOrRiver}`,
    };
  }
  if (pin.subType === 'International Airport') {
    return {
      prompt: `Locate and label the major international airport serving the ${pin.yearOrRiver}.`,
      clue: `${pin.subType} · ${pin.yearOrRiver}`,
    };
  }
  return {
    prompt: `Locate and label the major sea port described as: ${pin.yearOrRiver}.`,
    clue: `${pin.subType} · ${pin.yearOrRiver}`,
  };
}

export function SstChapterPracticePanel({
  chapter,
  onBack,
  onStartChapterMapTest,
  onAddMistake,
  onToast,
}: SstChapterPracticePanelProps) {
  const data = SST_CHAPTER_PRACTICE[chapter.id];

  const baseMcqs: SstChapterMcq[] = useMemo(() => data?.mcqs ?? chapter.mcqs, [data, chapter.mcqs]);
  const baseQas: SstChapterQa[] = useMemo(
    () =>
      data?.shortQas ??
      chapter.ncertExerciseHighlights.map((h) => ({ q: h.q, a: h.a, marks: '3M' as const })),
    [data, chapter.ncertExerciseHighlights]
  );

  const chapterMapPins = useMemo(() => {
    if (!data?.mapPinFilter) return [];
    return SST_MAP_LOCATIONS.filter(data.mapPinFilter);
  }, [data]);

  const [practiceTab, setPracticeTab] = useState<'quiz' | 'map-questions' | 'flashcards' | 'notes'>('quiz');
  const [mcqs, setMcqs] = useState<SstChapterMcq[]>(baseMcqs);
  const [shortQas, setShortQas] = useState<SstChapterQa[]>(baseQas);
  const [setNumber, setSetNumber] = useState(1);

  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [revealedCards, setRevealedCards] = useState<Record<number, boolean>>({});
  const [revealedMapQs, setRevealedMapQs] = useState<Record<string, boolean>>({});
  const [loggedMistakes, setLoggedMistakes] = useState<Record<string, boolean>>({});

  const [loadingMode, setLoadingMode] = useState<'more' | 'new-set' | 'more-qa' | null>(null);
  const firstNewQuestionRef = useRef<HTMLDivElement | null>(null);

  // Sync state when chapter changes
  useEffect(() => {
    setMcqs(baseMcqs);
    setShortQas(baseQas);
    setSetNumber(1);
    setSelectedAnswers({});
    setRevealedCards({});
    setRevealedMapQs({});
    setLoggedMistakes({});
    setPracticeTab('quiz');
    // Record starter questions as seen so AI always generates genuinely new ones
    const existing = loadSeenQuestions(chapter.id);
    saveSeenQuestions(chapter.id, [
      ...existing,
      ...baseMcqs.map((m) => m.question),
      ...baseQas.map((q) => q.q),
    ]);
  }, [chapter.id, baseMcqs, baseQas]);

  const answeredCount = mcqs.filter((q) => selectedAnswers[q.id] !== undefined).length;
  const correctCount = mcqs.filter((q) => selectedAnswers[q.id] === q.correctIndex).length;
  const scorePct = mcqs.length > 0 ? Math.round((correctCount / mcqs.length) * 100) : 0;
  const allDone = mcqs.length > 0 && answeredCount === mcqs.length;

  const handleSelectOption = (questionId: string, optionIdx: number) => {
    if (selectedAnswers[questionId] !== undefined) return;
    setSelectedAnswers((prev) => ({ ...prev, [questionId]: optionIdx }));
  };

  const handleResetQuiz = () => {
    setSelectedAnswers({});
    setLoggedMistakes({});
    onToast(`Reset answers for ${chapter.title}`, 'info');
  };

  const fetchFreshQuestions = async (mode: 'more' | 'new-set' | 'more-qa') => {
    if (loadingMode) return;
    setLoadingMode(mode);

    const priorSeen = loadSeenQuestions(chapter.id);
    const currentQuestions = [...mcqs.map((m) => m.question), ...shortQas.map((q) => q.q)];
    const excludeList = Array.from(new Set([...priorSeen, ...currentQuestions]));

    const mcqCount = mode === 'more-qa' ? 0 : 5;
    const qaCount = mode === 'more-qa' ? 2 : 0;

    try {
      const resp = await fetch('/api/ai/chapter-mcqs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subject: 'Social Science',
          chapter: `${chapter.number}: ${chapter.title}`,
          subDiscipline: chapter.subDiscipline,
          keyTopics: `${chapter.detailedNotes} ${chapter.quickRevisionBullets.join(' ')}`,
          hasMapWork: chapterMapPins.length > 0,
          mapPins: chapterMapPins.map((p) => `${p.name} (${p.state}, ${p.yearOrRiver})`),
          excludeQuestions: excludeList,
          mcqCount,
          qaCount,
        }),
      });

      const payload = (await resp.json().catch(() => ({}))) as {
        mcqs?: SstChapterMcq[];
        shortQas?: SstChapterQa[];
        message?: string;
      };

      if (!resp.ok) {
        throw new Error(payload.message || 'Could not generate new questions right now.');
      }

      if (mode === 'more-qa') {
        const newQas = payload.shortQas ?? [];
        if (newQas.length === 0) {
          throw new Error('No new Q&A flashcards were returned. Please try again.');
        }
        setShortQas((prev) => [...prev, ...newQas]);
        saveSeenQuestions(chapter.id, [...excludeList, ...newQas.map((q) => q.q)]);
        onToast(`Added ${newQas.length} fresh board Q&A flashcards!`, 'success');
      } else {
        const newMcqs = payload.mcqs ?? [];
        if (newMcqs.length === 0) {
          throw new Error('No new MCQs were returned. Please try again.');
        }
        saveSeenQuestions(chapter.id, [...excludeList, ...newMcqs.map((m) => m.question)]);
        if (mode === 'new-set') {
          setMcqs(newMcqs);
          setSelectedAnswers({});
          setLoggedMistakes({});
          setSetNumber((n) => n + 1);
          setPracticeTab('quiz');
          onToast(`Loaded fresh Set ${setNumber + 1} (${newMcqs.length} brand-new Qs)!`, 'success');
        } else {
          setMcqs((prev) => [...prev, ...newMcqs]);
          setPracticeTab('quiz');
          onToast(`Added ${newMcqs.length} brand-new questions to your quiz!`, 'success');
          window.setTimeout(() => {
            firstNewQuestionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }, 120);
        }
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to load new questions.';
      onToast(msg, 'error');
    } finally {
      setLoadingMode(null);
    }
  };

  const handleLogMistake = (qId: string, question: string, picked: string, correct: string, explanation: string) => {
    if (loggedMistakes[qId]) return;
    setLoggedMistakes((prev) => ({ ...prev, [qId]: true }));
    onAddMistake({
      subject: 'Social Science',
      chapter: `${chapter.number}: ${chapter.title}`,
      question,
      attemptedAnswer: picked,
      correctAnswer: correct,
      category: 'Conceptual mistake',
      explanation,
    });
    onToast('Added to Mistake Book!', 'success');
  };

  const newBatchStartIndex = loadingMode === null && mcqs.length > baseMcqs.length ? mcqs.length - 5 : -1;

  return (
    <div className="space-y-5 animate-panel-in min-w-0">
      {/* Chapter Practice Header */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-sm">
        <div className="h-1.5 w-full bg-amber-500" />
        <div className="p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <button
              type="button"
              onClick={onBack}
              className="min-h-[38px] px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 inline-flex items-center gap-1.5"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Back to {chapter.subDiscipline}
            </button>

            <div className="flex flex-wrap items-center gap-2">
              {chapterMapPins.length > 0 && (
                <button
                  type="button"
                  onClick={() =>
                    onStartChapterMapTest(chapterMapPins, data?.mapFilterLabel ?? chapter.title)
                  }
                  className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-[#0F2942] hover:bg-[#173B5E] text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
                >
                  <MapPin className="w-3.5 h-3.5 text-amber-400" />
                  Practice Map Work ({chapterMapPins.length} Pins)
                </button>
              )}
              <button
                type="button"
                disabled={loadingMode !== null}
                onClick={() => void fetchFreshQuestions('new-set')}
                className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap disabled:opacity-60"
              >
                {loadingMode === 'new-set' ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <RefreshCw className="w-3.5 h-3.5" />
                )}
                New Questions
              </button>
              <button
                type="button"
                onClick={handleResetQuiz}
                className="min-h-[38px] px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Reset
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-amber-700 dark:text-amber-400">
                <span>
                  {chapter.number} · {chapter.subDiscipline} · {chapter.weightage}
                </span>
                {setNumber > 1 && (
                  <span className="px-2 py-0.5 rounded-md bg-blue-100 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 text-[10px] font-bold">
                    Fresh Set #{setNumber}
                  </span>
                )}
              </div>
              <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
                {chapter.title}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Solo Chapter Practice — MCQs{chapterMapPins.length > 0 ? ', CBSE map questions,' : ','} short-answer Q&amp;As, and unlimited fresh AI question sets.
              </p>
            </div>

            <div className="flex items-center gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 px-4 py-2.5 text-xs shrink-0">
              <div>
                <div className="text-[10px] uppercase tracking-wider text-slate-500">Progress</div>
                <div className="font-mono-num font-bold text-slate-900 dark:text-white">
                  {answeredCount}/{mcqs.length} Qs
                </div>
              </div>
              <div className="w-px h-7 bg-slate-200 dark:bg-slate-700" />
              <div>
                <div className="text-[10px] uppercase tracking-wider text-slate-500">Score</div>
                <div className="font-mono-num font-bold text-emerald-600 dark:text-emerald-400">
                  {correctCount}/{mcqs.length}
                </div>
              </div>
            </div>
          </div>

          {/* Progress Bar & Practice Sub-tabs */}
          <div className="space-y-3">
            <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full bg-amber-500 transition-all duration-300"
                style={{ width: `${mcqs.length > 0 ? (answeredCount / mcqs.length) * 100 : 0}%` }}
              />
            </div>

            <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800 max-w-full overflow-x-auto no-scrollbar">
              {[
                { id: 'quiz', label: `Practice Quiz (${mcqs.length})`, icon: Target },
                ...(chapterMapPins.length > 0
                  ? [{ id: 'map-questions', label: `Map Questions (${chapterMapPins.length})`, icon: MapPin }]
                  : []),
                { id: 'flashcards', label: `Q&A Flashcards (${shortQas.length})`, icon: Eye },
                { id: 'notes', label: 'Quick Revision', icon: BookOpen },
              ].map((t) => {
                const Icon = t.icon;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setPracticeTab(t.id as typeof practiceTab)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-all ${
                      practiceTab === t.id
                        ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                        : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" /> {t.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Completion Banner */}
      {practiceTab === 'quiz' && allDone && (
        <div className="rounded-2xl border border-emerald-200 dark:border-emerald-800/60 bg-emerald-50/80 dark:bg-emerald-950/35 p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
              <Award className="w-5 h-5" />
            </div>
            <div>
              <div className="text-sm font-bold text-emerald-950 dark:text-emerald-100">
                Set Complete — {correctCount}/{mcqs.length} Correct ({scorePct}%)
              </div>
              <div className="text-xs text-emerald-800/80 dark:text-emerald-300/80">
                {scorePct >= 80
                  ? 'Strong grip on this chapter! Load a brand-new set to push even higher.'
                  : 'Review the explanations below, then load fresh questions or retry.'}
              </div>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {chapterMapPins.length > 0 && (
              <button
                type="button"
                onClick={() =>
                  onStartChapterMapTest(chapterMapPins, data?.mapFilterLabel ?? chapter.title)
                }
                className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-[#0F2942] text-white text-xs font-semibold inline-flex items-center gap-1.5"
              >
                <MapPin className="w-3.5 h-3.5 text-amber-400" /> Blank Map Test
              </button>
            )}
            <button
              type="button"
              disabled={loadingMode !== null}
              onClick={() => void fetchFreshQuestions('new-set')}
              className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 disabled:opacity-60"
            >
              {loadingMode === 'new-set' ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Sparkles className="w-3.5 h-3.5" />
              )}
              New 5 Questions
            </button>
            <button
              type="button"
              onClick={handleResetQuiz}
              className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold"
            >
              Retry Same Set
            </button>
          </div>
        </div>
      )}

      {/* QUIZ TAB */}
      {practiceTab === 'quiz' && (
        <div className="space-y-4">
          {mcqs.map((q, idx) => {
            const picked = selectedAnswers[q.id];
            const isAnswered = picked !== undefined;
            const isRight = picked === q.correctIndex;
            return (
              <div
                key={q.id}
                ref={idx === newBatchStartIndex ? firstNewQuestionRef : undefined}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3.5 shadow-sm"
              >
                <div className="flex items-start gap-2.5">
                  <span className="w-6 h-6 rounded-lg bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 font-mono-num text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                    {idx + 1}
                  </span>
                  <div className="space-y-1.5 flex-1 min-w-0">
                    {(q.isMapQuestion || q.isAiFresh) && (
                      <div className="flex flex-wrap items-center gap-1.5">
                        {q.isMapQuestion && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-cyan-50 dark:bg-cyan-950/50 border border-cyan-200 dark:border-cyan-900/70 text-[10px] font-bold text-cyan-800 dark:text-cyan-300">
                            <MapPin className="w-2.5 h-2.5" /> CBSE Map Question
                          </span>
                        )}
                        {q.isAiFresh && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-blue-50 dark:bg-blue-950/50 border border-blue-200 dark:border-blue-900/70 text-[10px] font-bold text-blue-700 dark:text-blue-300">
                            <Sparkles className="w-2.5 h-2.5" /> Fresh Question
                          </span>
                        )}
                      </div>
                    )}
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-white leading-snug">
                      {q.question}
                    </h3>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pl-0 sm:pl-8">
                  {q.options.map((opt, optIdx) => {
                    const isSelected = picked === optIdx;
                    const isCorrectOpt = optIdx === q.correctIndex;
                    let cls =
                      'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 hover:border-amber-400 text-slate-800 dark:text-slate-200';
                    if (isAnswered) {
                      if (isCorrectOpt) {
                        cls =
                          'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200 font-semibold';
                      } else if (isSelected) {
                        cls =
                          'border-rose-500 bg-rose-50 dark:bg-rose-950/40 text-rose-900 dark:text-rose-200 font-semibold';
                      } else {
                        cls =
                          'border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900 text-slate-400 dark:text-slate-500';
                      }
                    }

                    return (
                      <button
                        key={optIdx}
                        type="button"
                        disabled={isAnswered}
                        onClick={() => handleSelectOption(q.id, optIdx)}
                        className={`min-h-[44px] px-3.5 py-2.5 rounded-xl border text-left text-xs sm:text-[13px] flex items-center justify-between gap-2 transition-all ${cls}`}
                      >
                        <span className="flex items-start gap-2 min-w-0">
                          <span className="font-mono-num font-bold shrink-0">
                            ({String.fromCharCode(65 + optIdx)})
                          </span>
                          <span>{opt}</span>
                        </span>
                        {isAnswered && isCorrectOpt && (
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                        )}
                        {isAnswered && isSelected && !isCorrectOpt && (
                          <XCircle className="w-4 h-4 text-rose-600 shrink-0" />
                        )}
                      </button>
                    );
                  })}
                </div>

                {isAnswered && (
                  <div
                    className={`ml-0 sm:ml-8 rounded-xl p-3 text-xs flex flex-wrap items-start justify-between gap-3 ${
                      isRight
                        ? 'bg-emerald-50 dark:bg-emerald-950/35 text-emerald-900 dark:text-emerald-200 border border-emerald-200 dark:border-emerald-900/60'
                        : 'bg-rose-50 dark:bg-rose-950/35 text-rose-900 dark:text-rose-200 border border-rose-200 dark:border-rose-900/60'
                    }`}
                  >
                    <p className="flex-1 min-w-[200px] leading-relaxed">
                      <strong>{isRight ? 'Correct! ' : 'Not quite. '}</strong>
                      {q.explanation}
                    </p>
                    {!isRight && (
                      <button
                        type="button"
                        disabled={Boolean(loggedMistakes[q.id])}
                        onClick={() =>
                          handleLogMistake(
                            q.id,
                            q.question,
                            q.options[picked],
                            q.options[q.correctIndex],
                            q.explanation
                          )
                        }
                        className="px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-rose-300 dark:border-rose-800 text-rose-700 dark:text-rose-300 font-semibold inline-flex items-center gap-1 whitespace-nowrap shrink-0 disabled:opacity-60"
                      >
                        <PlusCircle className="w-3.5 h-3.5" />
                        {loggedMistakes[q.id] ? 'Saved in Mistakes' : 'Save to Mistake Book'}
                      </button>
                    )}
                  </div>
                )}
              </div>
            );
          })}

          {/* Load More / New Set Action Bar */}
          <div className="rounded-2xl border border-dashed border-amber-300 dark:border-amber-800/70 bg-amber-50/50 dark:bg-amber-950/20 p-4 flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="text-center sm:text-left">
              <div className="text-xs font-bold text-slate-900 dark:text-white">
                Want more practice on this chapter?
              </div>
              <div className="text-[11px] text-slate-600 dark:text-slate-400">
                Each click generates brand-new, unseen CBSE questions without repeating previous ones.
              </div>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2 shrink-0">
              <button
                type="button"
                disabled={loadingMode !== null}
                onClick={() => void fetchFreshQuestions('more')}
                className="min-h-[40px] px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap disabled:opacity-60"
              >
                {loadingMode === 'more' ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Sparkles className="w-4 h-4" />
                )}
                {loadingMode === 'more' ? 'Generating...' : 'Load More (+5 New)'}
              </button>
              <button
                type="button"
                disabled={loadingMode !== null}
                onClick={() => void fetchFreshQuestions('new-set')}
                className="min-h-[40px] px-4 py-2 rounded-xl bg-[#0F2942] hover:bg-[#173B5E] text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap disabled:opacity-60"
              >
                {loadingMode === 'new-set' ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <RefreshCw className="w-4 h-4" />
                )}
                {loadingMode === 'new-set' ? 'Refreshing...' : 'New Practice Set'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MAP QUESTIONS TAB (Only for official CBSE map-work chapters) */}
      {practiceTab === 'map-questions' && chapterMapPins.length > 0 && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-cyan-200 dark:border-cyan-900/60 bg-cyan-50/70 dark:bg-cyan-950/30 p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-0.5 min-w-0">
              <div className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <MapPin className="w-4 h-4 text-[#0F2942] dark:text-cyan-400" />
                CBSE Official Map Work — {chapter.title} ({chapterMapPins.length} Locations)
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300">
                Read each board-style identification clue, reveal the answer, or test your exact pointing accuracy on the blank India map.
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                onStartChapterMapTest(chapterMapPins, data?.mapFilterLabel ?? chapter.title)
              }
              className="min-h-[38px] px-4 py-2 rounded-xl bg-[#0F2942] hover:bg-[#173B5E] text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <Crosshair className="w-3.5 h-3.5 text-cyan-300" />
              Point All {chapterMapPins.length} on Blank Map
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {chapterMapPins.map((pin, idx) => {
              const { prompt, clue } = formatMapPrompt(pin);
              const isOpen = Boolean(revealedMapQs[pin.id]);
              return (
                <div
                  key={pin.id}
                  className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3 shadow-sm flex flex-col justify-between"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2 text-[11px]">
                      <span className="font-mono-num font-bold text-cyan-700 dark:text-cyan-400">
                        Map Q{idx + 1} · {pin.marksWeightage}
                      </span>
                      <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-medium">
                        {clue}
                      </span>
                    </div>
                    <h3 className="text-xs sm:text-[13px] font-semibold text-slate-900 dark:text-white leading-snug">
                      {prompt}
                    </h3>
                  </div>

                  <div className="space-y-2.5 pt-1">
                    {isOpen && (
                      <div className="rounded-xl bg-emerald-50 dark:bg-emerald-950/35 border border-emerald-200 dark:border-emerald-900/60 p-3 text-xs space-y-1">
                        <div className="font-bold text-emerald-900 dark:text-emerald-200">
                          {pin.name} ({pin.state})
                        </div>
                        <p className="text-emerald-800/90 dark:text-emerald-300/90 leading-relaxed">
                          {pin.examNote}
                        </p>
                      </div>
                    )}

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          setRevealedMapQs((prev) => ({ ...prev, [pin.id]: !prev[pin.id] }))
                        }
                        className="flex-1 min-h-[36px] px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-xs font-semibold inline-flex items-center justify-center gap-1.5"
                      >
                        {isOpen ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                        {isOpen ? 'Hide Answer' : 'Show Answer'}
                      </button>
                      <button
                        type="button"
                        onClick={() => onStartChapterMapTest([pin], pin.name)}
                        className="min-h-[36px] px-3 py-1.5 rounded-xl bg-[#0F2942] hover:bg-[#173B5E] text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
                      >
                        <Crosshair className="w-3.5 h-3.5 text-cyan-300" /> Locate
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* FLASHCARDS TAB */}
      {practiceTab === 'flashcards' && (
        <div className="space-y-3">
          {shortQas.map((qa, idx) => {
            const isOpen = Boolean(revealedCards[idx]);
            return (
              <div
                key={`${idx}-${qa.q.slice(0, 12)}`}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3 shadow-sm"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[11px] font-mono-num font-bold text-amber-700 dark:text-amber-400">
                        Board Prompt · {qa.marks}
                      </span>
                      {qa.isAiFresh && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-blue-50 dark:bg-blue-950/50 border border-blue-200 dark:border-blue-900/70 text-[10px] font-bold text-blue-700 dark:text-blue-300">
                          <Sparkles className="w-2.5 h-2.5" /> Fresh
                        </span>
                      )}
                    </div>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white leading-snug">
                      {qa.q}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setRevealedCards((prev) => ({ ...prev, [idx]: !prev[idx] }))
                    }
                    className="min-h-[36px] px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-semibold inline-flex items-center gap-1.5 shrink-0 whitespace-nowrap"
                  >
                    {isOpen ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    {isOpen ? 'Hide Answer' : 'Show Answer'}
                  </button>
                </div>

                {isOpen && (
                  <div className="rounded-xl bg-amber-50/75 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-900/60 p-3.5 text-xs sm:text-[13px] text-slate-800 dark:text-slate-100 leading-relaxed">
                    {qa.a}
                  </div>
                )}
              </div>
            );
          })}

          <div className="pt-1 flex justify-center">
            <button
              type="button"
              disabled={loadingMode !== null}
              onClick={() => void fetchFreshQuestions('more-qa')}
              className="min-h-[40px] px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap disabled:opacity-60"
            >
              {loadingMode === 'more-qa' ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Sparkles className="w-4 h-4" />
              )}
              {loadingMode === 'more-qa' ? 'Generating...' : 'Load More Q&As (+2 New)'}
            </button>
          </div>
        </div>
      )}

      {/* NOTES TAB */}
      {practiceTab === 'notes' && (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-4 shadow-sm">
          <div className="space-y-1.5">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">Chapter Summary</h3>
            <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              {chapter.detailedNotes}
            </p>
          </div>
          <div className="space-y-2 pt-3 border-t border-slate-100 dark:border-slate-800">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              High-Yield Exam Points
            </h4>
            {chapter.quickRevisionBullets.map((b, i) => (
              <div key={i} className="text-xs sm:text-[13px] text-slate-700 dark:text-slate-300 flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-amber-600 mt-0.5 shrink-0" />
                <span>{b}</span>
              </div>
            ))}
          </div>
          <div className="rounded-xl bg-rose-50 dark:bg-rose-950/35 border border-rose-200 dark:border-rose-900/60 p-3.5 text-xs text-rose-900 dark:text-rose-200">
            <strong>Common Board Mistake:</strong> {chapter.commonMistakes[0]}
          </div>
        </div>
      )}
    </div>
  );
}
