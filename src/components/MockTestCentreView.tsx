import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AlertCircle, CheckCircle2, ClipboardCheck, Clock, Flag, Play, RotateCcw, Sparkles } from 'lucide-react';
import { NCERT_CHAPTERS } from '../data/ncertCurriculum';
import { PYQ_BANK } from '../data/pyqsAndSqps';
import { SUBJECT_CONFIGS, SUBJECT_MAP } from '../data/subjectsAndDatesheet';
import { getSubjectTheme } from '../utils/subjectTheme';
import { MathContent } from './MathContent';
import type { MistakeCategory, MockAttempt, StudentProfile, SubjectId } from '../types/boardmate';

interface MockQuestion {
  id: string;
  qNo: number;
  type: 'MCQ' | 'Subjective';
  marks: number;
  chapter: string;
  question: string;
  options?: string[];
  correctIndex?: number;
  markingPoints: string;
}

interface SavedMockDraft {
  subjectId: SubjectId;
  mode: 'full' | 'mcq-sprint';
  mcqResponses: Record<string, number>;
  subjResponses: Record<string, string>;
  flaggedIds: string[];
  secondsRemaining: number;
}

interface MockTestCentreViewProps {
  profile: StudentProfile;
  mockAttempts: MockAttempt[];
  onSaveAttempt: (attempt: Omit<MockAttempt, 'id' | 'uid' | 'createdAtMs'>) => void;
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

const RESUME_KEY = 'boardmate10_mock_resume_v1';

export function MockTestCentreView({
  profile,
  mockAttempts,
  onSaveAttempt,
  onAddMistake,
  onToast,
}: MockTestCentreViewProps) {
  const [selectedSubject, setSelectedSubject] = useState<SubjectId>(profile.selectedSubjects[0] ?? 'maths-std');
  const [testMode, setTestMode] = useState<'full' | 'mcq-sprint'>('full');
  const [mockStarted, setMockStarted] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [mcqResponses, setMcqResponses] = useState<Record<string, number>>({});
  const [subjResponses, setSubjResponses] = useState<Record<string, string>>({});
  const [flaggedIds, setFlaggedIds] = useState<string[]>([]);
  const [secondsRemaining, setSecondsRemaining] = useState(180 * 60);
  const [savedDraft, setSavedDraft] = useState<SavedMockDraft | null>(null);
  const [aiFeedback, setAiFeedback] = useState<Record<string, { indicativeMarks: number; feedback: string }>>({});
  const [aiEvalNotice, setAiEvalNotice] = useState('');
  const [evaluatingAi, setEvaluatingAi] = useState(false);
  const [lastResult, setLastResult] = useState<{ correct: number; wrong: number; unattempted: number; score: number; maxScore: number } | null>(null);

  const subjectCfg = SUBJECT_MAP[selectedSubject] ?? SUBJECT_CONFIGS[0];
  const subjectTheme = getSubjectTheme(selectedSubject);

  const questions: MockQuestion[] = useMemo(() => {
    const chList = NCERT_CHAPTERS.filter((c) => c.subjectId === selectedSubject);
    const mcqDeck: MockQuestion[] = chList.flatMap((ch) =>
      ch.mcqs.map((m) => ({
        id: m.id,
        qNo: 0,
        type: 'MCQ' as const,
        marks: 1,
        chapter: ch.title,
        question: m.question,
        options: m.options,
        correctIndex: m.correctIndex,
        markingPoints: m.explanation,
      }))
    );

    if (testMode === 'mcq-sprint') {
      return mcqDeck.map((q, idx) => ({ ...q, qNo: idx + 1 }));
    }

    const pyqDeck: MockQuestion[] = PYQ_BANK.filter((p) => p.subjectId === selectedSubject).map((p) => ({
      id: p.id,
      qNo: 0,
      type: 'Subjective' as const,
      marks: p.marks,
      chapter: p.chapter,
      question: `${p.question} [${p.marks} Marks · ${p.source}]`,
      markingPoints: p.markingSchemePoints.join(' | '),
    }));

    const subjFallbacks: MockQuestion[] = chList.slice(0, 3).map((ch) => ({
      id: `subj-${ch.id}`,
      qNo: 0,
      type: 'Subjective' as const,
      marks: 3,
      chapter: ch.title,
      question: ch.ncertExerciseHighlights[0]?.q || `Explain the core CBSE concept of ${ch.title}.`,
      markingPoints: ch.ncertExerciseHighlights[0]?.a || ch.quickRevisionBullets.join(' '),
    }));

    return [...mcqDeck, ...pyqDeck, ...subjFallbacks].map((q, idx) => ({ ...q, qNo: idx + 1 }));
  }, [selectedSubject, testMode]);

  // Check for saved draft explicitly (do not silently overwrite state)
  useEffect(() => {
    try {
      const raw = localStorage.getItem(RESUME_KEY);
      if (!raw) {
        setSavedDraft(null);
        return;
      }
      const parsed = JSON.parse(raw) as SavedMockDraft;
      if (parsed && parsed.subjectId && parsed.secondsRemaining > 0) {
        setSavedDraft(parsed);
      }
    } catch {
      setSavedDraft(null);
    }
  }, [mockStarted]);

  const handleSubmitMock = useCallback(async () => {
    if (submitted) return;
    setSubmitted(true);
    localStorage.removeItem(RESUME_KEY);
    setSavedDraft(null);

    let correctCount = 0;
    let incorrectCount = 0;
    let unattemptedCount = 0;
    let score = 0;
    let maxScore = 0;
    const weakSet = new Set<string>();

    questions.forEach((q) => {
      maxScore += q.marks;
      if (q.type === 'MCQ') {
        const chosen = mcqResponses[q.id];
        if (chosen === undefined) {
          unattemptedCount += 1;
        } else if (chosen === q.correctIndex) {
          correctCount += 1;
          score += q.marks;
        } else {
          incorrectCount += 1;
          weakSet.add(q.chapter);
          onAddMistake({
            subject: subjectCfg.shortName,
            chapter: q.chapter,
            question: q.question,
            attemptedAnswer: q.options?.[chosen] ?? 'Option ' + (chosen + 1),
            correctAnswer: q.options?.[q.correctIndex ?? 0] ?? '',
            category: 'Conceptual mistake',
            explanation: q.markingPoints,
          });
        }
      } else {
        const text = (subjResponses[q.id] || '').trim();
        if (!text) unattemptedCount += 1;
      }
    });

    const mcqTotal = questions.filter((q) => q.type === 'MCQ').length;
    const accuracy = mcqTotal > 0 ? Math.round((correctCount / Math.max(1, correctCount + incorrectCount)) * 100) : 0;
    const targetDuration = testMode === 'mcq-sprint' ? 20 * 60 : subjectCfg.durationMinutes * 60;
    const elapsed = Math.max(30, targetDuration - secondsRemaining);

    setAiEvalNotice('');
    const writtenSubj = questions.filter(
      (q) => q.type === 'Subjective' && (subjResponses[q.id] || '').trim().length > 5
    );
    let subjScoreTotal = 0;
    if (writtenSubj.length > 0) {
      setEvaluatingAi(true);
      try {
        const res = await fetch('/api/ai/evaluate-mock', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            subject: subjectCfg.name,
            answers: writtenSubj.map((q) => ({
              qNo: String(q.qNo),
              question: q.question,
              maxMarks: q.marks,
              markingPoints: q.markingPoints,
              studentAnswer: subjResponses[q.id],
            })),
          }),
        });
        const data = await res.json().catch(() => ({}));
        if (res.ok && Array.isArray(data.evaluations)) {
          const map: Record<string, { indicativeMarks: number; feedback: string }> = {};
          data.evaluations.forEach((ev: { qNo: string; indicativeMarks: number; feedback: string }) => {
            map[ev.qNo] = { indicativeMarks: ev.indicativeMarks, feedback: ev.feedback };
            subjScoreTotal += Number(ev.indicativeMarks || 0);
          });
          setAiFeedback(map);
        } else {
          setAiEvalNotice(
            data.message ||
              (res.status === 503
                ? 'Indicative AI grading requires GEMINI_API_KEY in Settings > Secrets. Compare directly against Official Marking Points below.'
                : 'AI subjective grading unavailable; use Official Marking Points below.')
          );
        }
      } catch {
        setAiEvalNotice('Could not reach AI grader. Use the Official / NCERT Marking Points below.');
      } finally {
        setEvaluatingAi(false);
      }
    }

