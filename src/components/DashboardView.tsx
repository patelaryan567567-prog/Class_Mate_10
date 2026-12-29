import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Atom,
  BookOpen,
  Calculator,
  CalendarClock,
  CheckCircle2,
  Circle,
  ClipboardCheck,
  Clock,
  FileText,
  Globe2,
  LayoutGrid,
  PenTool,
  Plus,
  SlidersHorizontal,
  Target,
  Timer,
  Trash2,
  TrendingUp,
} from 'lucide-react';
import {
  CBSE_2027_DATESHEET,
  CBSE_PATTERN_CARDS,
  SUBJECT_CONFIGS,
  SUBJECT_MAP,
} from '../data/subjectsAndDatesheet';
import { NCERT_CHAPTERS } from '../data/ncertCurriculum';
import { daysUntilExam, getSubjectTheme } from '../utils/subjectTheme';
import type {
  MockAttempt,
  NavTabId,
  StudentProfile,
  StudyPhase,
  StudyTarget,
  SubjectId,
} from '../types/boardmate';

interface DashboardViewProps {
  profile: StudentProfile;
  targets: StudyTarget[];
  mockAttempts: MockAttempt[];
  onNavigate: (tab: NavTabId, subjectHint?: SubjectId) => void;
  onUpdateProfile: (patch: Partial<StudentProfile>) => void;
  onAddTarget: (text: string, subject: string, phase: StudyPhase) => void;
  onToggleTarget: (id: string, completed: boolean) => void;
  onDeleteTarget: (id: string) => void;
  onOpenFocusTimer: () => void;
  onOpenQuickMenu: () => void;
}

