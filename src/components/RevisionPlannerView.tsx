import { useMemo, useState } from 'react';
import { Calendar, CheckCircle2, Layers, Plus, Printer, RotateCw, Shuffle, Trash2 } from 'lucide-react';
import { NCERT_CHAPTERS } from '../data/ncertCurriculum';
import { SUBJECT_MAP } from '../data/subjectsAndDatesheet';
import { getSubjectTheme } from '../utils/subjectTheme';
import { MathContent } from './MathContent';
import type { PersonalNote, StudentProfile, SubjectId } from '../types/boardmate';

interface RevisionPlannerViewProps {
  profile: StudentProfile;
  personalNotes: PersonalNote[];
  onSavePersonalNote: (note: Omit<PersonalNote, 'id' | 'uid' | 'createdAtMs'>) => void;
  onUpdateNoteInterval: (id: string, intervalDays: number) => void;
  onDeletePersonalNote: (id: string) => void;
  onRecordQuizAttempt: (correct: number, total: number) => void;
}

const CONFIDENCE_KEY = 'boardmate10_flashcard_conf_v1';

const PHASE_STYLES = [
  { strip: 'bg-blue-600', accent: 'text-blue-700 dark:text-blue-400' },
  { strip: 'bg-amber-500', accent: 'text-amber-700 dark:text-amber-400' },
  { strip: 'bg-emerald-600', accent: 'text-emerald-700 dark:text-emerald-400' },
  { strip: 'bg-rose-600', accent: 'text-rose-700 dark:text-rose-400' },
];