    const finalScore = Math.min(maxScore, Math.round(score + subjScoreTotal));
    setLastResult({ correct: correctCount, wrong: incorrectCount, unattempted: unattemptedCount, score: finalScore, maxScore });

    onSaveAttempt({
      title: `${subjectCfg.shortName} ${testMode === 'mcq-sprint' ? 'MCQ Sprint' : 'Timed Mock'}`,
      subject: subjectCfg.shortName,
      score: finalScore,
      maxScore,
      accuracy,
      timeSpentSeconds: elapsed,
      correctCount,
      incorrectCount,
      unattemptedCount,
      weakChapters: Array.from(weakSet),
    });

    onToast('Mock submitted! Wrong MCQs automatically logged in your Mistake Book.', 'success');
  }, [submitted, questions, mcqResponses, subjResponses, subjectCfg, testMode, secondsRemaining, onAddMistake, onSaveAttempt, onToast]);

  // Ref keeps latest submit handler so timer expiry always records score & mistakes cleanly
  const submitRef = useRef(handleSubmitMock);
  useEffect(() => {
    submitRef.current = handleSubmitMock;
  }, [handleSubmitMock]);

  useEffect(() => {
    if (!mockStarted || submitted) return;
    const timer = window.setInterval(() => {
      setSecondsRemaining((s) => {
        if (s <= 1) {
          onToast('Time up! Auto-submitting and saving your mock score...', 'warning');
          window.setTimeout(() => void submitRef.current(), 0);
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [mockStarted, submitted, onToast]);

  const handleSaveResume = () => {
    const draft: SavedMockDraft = {
      subjectId: selectedSubject,
      mode: testMode,
      mcqResponses,
      subjResponses,
      flaggedIds,
      secondsRemaining,
    };
    localStorage.setItem(RESUME_KEY, JSON.stringify(draft));
    setSavedDraft(draft);
    onToast('Mock progress saved! You can resume anytime.', 'success');
  };

  const handleResumeDraft = () => {
    if (!savedDraft) return;
    setSelectedSubject(savedDraft.subjectId);
    setTestMode(savedDraft.mode || 'full');
    setMcqResponses(savedDraft.mcqResponses || {});
    setSubjResponses(savedDraft.subjResponses || {});
    setFlaggedIds(savedDraft.flaggedIds || []);
    setSecondsRemaining(savedDraft.secondsRemaining);
    setSubmitted(false);
    setLastResult(null);
    setCurrentIdx(0);
    setMockStarted(true);
    onToast('Resumed your saved mock draft.', 'info');
  };

  const formatTime = (s: number) => {
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const sec = s % 60;
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
  };

  const currentQ = questions[currentIdx];
  const answeredCount = questions.filter((q) =>
    q.type === 'MCQ' ? mcqResponses[q.id] !== undefined : Boolean((subjResponses[q.id] || '').trim())
  ).length;
  const durationMins = testMode === 'mcq-sprint' ? 20 : subjectCfg.durationMinutes;

  return (
    <div className="space-y-6 animate-panel-in">
      <div className="rounded-2xl border border-cyan-200/80 dark:border-cyan-900/60 bg-gradient-to-r from-cyan-600/10 via-blue-600/10 to-transparent dark:from-cyan-950/45 dark:via-blue-950/35 p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl md:text-2xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <ClipboardCheck className="w-6 h-6 text-cyan-600 dark:text-cyan-400" />
            Mock Test Centre
          </h1>
          <p className="text-xs md:text-sm text-slate-600 dark:text-slate-300 mt-1">
            Timed board exam simulator with question palette, auto-submit scoring, MCQ sprints &amp; mistake auto-logging.
          </p>
        </div>

        {!mockStarted && (
          <div className="flex flex-wrap items-center gap-2.5">
            <select
              value={selectedSubject}
              onChange={(e) => setSelectedSubject(e.target.value as SubjectId)}
              className="min-h-[42px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs sm:text-sm font-medium"
            >
              {profile.selectedSubjects.map((id) => (
                <option key={id} value={id}>
                  {SUBJECT_MAP[id]?.name} ({SUBJECT_MAP[id]?.code})
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => {
                setSecondsRemaining(durationMins * 60);
                setMockStarted(true);
                setSubmitted(false);
                setLastResult(null);
                setMcqResponses({});
                setSubjResponses({});
                setFlaggedIds([]);
                setCurrentIdx(0);
              }}
              className="min-h-[42px] px-5 py-2 rounded-xl bg-[#0F2942] hover:bg-[#173B5E] dark:bg-[#2563EB] dark:hover:bg-blue-700 text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-2 whitespace-nowrap"
            >
              <Play className="w-4 h-4" /> Start {durationMins}m {testMode === 'mcq-sprint' ? 'Sprint' : 'Mock'}
            </button>
          </div>
        )}
      </div>

      {/* Explicit Resume Saved Draft Banner */}
      {!mockStarted && savedDraft && (
        <div className="rounded-2xl border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/35 p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs">
            <div className="font-bold text-amber-900 dark:text-amber-200">
              Saved Draft Available: {SUBJECT_MAP[savedDraft.subjectId]?.shortName}
            </div>
            <div className="text-amber-800/80 dark:text-amber-300/80 font-mono-num mt-0.5">
              Time left: {formatTime(savedDraft.secondsRemaining)} · {Object.keys(savedDraft.mcqResponses || {}).length} MCQs saved
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleResumeDraft}
              className="min-h-[38px] px-3.5 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold"
            >
              Resume Draft
            </button>
            <button
              type="button"
              onClick={() => {
                localStorage.removeItem(RESUME_KEY);
                setSavedDraft(null);
              }}
              className="min-h-[38px] px-3 py-1.5 rounded-lg border border-amber-300 dark:border-amber-700 text-xs font-medium"
            >
              Discard
            </button>
          </div>
        </div>
      )}

      {!mockStarted ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
            <div className={`h-1.5 ${subjectTheme.stripClass}`} />
            <div className="p-5 sm:p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  {subjectCfg.name} ({subjectCfg.code})
                </h2>
                <div className="flex p-1 bg-slate-100 dark:bg-slate-800 rounded-xl text-xs">
                  <button
                    type="button"
                    onClick={() => setTestMode('full')}
                    className={`px-3 py-1 rounded-lg font-semibold ${testMode === 'full' ? 'bg-white dark:bg-slate-900 shadow-sm' : 'text-slate-500'}`}
                  >
                    Full Mock
                  </button>
                  <button
                    type="button"
                    onClick={() => setTestMode('mcq-sprint')}
                    className={`px-3 py-1 rounded-lg font-semibold ${testMode === 'mcq-sprint' ? 'bg-white dark:bg-slate-900 shadow-sm' : 'text-slate-500'}`}
                  >
                    20m MCQ Sprint
                  </button>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3 text-center">
                <div className="rounded-xl bg-slate-50 dark:bg-slate-800 p-3">
                  <div className="text-lg font-extrabold font-mono-num">{questions.length}</div>
                  <div className="text-xs text-slate-500">Questions</div>
                </div>
                <div className="rounded-xl bg-slate-50 dark:bg-slate-800 p-3">
                  <div className="text-lg font-extrabold font-mono-num">{durationMins} min</div>
                  <div className="text-xs text-slate-500">Timer</div>
                </div>
                <div className="rounded-xl bg-slate-50 dark:bg-slate-800 p-3">
                  <div className="text-lg font-extrabold font-mono-num">
                    {questions.reduce((acc, q) => acc + q.marks, 0)}M
                  </div>
                  <div className="text-xs text-slate-500">Marks</div>
                </div>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                Objective MCQs are graded automatically and any wrong answers are saved directly to your Mistake Book. Timer expiry automatically submits and records your attempt.
              </p>
            </div>
          </div>

          <div className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-3">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">Recent Mock Attempts</h2>
            {mockAttempts.length === 0 ? (
              <p className="text-xs text-slate-500 py-6 text-center">No completed mocks yet. Start your first test on the left.</p>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {mockAttempts.slice(0, 6).map((m) => (
                  <div key={m.id} className="py-2.5 flex items-center justify-between text-xs">
                    <div>
                      <div className="font-semibold text-slate-800 dark:text-slate-200">{m.title}</div>
                      <div className="text-slate-500 font-mono-num">Accuracy {m.accuracy}%</div>
                    </div>
                    <div className="font-extrabold font-mono-num text-[#2563EB] dark:text-blue-400">
                      {m.score}/{m.maxScore}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {submitted && lastResult && (
            <div className="rounded-2xl border border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 p-4 flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="text-sm font-bold text-emerald-900 dark:text-emerald-200">
                  Mock Completed — Result Summary
                </div>
                <div className="text-xs text-emerald-800 dark:text-emerald-300 font-mono-num mt-0.5">
                  Correct: {lastResult.correct} · Incorrect: {lastResult.wrong} · Unattempted: {lastResult.unattempted}
                </div>
              </div>
              <div className="text-2xl font-extrabold font-mono-num text-emerald-700 dark:text-emerald-300">
                {lastResult.score}/{lastResult.maxScore}
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Question Stage */}
            <div className="lg:col-span-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
                <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Q{currentQ.qNo}/{questions.length} · <strong className={subjectTheme.textClass}>{currentQ.chapter}</strong> · {currentQ.marks}M
                </div>
                <div className="flex items-center gap-2">
                  <span className={`inline-flex items-center gap-1.5 text-sm font-mono-num font-bold ${secondsRemaining < 300 ? 'text-rose-600' : 'text-[#0F2942] dark:text-blue-400'}`}>
                    <Clock className="w-4 h-4" />
                    {formatTime(secondsRemaining)}
                  </span>
                  {!submitted && (
                    <button
                      type="button"
                      onClick={handleSaveResume}
                      className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium"
                    >
                      Save
                    </button>
                  )}
                </div>
              </div>

              <MathContent content={currentQ.question} className="text-base font-medium text-slate-900 dark:text-white" />

              {currentQ.type === 'MCQ' && currentQ.options ? (
                <div className="space-y-2.5">
                  {currentQ.options.map((opt, idx) => {
                    const chosen = mcqResponses[currentQ.id] === idx;
                    const isRight = idx === currentQ.correctIndex;
                    let cls = 'border-slate-200 dark:border-slate-700 hover:border-[#2563EB]';
                    if (submitted) {
                      if (isRight) cls = 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40';
                      else if (chosen) cls = 'border-rose-500 bg-rose-50 dark:bg-rose-950/40';
                    } else if (chosen) {
                      cls = 'border-[#2563EB] bg-blue-50 dark:bg-blue-950/40';
                    }
                    return (
                      <button
                        key={idx}
                        type="button"
                        disabled={submitted}
                        onClick={() => setMcqResponses((prev) => ({ ...prev, [currentQ.id]: idx }))}
                        className={`w-full min-h-[46px] text-left px-4 py-3 rounded-xl border text-sm flex items-center gap-3 transition-colors ${cls}`}
                      >
                        <span className="font-mono-num text-xs font-bold text-slate-500 shrink-0">
                          ({String.fromCharCode(97 + idx)})
                        </span>
                        <MathContent content={opt} />
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-400">
                    <label>Write your Board Answer:</label>
                    <span className="font-mono-num">
                      {(subjResponses[currentQ.id] || '').trim() ? (subjResponses[currentQ.id] || '').trim().split(/\s+/).length : 0} words
                    </span>
                  </div>
                  <textarea
                    rows={6}
                    disabled={submitted}
                    value={subjResponses[currentQ.id] || ''}
                    onChange={(e) => setSubjResponses((prev) => ({ ...prev, [currentQ.id]: e.target.value }))}
                    placeholder="Write step-wise working and key NCERT points..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                  />
                </div>
              )}

              {submitted && (
                <div className="rounded-xl border border-emerald-200 dark:border-emerald-900 bg-emerald-50/70 dark:bg-emerald-950/30 p-4 space-y-2 text-xs">
                  <div className="font-bold text-emerald-800 dark:text-emerald-300">
                    Official / NCERT Marking Points
                  </div>
                  <MathContent content={currentQ.markingPoints} />
                  {aiFeedback[String(currentQ.qNo)] && (
                    <div className="pt-2 border-t border-emerald-200 dark:border-emerald-800 text-slate-700 dark:text-slate-200">
                      <div className="font-semibold flex items-center gap-1">
                        <Sparkles className="w-3.5 h-3.5 text-[#2563EB]" />
                        Indicative AI Review: {aiFeedback[String(currentQ.qNo)].indicativeMarks}/{currentQ.marks}
                      </div>
                      <p className="mt-1">{aiFeedback[String(currentQ.qNo)].feedback}</p>
                    </div>
                  )}
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={currentIdx === 0}
                    onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                    className="min-h-[40px] px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold disabled:opacity-40"
                  >
                    Prev
                  </button>
                  <button
                    type="button"
                    disabled={currentIdx === questions.length - 1}
                    onClick={() => setCurrentIdx((i) => Math.min(questions.length - 1, i + 1))}
                    className="min-h-[40px] px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-semibold disabled:opacity-40"
                  >
                    Next
                  </button>
                  {!submitted && (
                    <button
                      type="button"
                      onClick={() =>
                        setFlaggedIds((prev) =>
                          prev.includes(currentQ.id) ? prev.filter((x) => x !== currentQ.id) : [...prev, currentQ.id]
                        )
                      }
                      className={`min-h-[40px] px-3 py-2 rounded-xl border text-xs font-semibold inline-flex items-center gap-1 ${
                        flaggedIds.includes(currentQ.id)
                          ? 'border-amber-500 bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300'
                          : 'border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      <Flag className="w-3.5 h-3.5" /> Flag
                    </button>
                  )}
                </div>

                {!submitted ? (
                  <button
                    type="button"
                    onClick={() => void handleSubmitMock()}
                    className="min-h-[42px] px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold inline-flex items-center gap-1.5"
                  >
                    <CheckCircle2 className="w-4 h-4" /> Submit Mock
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setMockStarted(false);
                      setSubmitted(false);
                      setLastResult(null);
                      setMcqResponses({});
                      setSubjResponses({});
                      setAiFeedback({});
                      setAiEvalNotice('');
                    }}
                    className="min-h-[42px] px-4 py-2 rounded-xl bg-[#0F2942] text-white text-xs font-semibold inline-flex items-center gap-1.5"
                  >
                    <RotateCcw className="w-3.5 h-3.5" /> New Mock
                  </button>
                )}
              </div>
              {evaluatingAi && (
                <p className="text-xs text-[#2563EB]">Generating indicative AI feedback for your subjective answers...</p>
              )}
              {aiEvalNotice && (
                <div className="rounded-xl border border-amber-200 dark:border-amber-900/60 bg-amber-50/70 dark:bg-amber-950/30 px-3.5 py-2 text-xs text-amber-900 dark:text-amber-200 flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
                  <span>{aiEvalNotice}</span>
                </div>
              )}
            </div>

            {/* Question Palette */}
            <div className="lg:col-span-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4 h-fit">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">Question Palette</h3>
                <span className="text-xs font-mono-num text-slate-500">
                  {answeredCount}/{questions.length} done
                </span>
              </div>
              <div className="grid grid-cols-5 gap-2 text-center text-[11px] font-mono-num pb-2 border-b border-slate-100 dark:border-slate-800">
                <div className="col-span-2 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 py-1.5 text-emerald-700 dark:text-emerald-300 font-semibold">
                  {answeredCount} Ans
                </div>
                <div className="col-span-2 rounded-lg bg-amber-50 dark:bg-amber-950/40 py-1.5 text-amber-700 dark:text-amber-300 font-semibold">
                  {flaggedIds.length} Flag
                </div>
                <div className="rounded-lg bg-slate-100 dark:bg-slate-800 py-1.5 text-slate-600 dark:text-slate-300 font-semibold">
                  {Math.max(0, questions.length - answeredCount)}
                </div>
              </div>
              <div className="grid grid-cols-6 sm:grid-cols-8 lg:grid-cols-5 gap-2">
                {questions.map((q, idx) => {
                  const answered =
                    q.type === 'MCQ'
                      ? mcqResponses[q.id] !== undefined
                      : Boolean((subjResponses[q.id] || '').trim());
                  const flagged = flaggedIds.includes(q.id);
                  let cls = 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300';
                  if (idx === currentIdx) cls = 'border-[#2563EB] bg-[#2563EB] text-white';
                  else if (flagged) cls = 'border-amber-500 bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-200';
                  else if (answered) cls = 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300';

                  return (
                    <button
                      key={q.id}
                      type="button"
                      onClick={() => setCurrentIdx(idx)}
                      className={`min-h-[38px] rounded-lg border text-xs font-mono-num font-bold ${cls}`}
                    >
                      {q.qNo}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