function getCountdownParts(targetIso: string) {
  const diffMs = Math.max(0, new Date(targetIso).getTime() - Date.now());
  const totalSeconds = Math.floor(diffMs / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const mins = Math.floor((totalSeconds % 3600) / 60);
  const secs = totalSeconds % 60;
  return { days, hours, mins, secs };
}

const PATTERN_ACCENTS = [
  { strip: 'bg-blue-600', soft: 'bg-blue-50 dark:bg-blue-950/45', text: 'text-blue-700 dark:text-blue-300' },
  { strip: 'bg-indigo-600', soft: 'bg-indigo-50 dark:bg-indigo-950/45', text: 'text-indigo-700 dark:text-indigo-300' },
  { strip: 'bg-emerald-600', soft: 'bg-emerald-50 dark:bg-emerald-950/45', text: 'text-emerald-700 dark:text-emerald-300' },
  { strip: 'bg-rose-600', soft: 'bg-rose-50 dark:bg-rose-950/45', text: 'text-rose-700 dark:text-rose-300' },
];

export function DashboardView({
  profile,
  targets,
  mockAttempts,
  onNavigate,
  onUpdateProfile,
  onAddTarget,
  onToggleTarget,
  onDeleteTarget,
  onOpenFocusTimer,
  onOpenQuickMenu,
}: DashboardViewProps) {
  const activeExam = SUBJECT_MAP[profile.selectedExamId] ?? SUBJECT_CONFIGS[0];
  const [countdown, setCountdown] = useState(() => getCountdownParts(activeExam.examDateIso));
  const [newTaskText, setNewTaskText] = useState('');
  const [newTaskSubject, setNewTaskSubject] = useState<string>(activeExam.shortName);
  const [newTaskPhase, setNewTaskPhase] = useState<StudyPhase>('Phase 2');
  const [showConfigPanel, setShowConfigPanel] = useState(false);

  useEffect(() => {
    setCountdown(getCountdownParts(activeExam.examDateIso));
    const timer = window.setInterval(() => {
      setCountdown(getCountdownParts(activeExam.examDateIso));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [activeExam.examDateIso]);

  const activeChapters = useMemo(
    () => NCERT_CHAPTERS.filter((ch) => profile.selectedSubjects.includes(ch.subjectId)),
    [profile.selectedSubjects]
  );

  const completedCount = useMemo(
    () => activeChapters.filter((ch) => profile.completedChapters.includes(ch.id)).length,
    [activeChapters, profile.completedChapters]
  );

  const pendingCount = Math.max(0, activeChapters.length - completedCount);
  const overallPrepPct = activeChapters.length > 0 ? Math.round((completedCount / activeChapters.length) * 100) : 0;

  const accuracyPct =
    profile.questionsAttempted > 0
      ? Math.round((profile.questionsCorrect / profile.questionsAttempted) * 100)
      : 0;

  const targetCompletionPct =
    targets.length > 0
      ? Math.round((targets.filter((t) => t.completed).length / targets.length) * 100)
      : 0;

  const focusedHours = Math.round((profile.studyMinutesTotal / 60) * 10) / 10;

  const subjectProgressList = useMemo(() => {
    return profile.selectedSubjects.map((subId) => {
      const cfg = SUBJECT_MAP[subId];
      const subChs = NCERT_CHAPTERS.filter((c) => c.subjectId === subId);
      const done = subChs.filter((c) => profile.completedChapters.includes(c.id)).length;
      const pct = subChs.length > 0 ? Math.round((done / subChs.length) * 100) : 0;
      const theme = getSubjectTheme(subId);
      const daysLeft = cfg ? daysUntilExam(cfg.examDateIso) : 0;
      return { cfg, total: subChs.length, done, pct, theme, daysLeft };
    });
  }, [profile.selectedSubjects, profile.completedChapters]);

  const weakestChapters = useMemo(() => {
    const fromMocks = mockAttempts.flatMap((m) => m.weakChapters);
    if (fromMocks.length > 0) return Array.from(new Set(fromMocks)).slice(0, 4);
    return activeChapters
      .filter((ch) => !profile.completedChapters.includes(ch.id))
      .slice(0, 4)
      .map((ch) => `${ch.title} (${SUBJECT_MAP[ch.subjectId]?.shortName})`);
  }, [mockAttempts, activeChapters, profile.completedChapters]);

  const handleToggleSubject = (subId: SubjectId) => {
    const current = new Set(profile.selectedSubjects);
    if (current.has(subId)) {
      if (current.size <= 1) return;
      current.delete(subId);
    } else {
      if (subId === 'maths-std') current.delete('maths-basic');
      if (subId === 'maths-basic') current.delete('maths-std');
      current.add(subId);
    }
    const nextList = Array.from(current);
    const nextMathTrack = nextList.includes('maths-basic') ? 'basic' : 'standard';
    const nextSelectedExam = nextList.includes(profile.selectedExamId) ? profile.selectedExamId : nextList[0];
    onUpdateProfile({
      selectedSubjects: nextList,
      mathTrack: nextMathTrack,
      selectedExamId: nextSelectedExam,
    });
  };

  const handleTargetSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskText.trim()) return;
    onAddTarget(newTaskText.trim(), newTaskSubject, newTaskPhase);
    setNewTaskText('');
  };

  const ringRadius = 38;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference - (overallPrepPct / 100) * ringCircumference;

  const milestones: {
    title: string;
    detail: string;
    tab: NavTabId;
    icon: React.ComponentType<{ className?: string }>;
    accentBg: string;
    accentText: string;
  }[] = [
    {
      title: 'SST Map Lab (5M)',
      detail: '8 History + 19 Geography pins',
      tab: 'sst-centre',
      icon: Globe2,
      accentBg: 'bg-amber-50 dark:bg-amber-950/50',
      accentText: 'text-amber-600 dark:text-amber-400',
    },
    {
      title: 'Maths Theorems & Parabola',
      detail: 'BPT, tangents & live graphs',
      tab: 'maths-centre',
      icon: Calculator,
      accentBg: 'bg-blue-50 dark:bg-blue-950/50',
      accentText: 'text-blue-600 dark:text-blue-400',
    },
    {
      title: 'Science Labs & Ray Diagrams',
      detail: 'Mirror sandbox & balancing',
      tab: 'science-centre',
      icon: Atom,
      accentBg: 'bg-emerald-50 dark:bg-emerald-950/50',
      accentText: 'text-emerald-600 dark:text-emerald-400',
    },
    {
      title: 'English Writing & Grammar',
      detail: '120-word tracker & drills',
      tab: 'english-centre',
      icon: PenTool,
      accentBg: 'bg-indigo-50 dark:bg-indigo-950/50',
      accentText: 'text-indigo-600 dark:text-indigo-400',
    },
  ];

  return (
    <div className="space-y-6 animate-panel-in">
      {/* Hero Sprint Banner & Dynamic Countdown */}
      <section className="relative overflow-hidden rounded-2xl border border-slate-800 bg-gradient-to-br from-[#0B192E] via-[#0F2942] to-[#133A63] text-white p-5 sm:p-6 md:p-8 shadow-sm">
        <div className="hero-dot-grid pointer-events-none absolute inset-0 opacity-40" aria-hidden="true" />
        <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-7 space-y-3">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-blue-200 font-medium">
              <span>CBSE Class 10 · 2026–27</span>
              <span aria-hidden="true">·</span>
              <span>{profile.sprintDays}-Day Sprint</span>
              <span aria-hidden="true">·</span>
              <span>{profile.mathTrack === 'basic' ? 'Maths Basic (241)' : 'Maths Standard (041)'}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-balance leading-tight">
              Welcome back, {profile.displayName}. Your {profile.targetPercentage}% Board Goal starts today.
            </h1>
            <p className="text-xs sm:text-sm text-blue-100/85 max-w-2xl leading-relaxed">
              Study strictly with rationalised 2026–27 NCERT chapters, official CBSE SQPs, interactive labs, and timed board mocks.
            </p>
            <div className="flex flex-wrap items-center gap-2 pt-2">
              <button
                type="button"
                onClick={() => onNavigate('ncert-hub')}
                className="min-h-[42px] inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#2563EB] hover:bg-blue-500 text-white font-semibold text-xs sm:text-sm transition-colors whitespace-nowrap"
              >
                <BookOpen className="w-4 h-4" />
                Continue Studying
              </button>
              <button
                type="button"
                onClick={() => onNavigate('ai-sqp')}
                className="min-h-[42px] inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/12 hover:bg-white/20 text-white font-medium text-xs sm:text-sm transition-colors whitespace-nowrap"
              >
                <FileText className="w-4 h-4" />
                AI Paper Gen
              </button>
              <button
                type="button"
                onClick={onOpenFocusTimer}
                className="min-h-[42px] inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/30 text-emerald-100 font-medium text-xs sm:text-sm transition-colors whitespace-nowrap"
              >
                <Timer className="w-4 h-4" />
                Focus Timer
              </button>
              <button
                type="button"
                onClick={onOpenQuickMenu}
                className="min-h-[42px] inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-slate-100 font-medium text-xs sm:text-sm transition-colors whitespace-nowrap"
              >
                <LayoutGrid className="w-4 h-4" />
                All Tools
              </button>
              <button
                type="button"
                onClick={() => setShowConfigPanel((v) => !v)}
                className="min-h-[42px] inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-white/20 hover:bg-white/10 text-blue-100 text-xs sm:text-sm transition-colors whitespace-nowrap"
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                Subjects
              </button>
            </div>
          </div>

          {/* Countdown + Mastery Ring */}
          <div className="lg:col-span-5 min-w-0 bg-slate-950/45 border border-white/15 rounded-2xl p-4 sm:p-5 space-y-4 overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
              <div className="flex items-center gap-2 text-xs text-blue-200 font-semibold shrink-0">
                <CalendarClock className="w-4 h-4 text-blue-400 shrink-0" />
                <span>Exam Countdown</span>
              </div>
              <select
                aria-label="Select countdown subject"
                value={activeExam.id}
                onChange={(e) => onUpdateProfile({ selectedExamId: e.target.value as SubjectId })}
                className="text-xs bg-slate-900 text-white border border-white/20 rounded-lg px-2.5 py-1.5 focus:outline-none focus:ring-2 focus:ring-[#2563EB] w-full sm:w-auto max-w-full sm:max-w-[200px] min-w-0 truncate"
              >
                {profile.selectedSubjects.map((id) => (
                  <option key={id} value={id}>
                    {SUBJECT_MAP[id]?.shortName} ({SUBJECT_MAP[id]?.examDateLabel.split('·')[0].trim()})
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-4 gap-2 text-center">
              {[
                { label: 'Days', val: countdown.days },
                { label: 'Hours', val: countdown.hours },
                { label: 'Mins', val: countdown.mins },
                { label: 'Secs', val: countdown.secs },
              ].map((box) => (
                <div key={box.label} className="bg-white/10 rounded-xl py-2.5 px-1">
                  <div className="text-xl sm:text-2xl md:text-3xl font-extrabold font-mono-num text-white">
                    {String(box.val).padStart(2, '0')}
                  </div>
                  <div className="text-[10px] sm:text-[11px] text-blue-200 mt-0.5">{box.label}</div>
                </div>
              ))}
            </div>

            <div className="flex items-center gap-3.5 pt-2 border-t border-white/10">
              <div className="relative w-16 h-16 shrink-0 flex items-center justify-center">
                <svg className="w-16 h-16 -rotate-90" viewBox="0 0 96 96">
                  <circle cx="48" cy="48" r={ringRadius} fill="none" stroke="rgba(255,255,255,0.14)" strokeWidth="8" />
                  <circle
                    cx="48"
                    cy="48"
                    r={ringRadius}
                    fill="none"
                    stroke="#38BDF8"
                    strokeWidth="8"
                    strokeLinecap="round"
                    strokeDasharray={ringCircumference}
                    strokeDashoffset={ringOffset}
                    style={{ transition: 'stroke-dashoffset 0.5s ease' }}
                  />
                </svg>
                <span className="absolute text-sm font-extrabold font-mono-num">{overallPrepPct}%</span>
              </div>
              <div className="min-w-0 text-xs">
                <div className="font-semibold text-white truncate">
                  {activeExam.name} (Code {activeExam.code})
                </div>
                <div className="text-blue-200/85 mt-0.5">{activeExam.examDateLabel}</div>
                <div className="text-emerald-300 font-mono-num mt-0.5">
                  {completedCount}/{activeChapters.length} NCERT chapters mastered
                </div>
              </div>
            </div>
          </div>
        </div>

        {showConfigPanel && (
          <div className="relative mt-6 pt-5 border-t border-white/15 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h3 className="text-sm font-semibold text-white">Academic Subject &amp; Sprint Settings</h3>
                <p className="text-xs text-blue-200/80">
                  Pick your exact CBSE Class 10 subjects. Basic and Standard Maths are separated.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3 text-xs">
                <label className="flex items-center gap-1.5">
                  <span className="text-blue-200">Target %</span>
                  <input
                    type="number"
                    min={33}
                    max={100}
                    value={profile.targetPercentage}
                    onChange={(e) => onUpdateProfile({ targetPercentage: Number(e.target.value) || 90 })}
                    className="w-16 px-2 py-1 rounded-lg bg-slate-900 border border-white/20 text-white font-mono-num"
                  />
                </label>
                <label className="flex items-center gap-1.5">
                  <span className="text-blue-200">Daily Hrs</span>
                  <input
                    type="number"
                    min={1}
                    max={14}
                    value={profile.dailyStudyHours}
                    onChange={(e) => onUpdateProfile({ dailyStudyHours: Number(e.target.value) || 4 })}
                    className="w-14 px-2 py-1 rounded-lg bg-slate-900 border border-white/20 text-white font-mono-num"
                  />
                </label>
                <label className="flex items-center gap-1.5">
                  <span className="text-blue-200">Sprint Days</span>
                  <input
                    type="number"
                    min={7}
                    max={120}
                    value={profile.sprintDays}
                    onChange={(e) => onUpdateProfile({ sprintDays: Number(e.target.value) || 45 })}
                    className="w-16 px-2 py-1 rounded-lg bg-slate-900 border border-white/20 text-white font-mono-num"
                  />
                </label>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {SUBJECT_CONFIGS.map((sub) => {
                const selected = profile.selectedSubjects.includes(sub.id);
                return (
                  <button
                    key={sub.id}
                    type="button"
                    onClick={() => handleToggleSubject(sub.id)}
                    className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                      selected
                        ? 'bg-[#2563EB] text-white border-blue-400'
                        : 'bg-white/5 text-slate-200 border-white/15 hover:bg-white/15'
                    }`}
                  >
                    {sub.name} ({sub.code})
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </section>

      {/* Primary KPI Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Syllabus Pending</span>
            <div className="w-8 h-8 rounded-lg bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
              <BookOpen className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-extrabold font-mono-num text-slate-900 dark:text-white">{pendingCount}</span>
            <span className="text-xs text-slate-500">chapters left</span>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('ncert-hub')}
            className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline inline-flex items-center gap-1 w-fit"
          >
            Open NCERT Hub <ArrowRight className="w-3 h-3" />
          </button>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Practice Accuracy</span>
            <div className="w-8 h-8 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
              <Target className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-extrabold font-mono-num text-slate-900 dark:text-white">{accuracyPct}%</span>
            <span className="text-xs text-slate-500 font-mono-num">{profile.questionsAttempted} Qs</span>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('analytics')}
            className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline inline-flex items-center gap-1 w-fit"
          >
            Grade Predictor <ArrowRight className="w-3 h-3" />
          </button>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Recent Mock</span>
            <div className="w-8 h-8 rounded-lg bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
              <ClipboardCheck className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2 min-w-0">
            <span className="text-2xl font-extrabold font-mono-num text-slate-900 dark:text-white">
              {mockAttempts.length > 0 ? `${mockAttempts[0].score}/${mockAttempts[0].maxScore}` : '—'}
            </span>
            <span className="text-xs text-slate-500 truncate">
              {mockAttempts.length > 0 ? mockAttempts[0].subject : 'Not started'}
            </span>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('mock-tests')}
            className="text-xs font-semibold text-amber-700 dark:text-amber-400 hover:underline inline-flex items-center gap-1 w-fit"
          >
            Launch Mock <ArrowRight className="w-3 h-3" />
          </button>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Focus Logged</span>
            <div className="w-8 h-8 rounded-lg bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-extrabold font-mono-num text-slate-900 dark:text-white">{focusedHours}h</span>
            <span className="text-xs text-slate-500 font-mono-num">Goal {profile.dailyStudyHours}h/d</span>
          </div>
          <button
            type="button"
            onClick={onOpenFocusTimer}
            className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline inline-flex items-center gap-1 w-fit"
          >
            Start Session <ArrowRight className="w-3 h-3" />
          </button>
        </div>
      </section>

      {/* Main Two-Column Grid: Subject Color Cards & Daily Targets */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 space-y-6">
          {/* Subject Color-Coded Mastery Grid */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-white">Subject Mastery Hub</h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Color-coded progress across your selected 2026–27 subjects
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('ncert-hub')}
                className="text-xs font-semibold text-[#2563EB] dark:text-blue-400 hover:underline whitespace-nowrap"
              >
                All Chapters
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {subjectProgressList.map(({ cfg, total, done, pct, theme, daysLeft }) => (
                <div
                  key={cfg.id}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/30 overflow-hidden flex flex-col justify-between"
                >
                  <div className={`h-1.5 w-full ${theme.stripClass}`} />
                  <div className="p-3.5 space-y-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="text-sm font-bold text-slate-900 dark:text-white truncate">
                          {cfg.shortName}
                        </div>
                        <div className="text-[11px] text-slate-500 font-mono-num">
                          Code {cfg.code} · {daysLeft}d left
                        </div>
                      </div>
                      <span className={`text-sm font-extrabold font-mono-num ${theme.textClass}`}>{pct}%</span>
                    </div>

                    <div className="h-2 rounded-full bg-slate-200/80 dark:bg-slate-800 overflow-hidden">
                      <div
                        className={`h-full rounded-full ${theme.barClass}`}
                        style={{ width: `${pct}%`, transition: 'width 0.4s ease' }}
                      />
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-0.5 text-[11px]">
                      <span className="text-slate-500 font-mono-num">
                        {done}/{total} ch
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => onNavigate('ncert-hub', cfg.id)}
                          className="px-2 py-1 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 font-semibold text-slate-700 dark:text-slate-200 hover:border-slate-400 whitespace-nowrap"
                        >
                          Notes
                        </button>
                        <button
                          type="button"
                          onClick={() => onNavigate('ai-sqp', cfg.id)}
                          className={`px-2 py-1 rounded-md font-semibold whitespace-nowrap ${theme.softBgClass} ${theme.textClass}`}
                        >
                          Paper
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Interactive Revision Milestones */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 space-y-3.5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-bold text-slate-900 dark:text-white">Interactive Revision Labs</h2>
              <button
                type="button"
                onClick={() => onNavigate('revision-planner')}
                className="text-xs font-semibold text-[#2563EB] dark:text-blue-400 hover:underline whitespace-nowrap"
              >
                45-Day Planner
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {milestones.map((m) => {
                const Icon = m.icon;
                return (
                  <button
                    key={m.title}
                    type="button"
                    onClick={() => onNavigate(m.tab)}
                    className="group flex items-center gap-3 p-3 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-[#2563EB] bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800/60 text-left transition-colors"
                  >
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${m.accentBg}`}>
                      <Icon className={`w-5 h-5 ${m.accentText}`} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-bold text-slate-900 dark:text-white truncate">{m.title}</div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">{m.detail}</div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-[#2563EB] shrink-0 transition-colors" />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Priority Focus List */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-amber-500" />
                Priority Chapters to Strengthen
              </h3>
              <button
                type="button"
                onClick={() => onNavigate('mistake-book')}
                className="text-xs font-semibold text-[#2563EB] dark:text-blue-400 hover:underline whitespace-nowrap"
              >
                Mistake Book
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {weakestChapters.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => onNavigate('ncert-hub')}
                  className="flex items-center gap-2 px-3 py-2 rounded-lg bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200/70 dark:border-amber-900/60 text-left text-xs text-slate-800 dark:text-slate-200 hover:border-amber-400 transition-colors"
                >
                  <ArrowRight className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                  <span className="truncate">{item}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Daily Target Checklist */}
        <div className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 flex flex-col space-y-4">
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-white">Today&apos;s Study Targets</h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {targets.filter((t) => t.completed).length} of {targets.length} completed
                </p>
              </div>
              <span className="text-sm font-extrabold font-mono-num text-emerald-600 dark:text-emerald-400">
                {targetCompletionPct}%
              </span>
            </div>
            <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-blue-600 to-emerald-500"
                style={{ width: `${targetCompletionPct}%`, transition: 'width 0.4s ease' }}
              />
            </div>
          </div>

          <form onSubmit={handleTargetSubmit} className="space-y-2">
            <div className="flex gap-2">
              <input
                type="text"
                value={newTaskText}
                onChange={(e) => setNewTaskText(e.target.value)}
                placeholder="Add target (e.g., 15 Trig PYQs)"
                maxLength={200}
                className="flex-1 min-w-0 text-sm px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
              />
              <button
                type="submit"
                aria-label="Add study target"
                className="min-h-[42px] px-3.5 py-2 rounded-xl bg-[#0F2942] hover:bg-[#173B5E] dark:bg-[#2563EB] dark:hover:bg-blue-700 text-white text-sm font-semibold inline-flex items-center gap-1 shrink-0 whitespace-nowrap"
              >
                <Plus className="w-4 h-4" /> Add
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <select
                aria-label="Target subject"
                value={newTaskSubject}
                onChange={(e) => setNewTaskSubject(e.target.value)}
                className="text-xs px-2.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200"
              >
                {profile.selectedSubjects.map((id) => (
                  <option key={id} value={SUBJECT_MAP[id]?.shortName}>
                    {SUBJECT_MAP[id]?.shortName}
                  </option>
                ))}
              </select>
              <select
                aria-label="Study phase"
                value={newTaskPhase}
                onChange={(e) => setNewTaskPhase(e.target.value as StudyPhase)}
                className="text-xs px-2.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200"
              >
                <option value="Phase 1">Phase 1 · Syllabus</option>
                <option value="Phase 2">Phase 2 · Practice</option>
                <option value="Phase 3">Phase 3 · Mock Papers</option>
                <option value="Phase 4">Phase 4 · Final Revision</option>
              </select>
            </div>
          </form>

          <div className="divide-y divide-slate-100 dark:divide-slate-800 flex-1 max-h-[380px] overflow-y-auto pr-1">
            {targets.length === 0 ? (
              <p className="py-10 text-center text-xs text-slate-500">
                No targets yet. Add your first board preparation goal above.
              </p>
            ) : (
              targets.map((t) => {
                const subTheme = getSubjectTheme(t.subject);
                return (
                  <div key={t.id} className="py-3 flex items-start justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => onToggleTarget(t.id, !t.completed)}
                      className="flex items-start gap-2.5 text-left flex-1 min-w-0 min-h-[32px]"
                    >
                      {t.completed ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
                      ) : (
                        <Circle className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" />
                      )}
                      <div className="min-w-0">
                        <div
                          className={`text-sm leading-snug ${
                            t.completed
                              ? 'line-through text-slate-400 dark:text-slate-500'
                              : 'text-slate-800 dark:text-slate-200'
                          }`}
                        >
                          {t.text}
                        </div>
                        <div className="text-[11px] mt-0.5 flex flex-wrap items-center gap-1.5">
                          <span className={`font-semibold ${subTheme.textClass}`}>{t.subject}</span>
                          <span className="text-slate-400">·</span>
                          <span className="text-slate-500 dark:text-slate-400">{t.phase}</span>
                        </div>
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteTarget(t.id)}
                      aria-label="Delete target"
                      className="p-2 text-slate-400 hover:text-rose-600 shrink-0 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/30"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </section>

      {/* CBSE 2026-27 Pattern Summary */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {CBSE_PATTERN_CARDS.map((card, i) => {
          const style = PATTERN_ACCENTS[i % PATTERN_ACCENTS.length];
          return (
            <div
              key={card.title}
              className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden"
            >
              <div className={`h-1 w-full ${style.strip}`} />
              <div className="p-4 space-y-1.5">
                <div className={`text-2xl font-extrabold font-mono-num ${style.text}`}>{card.metric}</div>
                <div className="text-sm font-bold text-slate-900 dark:text-white">{card.title}</div>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">{card.detail}</p>
              </div>
            </div>
          );
        })}
      </section>

      {/* Official CBSE Class 10 Date Sheet 2027 */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
        <div className="px-4 sm:px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              CBSE Class 10 Date Sheet 2027
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Morning shift 10:30 AM IST · 15-min reading time (10:15 – 10:30 AM)
            </p>
          </div>
        </div>

        {/* Mobile Card View */}
        <div className="md:hidden divide-y divide-slate-100 dark:divide-slate-800">
          {CBSE_2027_DATESHEET.map((row) => {
            const theme = getSubjectTheme(row.subjectId);
            return (
              <div key={row.date + row.label} className="p-4 flex items-center justify-between gap-3">
                <div className="flex items-start gap-3 min-w-0">
                  <div className={`w-1 self-stretch rounded-full shrink-0 ${theme.stripClass}`} />
                  <div className="min-w-0">
                    <div className="text-xs font-mono-num font-bold text-slate-900 dark:text-white">
                      {row.date} · {row.day}
                    </div>
                    <div className="text-xs font-medium text-slate-700 dark:text-slate-300 mt-0.5 leading-snug">
                      {row.label}
                    </div>
                    <div className="text-[11px] font-mono-num text-slate-500 mt-0.5">
                      {row.time} · {row.marks}M
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    onNavigate(
                      'ai-sqp',
                      row.subjectId === 'maths-std' && profile.mathTrack === 'basic'
                        ? 'maths-basic'
                        : row.subjectId
                    )
                  }
                  className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 ${theme.softBgClass} ${theme.textClass}`}
                >
                  Practice
                </button>
              </div>
            );
          })}
        </div>

        {/* Desktop Table View */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 dark:bg-slate-800/60 text-xs text-slate-500 dark:text-slate-400">
              <tr>
                <th className="px-5 py-3 font-semibold">Exam Date</th>
                <th className="px-5 py-3 font-semibold">Day</th>
                <th className="px-5 py-3 font-semibold">Subject &amp; Code</th>
                <th className="px-5 py-3 font-semibold">Timings</th>
                <th className="px-5 py-3 font-semibold">Marks</th>
                <th className="px-5 py-3 font-semibold text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs md:text-sm">
              {CBSE_2027_DATESHEET.map((row) => {
                const theme = getSubjectTheme(row.subjectId);
                return (
                  <tr key={row.date + row.label} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                    <td className="px-5 py-3 font-semibold font-mono-num text-slate-900 dark:text-white whitespace-nowrap">
                      {row.date}
                    </td>
                    <td className="px-5 py-3 text-slate-600 dark:text-slate-300">{row.day}</td>
                    <td className="px-5 py-3 font-medium text-slate-800 dark:text-slate-200">{row.label}</td>
                    <td className="px-5 py-3 font-mono-num text-slate-500 dark:text-slate-400 whitespace-nowrap">
                      {row.time}
                    </td>
                    <td className="px-5 py-3 font-mono-num text-slate-700 dark:text-slate-300">{row.marks}M</td>
                    <td className="px-5 py-3 text-right">
                      <button
                        type="button"
                        onClick={() =>
                          onNavigate(
                            'ai-sqp',
                            row.subjectId === 'maths-std' && profile.mathTrack === 'basic'
                              ? 'maths-basic'
                              : row.subjectId
                          )
                        }
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap ${theme.softBgClass} ${theme.textClass} hover:opacity-90`}
                      >
                        Practice
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