export function RevisionPlannerView({
  profile,
  personalNotes,
  onSavePersonalNote,
  onUpdateNoteInterval,
  onDeletePersonalNote,
  onRecordQuizAttempt,
}: RevisionPlannerViewProps) {
  const [subTab, setSubTab] = useState<'planner' | 'flashcards' | 'formulas' | 'rapid-mcq' | 'my-notes'>('planner');
  const [selectedSubject, setSelectedSubject] = useState<SubjectId>(profile.selectedSubjects[0] ?? 'maths-std');
  const [flashSubjectFilter, setFlashSubjectFilter] = useState<'all' | SubjectId>('all');
  const [flashShuffleSeed, setFlashShuffleSeed] = useState(0);
  const [flashIndex, setFlashIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [confidenceMap, setConfidenceMap] = useState<Record<string, 'again' | 'hard' | 'easy'>>(() => {
    try {
      const raw = localStorage.getItem(CONFIDENCE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  });

  // Rapid daily MCQ state
  const [mcqSubjectFilter, setMcqSubjectFilter] = useState<'all' | SubjectId>('all');
  const [mcqSeed, setMcqSeed] = useState(0);
  const [mcqAnswers, setMcqAnswers] = useState<Record<string, number>>({});
  const [mcqSubmitted, setMcqSubmitted] = useState(false);

  // Personal note form
  const [noteTitle, setNoteTitle] = useState('');
  const [noteChapter, setNoteChapter] = useState('');
  const [noteBody, setNoteBody] = useState('');

  const availableChapters = useMemo(
    () => NCERT_CHAPTERS.filter((c) => profile.selectedSubjects.includes(c.subjectId)),
    [profile.selectedSubjects]
  );

  const pendingChapters = useMemo(
    () => availableChapters.filter((c) => !profile.completedChapters.includes(c.id)),
    [availableChapters, profile.completedChapters]
  );

  const sprintSchedule = useMemo(() => {
    const totalDays = Math.max(7, profile.sprintDays);
    const p1Days = Math.max(2, Math.round(totalDays * 0.35));
    const p2Days = Math.max(2, Math.round(totalDays * 0.3));
    const p3Days = Math.max(2, Math.round(totalDays * 0.2));
    const pendingPreview = pendingChapters.slice(0, 6).map((c) => c.title);

    return [
      {
        phase: 'Phase 1 · Syllabus Coverage',
        days: `Days 1–${p1Days}`,
        hoursPerDay: `${profile.dailyStudyHours} hrs/day`,
        focus: pendingPreview.length
          ? `Complete pending NCERT chapters & textbook exercises: ${pendingPreview.join(', ')}.`
          : 'All selected NCERT chapters marked complete — use Phase 1 for deep competency examples.',
        action: 'Read NCERT Detailed Notes + solve Back Exercise questions.',
      },
      {
        phase: 'Phase 2 · Intensive Practice',
        days: `Days ${p1Days + 1}–${p1Days + p2Days}`,
        hoursPerDay: `${profile.dailyStudyHours} hrs/day`,
        focus: 'Chapter-wise timed tests, 2023–26 PYQs, Assertion-Reason, and Mistake Book drills.',
        action: 'Attempt 20 competency questions daily and log mistakes.',
      },
      {
        phase: 'Phase 3 · Full-Length Papers',
        days: `Days ${p1Days + p2Days + 1}–${p1Days + p2Days + p3Days}`,
        hoursPerDay: `${Math.min(12, profile.dailyStudyHours + 1)} hrs/day`,
        focus: 'Write 3-hour timed AI Board Simulator & Official SQP papers from 10:30 AM – 1:30 PM.',
        action: 'Self-grade strictly against step-wise CBSE Marking Scheme.',
      },
      {
        phase: 'Phase 4 · Final Revision',
        days: `Days ${p1Days + p2Days + p3Days + 1}–${totalDays}`,
        hoursPerDay: `${profile.dailyStudyHours} hrs/day`,
        focus: 'One-page formula sheets, SST 5-mark India Map Lab, Science diagrams, English formats & Mistake Book.',
        action: 'Zero new heavy topics — consolidate accuracy and speed.',
      },
    ];
  }, [profile.sprintDays, profile.dailyStudyHours, pendingChapters]);

  const flashcards = useMemo(() => {
    const base = availableChapters
      .filter((c) => flashSubjectFilter === 'all' || c.subjectId === flashSubjectFilter)
      .flatMap((c) =>
        c.keyDefinitions.map((def, i) => ({
          id: `${c.id}-fc-${i}`,
          subjectId: c.subjectId,
          subject: SUBJECT_MAP[c.subjectId]?.shortName ?? c.subjectId,
          chapter: `${c.number}: ${c.title}`,
          front: `Key Concept from ${c.title} (${SUBJECT_MAP[c.subjectId]?.shortName})`,
          back: def,
        }))
      );
    if (flashShuffleSeed === 0) return base;
    return [...base].sort((a, b) => {
      const ha = (a.id.charCodeAt(0) * 31 + flashShuffleSeed * 17 + a.id.length) % 97;
      const hb = (b.id.charCodeAt(0) * 31 + flashShuffleSeed * 17 + b.id.length) % 97;
      return ha - hb;
    });
  }, [availableChapters, flashSubjectFilter, flashShuffleSeed]);

  const currentCard = flashcards[flashIndex % Math.max(1, flashcards.length)];
  const masteredFlashCount = useMemo(
    () => flashcards.filter((fc) => confidenceMap[fc.id] === 'easy').length,
    [flashcards, confidenceMap]
  );

  const handleConfidence = (cardId: string, level: 'again' | 'hard' | 'easy') => {
    setConfidenceMap((prev) => {
      const next = { ...prev, [cardId]: level };
      try {
        localStorage.setItem(CONFIDENCE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage error
      }
      return next;
    });
    setFlipped(false);
    setFlashIndex((i) => (i + 1) % Math.max(1, flashcards.length));
  };

  const rapidQuestions = useMemo(() => {
    const pool = availableChapters
      .filter((c) => mcqSubjectFilter === 'all' || c.subjectId === mcqSubjectFilter)
      .flatMap((c) => c.mcqs.map((m) => ({ ...m, chapter: c.title, subject: SUBJECT_MAP[c.subjectId]?.shortName, subjectId: c.subjectId })));
    if (mcqSeed === 0) return pool.slice(0, 5);
    return [...pool]
      .sort((a, b) => ((a.id.length * 13 + mcqSeed * 29 + a.id.charCodeAt(a.id.length - 1)) % 101) - ((b.id.length * 13 + mcqSeed * 29 + b.id.charCodeAt(b.id.length - 1)) % 101))
      .slice(0, 5);
  }, [availableChapters, mcqSubjectFilter, mcqSeed]);

  const rapidScore = useMemo(
    () => rapidQuestions.reduce((acc, q) => acc + (mcqAnswers[q.id] === q.correctIndex ? 1 : 0), 0),
    [rapidQuestions, mcqAnswers]
  );

  const handleSubmitRapidQuiz = () => {
    setMcqSubmitted(true);
    onRecordQuizAttempt(rapidScore, rapidQuestions.length);
  };

  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteTitle.trim() || !noteBody.trim()) return;
    onSavePersonalNote({
      subject: SUBJECT_MAP[selectedSubject]?.shortName ?? 'General',
      chapter: noteChapter.trim() || 'General Revision',
      title: noteTitle.trim(),
      content: noteBody.trim(),
      intervalDays: 1,
    });
    setNoteTitle('');
    setNoteChapter('');
    setNoteBody('');
  };

  return (
    <div className="space-y-6 animate-panel-in">
      <div className="rounded-2xl border border-amber-200/80 dark:border-amber-900/60 bg-gradient-to-r from-amber-500/12 via-blue-500/8 to-transparent dark:from-amber-950/40 dark:via-blue-950/30 p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl md:text-2xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <Calendar className="w-6 h-6 text-amber-600 dark:text-amber-400" />
            45-Day Sprint Planner &amp; Revision
          </h1>
          <p className="text-xs md:text-sm text-slate-600 dark:text-slate-300 mt-1">
            {profile.sprintDays}-day roadmap ({profile.dailyStudyHours} hrs/day), confidence flashcards, formula sheets &amp; daily MCQs.
          </p>
        </div>

        <button
          type="button"
          onClick={() => window.print()}
          className="no-print min-h-[38px] px-3.5 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
        >
          <Printer className="w-3.5 h-3.5" /> Print Plan
        </button>
      </div>

      {/* Sub-navigation */}
      <div className="no-print flex gap-1.5 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl overflow-x-auto no-scrollbar">
        {[
          { id: 'planner', label: 'Sprint Planner' },
          { id: 'flashcards', label: 'Flashcards' },
          { id: 'formulas', label: 'Formulas' },
          { id: 'rapid-mcq', label: 'Daily 5-MCQ' },
          { id: 'my-notes', label: 'My Notes' },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setSubTab(tab.id as typeof subTab)}
            className={`min-h-[38px] px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
              subTab === tab.id
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {subTab === 'planner' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {sprintSchedule.map((item, idx) => {
            const st = PHASE_STYLES[idx % PHASE_STYLES.length];
            return (
              <div
                key={item.phase}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden"
              >
                <div className={`h-1.5 w-full ${st.strip}`} />
                <div className="p-5 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                      <Calendar className={`w-4 h-4 ${st.accent}`} />
                      {item.phase}
                    </h2>
                    <span className="text-xs font-mono-num font-semibold text-slate-500 dark:text-slate-400">
                      {item.days} · {item.hoursPerDay}
                    </span>
                  </div>
                  <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">{item.focus}</p>
                  <div className={`text-xs font-semibold pt-1 ${st.accent}`}>
                    Action: {item.action}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {subTab === 'flashcards' && (
        <div className="max-w-2xl mx-auto space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <select
              value={flashSubjectFilter}
              onChange={(e) => {
                setFlashSubjectFilter(e.target.value as 'all' | SubjectId);
                setFlashIndex(0);
                setFlipped(false);
              }}
              className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium"
            >
              <option value="all">All Selected Subjects</option>
              {profile.selectedSubjects.map((id) => (
                <option key={id} value={id}>{SUBJECT_MAP[id]?.name}</option>
              ))}
            </select>
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono-num text-emerald-700 dark:text-emerald-400 font-semibold">
                {masteredFlashCount}/{flashcards.length} Easy
              </span>
              <button
                type="button"
                onClick={() => {
                  setFlashShuffleSeed((s) => s + 1);
                  setFlashIndex(0);
                  setFlipped(false);
                }}
                className="min-h-[36px] px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold inline-flex items-center gap-1"
              >
                <Shuffle className="w-3.5 h-3.5" /> Shuffle
              </button>
            </div>
          </div>

          {currentCard && (
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                <span className={`font-bold ${getSubjectTheme(currentCard.subjectId).textClass}`}>
                  Card {(flashIndex % flashcards.length) + 1} of {flashcards.length} · {currentCard.subject}
                </span>
                <span className="truncate max-w-[220px]">{currentCard.chapter}</span>
              </div>

              <button
                type="button"
                onClick={() => setFlipped((f) => !f)}
                className="w-full min-h-52 rounded-2xl border-2 border-dashed border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 p-6 flex flex-col justify-center items-center text-center transition-colors hover:border-[#2563EB]"
              >
                <div className="text-xs font-semibold text-[#2563EB] dark:text-blue-400 mb-2">
                  {flipped ? 'NCERT Definition & Answer' : 'Tap card to reveal answer'}
                </div>
                <MathContent content={flipped ? currentCard.back : currentCard.front} className="text-center text-base" />
              </button>

              {flipped ? (
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => handleConfidence(currentCard.id, 'again')}
                    className="min-h-[42px] rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs font-bold hover:bg-rose-100"
                  >
                    Again
                  </button>
                  <button
                    type="button"
                    onClick={() => handleConfidence(currentCard.id, 'hard')}
                    className="min-h-[42px] rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-300 text-xs font-bold hover:bg-amber-100"
                  >
                    Good
                  </button>
                  <button
                    type="button"
                    onClick={() => handleConfidence(currentCard.id, 'easy')}
                    className="min-h-[42px] rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold"
                  >
                    Easy ✓
                  </button>
                </div>
              ) : (
                <div className="flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => setFlashIndex((i) => (i - 1 + flashcards.length) % flashcards.length)}
                    className="min-h-[40px] px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold"
                  >
                    Previous
                  </button>
                  <button
                    type="button"
                    onClick={() => setFlipped(true)}
                    className="min-h-[40px] px-4 py-2 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white text-xs font-semibold inline-flex items-center gap-1.5"
                  >
                    <RotateCw className="w-3.5 h-3.5" /> Flip Answer
                  </button>
                  <button
                    type="button"
                    onClick={() => setFlashIndex((i) => (i + 1) % flashcards.length)}
                    className="min-h-[40px] px-4 py-2 rounded-xl bg-[#0F2942] text-white text-xs font-semibold"
                  >
                    Next
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {subTab === 'formulas' && (
        <div className="space-y-4">
          <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
            {profile.selectedSubjects.map((id) => {
              const t = getSubjectTheme(id);
              const active = selectedSubject === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setSelectedSubject(id)}
                  className={`min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-semibold border whitespace-nowrap shrink-0 ${
                    active
                      ? `${t.stripClass} text-white border-transparent`
                      : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  {SUBJECT_MAP[id]?.shortName}
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {NCERT_CHAPTERS.filter((c) => c.subjectId === selectedSubject).map((ch) => {
              const t = getSubjectTheme(ch.subjectId);
              return (
                <div
                  key={ch.id}
                  className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden"
                >
                  <div className={`h-1 ${t.stripClass}`} />
                  <div className="p-4 space-y-2">
                    <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 font-mono-num">
                      <span>{ch.number}</span>
                      <span>{ch.weightage}</span>
                    </div>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">{ch.title}</h3>
                    <ul className="space-y-1.5 text-xs text-slate-700 dark:text-slate-300">
                      {ch.keyFormulasOrDates.map((f, idx) => (
                        <li key={idx} className="bg-slate-50 dark:bg-slate-800/70 rounded-lg px-2.5 py-1.5">
                          <MathContent content={f} />
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {subTab === 'rapid-mcq' && (
        <div className="max-w-3xl space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <select
              value={mcqSubjectFilter}
              onChange={(e) => {
                setMcqSubjectFilter(e.target.value as 'all' | SubjectId);
                setMcqAnswers({});
                setMcqSubmitted(false);
              }}
              className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium"
            >
              <option value="all">Mixed Subjects (Daily 5)</option>
              {profile.selectedSubjects.map((id) => (
                <option key={id} value={id}>{SUBJECT_MAP[id]?.name}</option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => {
                setMcqSeed((s) => s + 1);
                setMcqAnswers({});
                setMcqSubmitted(false);
              }}
              className="min-h-[38px] px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold inline-flex items-center gap-1"
            >
              <Shuffle className="w-3.5 h-3.5" /> New 5 Questions
            </button>
          </div>

          {mcqSubmitted && (
            <div className={`rounded-2xl border p-4 flex items-center justify-between ${
              rapidScore >= 4
                ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200'
                : 'bg-amber-50 dark:bg-amber-950/40 border-amber-300 dark:border-amber-800 text-amber-900 dark:text-amber-200'
            }`}>
              <div className="text-sm font-bold">Daily Sprint Result</div>
              <div className="text-xl font-extrabold font-mono-num">
                {rapidScore}/{rapidQuestions.length}
              </div>
            </div>
          )}

          {rapidQuestions.map((q, idx) => (
            <div
              key={q.id}
              className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3"
            >
              <div className="text-xs text-slate-500 dark:text-slate-400">
                Q{idx + 1} · <strong className={getSubjectTheme(q.subjectId).textClass}>{q.subject}</strong> · {q.chapter}
              </div>
              <MathContent content={q.question} className="font-medium text-slate-900 dark:text-white" />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {q.options.map((opt, oIdx) => {
                  const chosen = mcqAnswers[q.id] === oIdx;
                  const isCorrect = oIdx === q.correctIndex;
                  let cls = 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200';
                  if (mcqSubmitted) {
                    if (isCorrect) cls = 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-200';
                    else if (chosen) cls = 'border-rose-500 bg-rose-50 dark:bg-rose-950/40 text-rose-800 dark:text-rose-200';
                  } else if (chosen) {
                    cls = 'border-[#2563EB] bg-blue-50 dark:bg-blue-950/40 text-blue-800 dark:text-blue-200';
                  }
                  return (
                    <button
                      key={oIdx}
                      type="button"
                      disabled={mcqSubmitted}
                      onClick={() => setMcqAnswers((prev) => ({ ...prev, [q.id]: oIdx }))}
                      className={`text-left px-3 py-2.5 rounded-xl border text-xs transition-colors ${cls}`}
                    >
                      <MathContent content={opt} />
                    </button>
                  );
                })}
              </div>
              {mcqSubmitted && (
                <div className="text-xs text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-800/50 rounded-lg p-3">
                  <span className="font-semibold">Explanation: </span>
                  <MathContent content={q.explanation} className="inline" />
                </div>
              )}
            </div>
          ))}

          <div className="flex items-center gap-3">
            {!mcqSubmitted ? (
              <button
                type="button"
                onClick={handleSubmitRapidQuiz}
                className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white text-sm font-semibold inline-flex items-center gap-2"
              >
                <CheckCircle2 className="w-4 h-4" /> Submit Daily 5-MCQ
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setMcqAnswers({});
                  setMcqSubmitted(false);
                }}
                className="min-h-[44px] px-5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-semibold"
              >
                Retry Same Set
              </button>
            )}
          </div>
        </div>
      )}

      {subTab === 'my-notes' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form
            onSubmit={handleAddNote}
            className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3 h-fit"
          >
            <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Layers className="w-4 h-4 text-[#2563EB]" />
              Save Personal Revision Note
            </h2>
            <select
              value={selectedSubject}
              onChange={(e) => setSelectedSubject(e.target.value as SubjectId)}
              className="w-full text-sm px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
            >
              {profile.selectedSubjects.map((id) => (
                <option key={id} value={id}>
                  {SUBJECT_MAP[id]?.name}
                </option>
              ))}
            </select>
            <input
              type="text"
              placeholder="Chapter name (e.g., Triangles)"
              value={noteChapter}
              onChange={(e) => setNoteChapter(e.target.value)}
              className="w-full text-sm px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
            />
            <input
              type="text"
              placeholder="Note title (e.g., BPT Proof Steps)"
              value={noteTitle}
              onChange={(e) => setNoteTitle(e.target.value)}
              required
              className="w-full text-sm px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
            />
            <textarea
              rows={5}
              placeholder="Write formulas, mnemonics, or key NCERT points..."
              value={noteBody}
              onChange={(e) => setNoteBody(e.target.value)}
              required
              className="w-full text-sm px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
            />
            <button
              type="submit"
              className="w-full min-h-[42px] py-2.5 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white text-sm font-semibold inline-flex items-center justify-center gap-1.5"
            >
              <Plus className="w-4 h-4" /> Save Note
            </button>
          </form>

          <div className="lg:col-span-7 space-y-3">
            {personalNotes.length === 0 ? (
              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 text-center text-sm text-slate-500">
                No personal notes saved yet. Add formulas or spaced-repetition notes on the left.
              </div>
            ) : (
              personalNotes.map((n) => (
                <div
                  key={n.id}
                  className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="text-xs text-slate-500">
                        <strong className={getSubjectTheme(n.subject).textClass}>{n.subject}</strong> · {n.chapter} · Review every {n.intervalDays}d
                      </div>
                      <h3 className="text-sm font-bold text-slate-900 dark:text-white">{n.title}</h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => onDeletePersonalNote(n.id)}
                      aria-label="Delete note"
                      className="text-slate-400 hover:text-rose-600 p-1.5 rounded-lg"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <MathContent content={n.content} />
                  <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
                    <span className="text-slate-500">Spaced repetition:</span>
                    {[1, 3, 7, 14].map((d) => (
                      <button
                        key={d}
                        type="button"
                        onClick={() => onUpdateNoteInterval(n.id, d)}
                        className={`px-2.5 py-1 rounded-lg border font-medium ${
                          n.intervalDays === d
                            ? 'bg-[#2563EB] text-white border-[#2563EB]'
                            : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        {d}d
                      </button>
                    ))}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
