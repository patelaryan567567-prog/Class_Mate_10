import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  AlertTriangle,
  BookOpen,
  BookmarkPlus,
  ChevronDown,
  ChevronUp,
  Clock,
  Columns2,
  Download,
  Eye,
  EyeOff,
  FileDown,
  FileText,
  Info,
  Loader2,
  Maximize2,
  Minimize2,
  Play,
  Printer,
  RefreshCw,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
  Square,
  Timer,
  Trash2,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { NCERT_CHAPTERS } from '../data/ncertCurriculum';
import { AI_ALL_BENCHMARKS, EMBEDDED_SQPS } from '../data/pyqsAndSqps';
import { SUBJECT_CONFIGS, SUBJECT_MAP } from '../data/subjectsAndDatesheet';
import { getSubjectTheme } from '../utils/subjectTheme';
import { MathContent } from './MathContent';
import { PdfCanvasViewer, downloadPdfSafely, printCanvasPdfPages } from './PdfCanvasViewer';
import type { ActivePaperJobInfo } from './SavedPapersView';
import type { AiBenchmarkPaper, SavedPaper, StudentProfile, SubjectId } from '../types/boardmate';

interface AiSqpGeneratorViewProps {
  profile: StudentProfile;
  initialSubject?: SubjectId;
  savedPapers: SavedPaper[];
  activeJob: ActivePaperJobInfo | null;
  jobError: string | null;
  lastCompletedPaper: SavedPaper | null;
  onClearJobError: () => void;
  onStartBackgroundPaper: (params: {
    subject: string;
    subjectCode: string;
    mode: 'Board Simulator' | 'Practice Paper' | 'Challenge Paper';
    setLabel: 'Set A' | 'Set B' | 'Set C';
    scope: string;
    difficulty: string;
    pyqStyle?: 'balanced' | 'pyq-heavy' | 'diagrams-focus';
    totalMarks: number;
    durationMinutes: number;
    chapters: string[];
    questionTypes: string[];
    includeMarkingScheme: boolean;
  }) => void;
  onStartBackgroundDrill: (params: {
    subject: string;
    subjectShort: string;
    chapter: string;
    difficulty: string;
    count: number;
  }) => void;
  onCancelJob: () => void;
  onOpenSavedPapers: () => void;
  onSavePaper: (paper: Omit<SavedPaper, 'id' | 'uid' | 'createdAtMs'>) => void;
  onDeletePaper: (id: string) => void;
  onToast: (title: string, tone?: 'success' | 'info' | 'warning' | 'error') => void;
}

const QUESTION_TYPE_OPTIONS = [
  'MCQs',
  'Assertion & Reason',
  'Case-Based Questions',
  'Very Short Answers (2M)',
  'Short Answers (3M)',
  'Long Answers (5M)',
  'Map-Based Questions',
];

const QUICK_SUBJECT_IDS: SubjectId[] = [
  'maths-std',
  'science',
  'sst',
  'english',
  'hindi-a',
  'it',
];

const FALLBACK_BLUEPRINTS: Partial<Record<SubjectId, { label: string; marks: number; questions: string }[]>> = {
  'maths-basic': [
    { label: 'Section A · 18 MCQ + 2 A&R', marks: 20, questions: 'Q1–Q20' },
    { label: 'Section B · VSA (2M)', marks: 10, questions: 'Q21–Q25' },
    { label: 'Section C · SA (3M)', marks: 18, questions: 'Q26–Q31' },
    { label: 'Section D · LA (5M)', marks: 20, questions: 'Q32–Q35' },
    { label: 'Section E · Case Study (4M)', marks: 12, questions: 'Q36–Q38' },
  ],
  'hindi-b': [
    { label: 'खंड क · अपठित बोध', marks: 14, questions: 'Q1–Q2' },
    { label: 'खंड ख · व्यावहारिक व्याकरण', marks: 16, questions: 'Q3–Q6' },
    { label: 'खंड ग · स्पर्श व संचयन', marks: 30, questions: 'Q7–Q11' },
    { label: 'खंड घ · रचनात्मक लेखन', marks: 20, questions: 'Q12–Q16' },
  ],
  sanskrit: [
    { label: 'खण्डः क · अपठितावबोधनम्', marks: 10, questions: 'Q1' },
    { label: 'खण्डः ख · रचनात्मकं कार्यम्', marks: 15, questions: 'Q2–Q4' },
    { label: 'खण्डः ग · अनुप्रयुक्तव्याकरणम्', marks: 25, questions: 'Q5–Q11' },
    { label: 'खण्डः घ · पठितावबोधनम्', marks: 30, questions: 'Q12–Q18' },
  ],
  it: [
    { label: 'Sec A · Employability MCQs', marks: 4, questions: 'Q1 (4 of 6)' },
    { label: 'Sec A · IT Skills MCQs', marks: 20, questions: 'Q2–Q5' },
    { label: 'Sec B · Subjective VSA (2M)', marks: 14, questions: 'Q6–Q16' },
    { label: 'Sec B · Competency LA (4M)', marks: 12, questions: 'Q17–Q21' },
  ],
  ai: [
    { label: 'Sec A · Employability MCQs', marks: 4, questions: 'Q1 (4 of 6)' },
    { label: 'Sec A · AI Skills MCQs', marks: 20, questions: 'Q2–Q5' },
    { label: 'Sec B · Subjective VSA (2M)', marks: 14, questions: 'Q6–Q16' },
    { label: 'Sec B · Competency LA (4M)', marks: 12, questions: 'Q17–Q21' },
  ],
};

export function AiSqpGeneratorView({
  profile,
  initialSubject,
  savedPapers,
  activeJob,
  jobError,
  lastCompletedPaper,
  onClearJobError,
  onStartBackgroundPaper,
  onStartBackgroundDrill,
  onCancelJob,
  onOpenSavedPapers,
  onSavePaper,
  onDeletePaper,
  onToast,
}: AiSqpGeneratorViewProps) {
  const [generatorTab, setGeneratorTab] = useState<'full-paper' | 'chapter-drill' | 'saved'>('full-paper');
  const [mobilePane, setMobilePane] = useState<'config' | 'preview'>('config');
  const [advancedOpen, setAdvancedOpen] = useState(false);

  // Full Paper Form State
  const [subjectId, setSubjectId] = useState<SubjectId>(initialSubject ?? profile.selectedSubjects[0] ?? 'maths-std');
  const [mode, setMode] = useState<'Board Simulator' | 'Practice Paper' | 'Challenge Paper'>('Board Simulator');
  const [setLabel, setSetLabel] = useState<'Set A' | 'Set B' | 'Set C'>('Set A');
  const [scope, setScope] = useState('Full Syllabus (80M)');
  const [difficulty, setDifficulty] = useState('Exact Board Level');
  const [pyqStyle, setPyqStyle] = useState<'balanced' | 'pyq-heavy' | 'diagrams-focus'>('balanced');
  const [selectedChapters, setSelectedChapters] = useState<string[]>([]);
  const [selectedQTypes, setSelectedQTypes] = useState<string[]>([
    'MCQs',
    'Assertion & Reason',
    'Case-Based Questions',
    'Short Answers (3M)',
    'Long Answers (5M)',
  ]);
  const [includeMS, setIncludeMS] = useState(true);

  // Chapter Drill State
  const [drillChapter, setDrillChapter] = useState('');
  const [drillDifficulty, setDrillDifficulty] = useState('Moderate');
  const [drillCount, setDrillCount] = useState(10);

  // Output & Viewer Controls
  const loading = Boolean(activeJob);
  const aiError = jobError;
  const [aiConfigured, setAiConfigured] = useState<boolean | null>(null);
  const [lastAiAction, setLastAiAction] = useState<'paper' | 'drill' | null>(null);
  const [paperTitle, setPaperTitle] = useState('');
  const [paperContent, setPaperContent] = useState('');
  const [markingSchemeContent, setMarkingSchemeContent] = useState('');
  const [showMS, setShowMS] = useState(false);
  const [jobNowMs, setJobNowMs] = useState(() => Date.now());
  const seenPaperIdRef = useRef<string | null>(null);

  useEffect(() => {
    if (!activeJob) return;
    const t = window.setInterval(() => setJobNowMs(Date.now()), 1000);
    return () => window.clearInterval(t);
  }, [activeJob]);

  useEffect(() => {
    if (lastCompletedPaper && lastCompletedPaper.id !== seenPaperIdRef.current) {
      seenPaperIdRef.current = lastCompletedPaper.id;
      setPaperTitle(lastCompletedPaper.title);
      setPaperContent(lastCompletedPaper.paperContent);
      setMarkingSchemeContent(lastCompletedPaper.markingSchemeContent || '');
      setShowMS(false);
      setActiveBenchmarkPdf(null);
      setSecondsLeft(lastCompletedPaper.durationMinutes * 60);
      setTimerRunning(false);
      setMobilePane('preview');
    }
  }, [lastCompletedPaper]);
  const [splitView, setSplitView] = useState(false);
  const [fullScreen, setFullScreen] = useState(false);
  const [printTarget, setPrintTarget] = useState<'paper' | 'ms'>('paper');
  const paperScrollRef = useRef<HTMLDivElement | null>(null);
  const paperTopRef = useRef<HTMLDivElement | null>(null);
  const msSectionRef = useRef<HTMLDivElement | null>(null);
  const pendingScrollTargetRef = useRef<'paper' | 'ms' | null>(null);

  // Ready-to-use Practice PDFs (Sets 01, 02, 03) Preview inside Right Canvas
  const [activeBenchmarkPdf, setActiveBenchmarkPdf] = useState<AiBenchmarkPaper | null>(null);
  const [benchZoom, setBenchZoom] = useState(100);
  const [benchPages, setBenchPages] = useState(0);
  const benchContainerRef = useRef<HTMLDivElement | null>(null);

  // 3-Hour Mock Timer + 15-min Reading Time
  const [timerRunning, setTimerRunning] = useState(false);
  const [readingPhase, setReadingPhase] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(180 * 60);

  useEffect(() => {
    if (initialSubject) setSubjectId(initialSubject);
  }, [initialSubject]);

  useEffect(() => {
    let active = true;
    fetch('/api/health')
      .then((r) => r.json())
      .then((data) => {
        if (active) setAiConfigured(Boolean(data?.aiConfigured));
      })
      .catch(() => {
        if (active) setAiConfigured(null);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const handleAfterPrint = () => setPrintTarget('paper');
    window.addEventListener('afterprint', handleAfterPrint);
    return () => window.removeEventListener('afterprint', handleAfterPrint);
  }, []);

  const subjectCfg = SUBJECT_MAP[subjectId] ?? SUBJECT_CONFIGS[0];
  const theme = getSubjectTheme(subjectId);

  const subjectChapters = useMemo(
    () => NCERT_CHAPTERS.filter((c) => c.subjectId === subjectId),
    [subjectId]
  );

  const activeBlueprintSections = useMemo(() => {
    const sqp = EMBEDDED_SQPS.find((d) => d.subjectId === subjectId);
    if (sqp?.blueprintSections) return sqp.blueprintSections;
    return FALLBACK_BLUEPRINTS[subjectId] ?? [
      { label: 'Competency & Case Studies', marks: 40, questions: '50%' },
      { label: 'Select Response (MCQ / A&R)', marks: 16, questions: '20%' },
      { label: 'Constructed Response (SA/LA)', marks: 24, questions: '30%' },
    ];
  }, [subjectId]);

  const matchedBenchmarks = useMemo(
    () =>
      AI_ALL_BENCHMARKS.filter((b) => b.subjectId === subjectId).sort((a, b) =>
        (a.setNumber ?? '02').localeCompare(b.setNumber ?? '02')
      ),
    [subjectId]
  );

  const groupedBenchmarks = useMemo(() => {
    const order: SubjectId[] = ['maths-std', 'science', 'sst', 'english', 'hindi-a'];
    return order
      .map((sid) => {
        const items = AI_ALL_BENCHMARKS.filter((b) => b.subjectId === sid).sort((a, b) =>
          (a.setNumber ?? '02').localeCompare(b.setNumber ?? '02')
        );
        if (items.length === 0) return null;
        return {
          subjectId: sid,
          label: items[0].subjectLabel,
          pagesRange: `${Math.min(...items.map((x) => x.pages))}–${Math.max(...items.map((x) => x.pages))}p`,
          maxMarks: items[0].maxMarks,
          items,
        };
      })
      .filter((g): g is NonNullable<typeof g> => Boolean(g));
  }, []);

  useEffect(() => {
    const nextChapters = NCERT_CHAPTERS.filter((c) => c.subjectId === subjectId);
    setSelectedChapters([]);
    setDrillChapter(nextChapters[0]?.title ?? '');
  }, [subjectId]);

  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          if (readingPhase) {
            setReadingPhase(false);
            onToast('15-minute Reading Time complete! Start writing your answers.', 'info');
            return subjectCfg.durationMinutes * 60;
          }
          onToast('Exam Time Up! Compare your answers with the CBSE Marking Scheme.', 'warning');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning, readingPhase, subjectCfg.durationMinutes, onToast]);

  const formatTimer = (secs: number) => {
    const h = Math.floor(secs / 3600);
    const m = Math.floor((secs % 3600) / 60);
    const s = secs % 60;
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const computeMarksAndDuration = () => {
    if (subjectId === 'it' || subjectId === 'ai') return { marks: 50, duration: 120 };
    if (scope.includes('40M')) return { marks: 40, duration: 90 };
    return { marks: 80, duration: 180 };
  };

  const { marks: activeMarks, duration: activeDuration } = computeMarksAndDuration();

  const handleGeneratePaper = () => {
    onClearJobError();
    setLastAiAction('paper');
    setActiveBenchmarkPdf(null);
    setMobilePane('preview');
    onStartBackgroundPaper({
      subject: subjectCfg.name,
      subjectCode: subjectCfg.code,
      mode,
      setLabel,
      scope,
      difficulty,
      pyqStyle,
      totalMarks: activeMarks,
      durationMinutes: activeDuration,
      chapters: selectedChapters,
      questionTypes: selectedQTypes,
      includeMarkingScheme: includeMS,
    });
  };

  const handleGenerateChapterDrill = () => {
    if (!drillChapter) return;
    onClearJobError();
    setLastAiAction('drill');
    setActiveBenchmarkPdf(null);
    onStartBackgroundDrill({
      subject: subjectCfg.name,
      subjectShort: subjectCfg.shortName,
      chapter: drillChapter,
      difficulty: drillDifficulty,
      count: drillCount,
    });
  };

  const scrollToPaperTop = () => {
    if (paperScrollRef.current) {
      paperScrollRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    }
    if (!fullScreen) {
      paperTopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const scrollToMsSection = () => {
    const container = paperScrollRef.current;
    const target = msSectionRef.current;
    if (!target) return;
    if (container && !splitView) {
      const containerRect = container.getBoundingClientRect();
      const targetRect = target.getBoundingClientRect();
      const nextTop = Math.max(0, container.scrollTop + (targetRect.top - containerRect.top) - 16);
      container.scrollTo({ top: nextTop, behavior: 'smooth' });
    }
    if (!fullScreen) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  useEffect(() => {
    if (!pendingScrollTargetRef.current) return;
    const target = pendingScrollTargetRef.current;
    if (target === 'ms' && (!showMS || !markingSchemeContent)) return;
    pendingScrollTargetRef.current = null;
    const timer = window.setTimeout(() => {
      if (target === 'ms') scrollToMsSection();
      else scrollToPaperTop();
    }, 60);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [showMS, splitView, markingSchemeContent]);

  const handleJumpToMS = () => {
    if (!markingSchemeContent) return;
    if (!showMS) {
      pendingScrollTargetRef.current = 'ms';
      setShowMS(true);
    } else {
      scrollToMsSection();
    }
  };

  const handlePrintPdf = (target: 'paper' | 'ms') => {
    setPrintTarget(target);
    if (target === 'ms') setShowMS(true);
    window.setTimeout(() => {
      window.print();
    }, 150);
  };

  const handleSaveCurrent = () => {
    if (!paperContent.trim()) return;
    onSavePaper({
      title: paperTitle || `${subjectCfg.name} · ${mode} ${setLabel}`,
      subject: subjectCfg.name,
      mode,
      setLabel,
      scope,
      difficulty,
      totalMarks: activeMarks,
      durationMinutes: activeDuration,
      paperContent,
      markingSchemeContent,
    });
    onToast('Saved paper to your archive!', 'success');
  };

  const handleDownloadBenchmark = async (bench: AiBenchmarkPaper) => {
    const setNum = bench.setNumber ?? '02';
    try {
      await downloadPdfSafely(bench.pdfUrl, `BoardMate-Set${setNum}-${bench.code}-2026-27.pdf`);
      onToast(`Downloaded ${bench.subjectLabel} Set ${setNum} PDF`, 'success');
    } catch {
      onToast(`Could not download the Set ${setNum} PDF.`, 'error');
    }
  };

  const renderPreviewWorkspace = () => {
    // 1. Active Benchmark PDF Preview
    if (activeBenchmarkPdf) {
      const bTheme = getSubjectTheme(activeBenchmarkPdf.subjectId);
      const pdfNode = (
        <div
          className={
            fullScreen
              ? 'fixed inset-0 z-[100] h-[100dvh] w-screen bg-slate-100 dark:bg-slate-950 flex flex-col'
              : 'rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden flex flex-col h-[76dvh] lg:h-[820px] shadow-sm'
          }
        >
          {/* Clean 2-Row Responsive Header (Title + Window Controls | Zoom + Actions) */}
          <div className="no-print px-3 sm:px-4 py-2.5 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-2 sm:space-y-0 sm:flex sm:items-center sm:justify-between sm:gap-3">
            {/* Row 1: Title + Fullscreen/Close */}
            <div className="min-w-0 flex items-center justify-between gap-2 sm:flex-1">
              <div className="min-w-0 flex items-center gap-2.5">
                <div className={`w-1.5 h-8 rounded-full shrink-0 ${bTheme.stripClass}`} />
                <div className="min-w-0">
                  <div className={`text-[11px] font-semibold truncate ${bTheme.textClass}`}>
                    {activeBenchmarkPdf.setTag} · {benchPages || activeBenchmarkPdf.pages} Pages · {activeBenchmarkPdf.maxMarks}M
                  </div>
                  <div className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white truncate">
                    {activeBenchmarkPdf.title}
                  </div>
                </div>
              </div>

              {/* Mobile-only right-aligned Window Controls */}
              <div className="flex sm:hidden items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => setFullScreen((f) => !f)}
                  className="min-h-[34px] min-w-[34px] rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 inline-flex items-center justify-center"
                  title={fullScreen ? 'Exit full screen' : 'Full screen'}
                  aria-label={fullScreen ? 'Exit full screen' : 'Full screen'}
                >
                  {fullScreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setActiveBenchmarkPdf(null);
                    setFullScreen(false);
                  }}
                  className="min-h-[34px] min-w-[34px] rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:text-rose-600 inline-flex items-center justify-center"
                  title="Close preview"
                  aria-label="Close preview"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Row 2 (mobile) / Right Side (desktop): Zoom + Download + Print + Window Controls */}
            <div className="flex items-center justify-between sm:justify-end gap-2 shrink-0">
              <div className="inline-flex items-center rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 p-0.5 shrink-0">
                <button
                  type="button"
                  onClick={() => setBenchZoom((z) => Math.max(60, z - 15))}
                  className="min-h-[30px] min-w-[30px] rounded-md hover:bg-white dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 inline-flex items-center justify-center"
                  title="Zoom out"
                  aria-label="Zoom out"
                >
                  <ZoomOut className="w-3.5 h-3.5" />
                </button>
                <span className="text-xs font-mono-num font-semibold px-2 text-slate-700 dark:text-slate-200 min-w-[44px] text-center">
                  {benchZoom}%
                </span>
                <button
                  type="button"
                  onClick={() => setBenchZoom((z) => Math.min(180, z + 15))}
                  className="min-h-[30px] min-w-[30px] rounded-md hover:bg-white dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 inline-flex items-center justify-center"
                  title="Zoom in"
                  aria-label="Zoom in"
                >
                  <ZoomIn className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => handleDownloadBenchmark(activeBenchmarkPdf)}
                  className="min-h-[34px] px-3 py-1.5 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
                >
                  <Download className="w-3.5 h-3.5" /> Download
                </button>
                <button
                  type="button"
                  onClick={() => printCanvasPdfPages(benchContainerRef.current, activeBenchmarkPdf.title)}
                  className="min-h-[34px] px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
                >
                  <Printer className="w-3.5 h-3.5" /> Print
                </button>
                <button
                  type="button"
                  onClick={() => setFullScreen((f) => !f)}
                  className="hidden sm:inline-flex min-h-[34px] min-w-[34px] rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 items-center justify-center"
                  title={fullScreen ? 'Exit full screen' : 'Full screen'}
                  aria-label={fullScreen ? 'Exit full screen' : 'Full screen'}
                >
                  {fullScreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setActiveBenchmarkPdf(null);
                    setFullScreen(false);
                  }}
                  className="hidden sm:inline-flex min-h-[34px] min-w-[34px] rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:text-rose-600 items-center justify-center"
                  title="Close preview"
                  aria-label="Close preview"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          <div className="flex-1 min-h-0 overflow-auto bg-slate-200/70 dark:bg-slate-950">
            <PdfCanvasViewer
              url={activeBenchmarkPdf.pdfUrl}
              title={activeBenchmarkPdf.title}
              zoomPercent={benchZoom}
              containerRef={benchContainerRef}
              onRenderReady={({ numPages }) => setBenchPages(numPages)}
            />
          </div>
        </div>
      );
      return fullScreen ? createPortal(pdfNode, document.body) : pdfNode;
    }

    // 1.5 Active Background Generation Progress View
    if (activeJob && !activeBenchmarkPdf) {
      const elapsedSec = Math.max(0, Math.floor((jobNowMs - activeJob.startedAtMs) / 1000));
      const mm = String(Math.floor(elapsedSec / 60)).padStart(2, '0');
      const ss = String(elapsedSec % 60).padStart(2, '0');
      const stageLabel =
        elapsedSec < 10
          ? 'Loading 2024–2026 CBSE PYQ & diagram blueprint bank...'
          : elapsedSec < 26
            ? 'Drafting board-level PYQ variants, proofs & case studies...'
            : elapsedSec < 44
              ? 'Drawing crisp geometric, ray, circuit & chart SVGs...'
              : 'Verifying calculations & finalizing step-wise Marking Scheme...';
      return (
        <div className="rounded-2xl border border-blue-200 dark:border-blue-500/40 bg-white dark:bg-slate-900 p-6 sm:p-10 flex flex-col items-center justify-center text-center min-h-[460px] lg:min-h-[600px] shadow-sm space-y-5">
          <div className="w-16 h-16 rounded-2xl bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-500/40 flex items-center justify-center">
            <Loader2 className="w-8 h-8 text-[#2563EB] dark:text-cyan-300 animate-spin" />
          </div>
          <div className="space-y-1.5 max-w-md">
            <div className="text-xs font-mono-num font-bold text-[#2563EB] dark:text-cyan-300">
              Generating in Background · {mm}:{ss}
            </div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">{activeJob.title}</h3>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {stageLabel}
            </p>
          </div>
          <div className="w-full max-w-sm rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 p-3.5 text-[11px] text-slate-600 dark:text-slate-300">
            <strong>Full Quality Preserved:</strong> You can switch to NCERT Hub, SST Map Lab, or Dashboard while this generates — it will auto-save with its Marking Scheme in <strong>Saved Papers</strong>.
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={onOpenSavedPapers}
              className="min-h-[40px] px-4 py-2 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white text-xs font-semibold"
            >
              Go to Saved Papers ({savedPapers.length})
            </button>
            <button
              type="button"
              onClick={onCancelJob}
              className="min-h-[40px] px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:text-rose-600"
            >
              Cancel
            </button>
          </div>
        </div>
      );
    }

    // 2. Empty State: Crisp A4 CBSE Exam Paper Blueprint Mockup
    if (!paperContent) {
      return (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-100/80 dark:bg-slate-950/60 p-4 sm:p-6 lg:p-8 flex flex-col items-center justify-center min-h-[540px] lg:min-h-[680px]">
          <div className="w-full max-w-[680px] rounded-xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-[0_20px_50px_-24px_rgba(15,23,42,0.28)] overflow-hidden">
            {/* Simulated Exam Sheet Masthead */}
            <div className="border-b border-slate-200 dark:border-slate-800 px-6 py-5 text-center space-y-2 relative">
              <div className={`absolute top-0 left-0 right-0 h-1 ${theme.stripClass}`} />
              <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
                CBSE Class X · Session 2026–27 · {setLabel}
              </div>
              <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
                {subjectCfg.name} (Code {subjectCfg.code})
              </h2>
              <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-1 text-xs font-mono-num text-slate-600 dark:text-slate-300 pt-1">
                <span>Max Marks: <strong>{activeMarks}</strong></span>
                <span>Duration: <strong>{activeDuration} mins</strong></span>
                <span>Difficulty: <strong>{difficulty}</strong></span>
              </div>
            </div>

            {/* Live Blueprint Table Inside the Sheet */}
            <div className="p-5 sm:p-6 space-y-5">
              <div className="space-y-2">
                <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  <span>Live Blueprint Structure</span>
                  <span className="font-mono-num">50% Competency · 20% MCQ · 30% SA/LA</span>
                </div>
                <div className="h-2 rounded-full overflow-hidden flex bg-slate-100 dark:bg-slate-800">
                  <div className={`w-[50%] ${theme.stripClass}`} />
                  <div className="w-[20%] bg-emerald-500" />
                  <div className="w-[30%] bg-slate-400 dark:bg-slate-500" />
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800 overflow-hidden">
                {activeBlueprintSections.map((sec) => (
                  <div key={sec.label} className="px-4 py-2.5 flex items-center justify-between gap-3 text-xs sm:text-[13px]">
                    <div className="min-w-0">
                      <div className="font-semibold text-slate-800 dark:text-slate-100 truncate">{sec.label}</div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">{sec.questions}</div>
                    </div>
                    <span className={`font-mono-num font-bold shrink-0 ${theme.textClass}`}>
                      {sec.marks}M
                    </span>
                  </div>
                ))}
              </div>

              {aiError && (
                <div className="rounded-xl border border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/40 px-4 py-3 text-xs text-rose-800 dark:text-rose-200 flex items-start justify-between gap-3">
                  <div className="flex items-start gap-2">
                    <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
                    <span>{aiError}</span>
                  </div>
                  <button
                    type="button"
                    disabled={loading}
                    onClick={() => (lastAiAction === 'drill' ? handleGenerateChapterDrill() : handleGeneratePaper())}
                    className="px-2.5 py-1 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-semibold inline-flex items-center gap-1 shrink-0 whitespace-nowrap"
                  >
                    <RefreshCw className="w-3 h-3" /> Retry
                  </button>
                </div>
              )}

              <div className="flex flex-col items-center justify-center gap-2.5 pt-1">
                <button
                  type="button"
                  disabled={loading}
                  onClick={handleGeneratePaper}
                  className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-60 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 shadow-sm transition-colors whitespace-nowrap"
                >
                  <Sparkles className="w-4 h-4" />
                  {loading ? 'Generating Paper...' : `Generate ${subjectCfg.shortName} ${setLabel}`}
                </button>
                {matchedBenchmarks.length > 0 && (
                  <div className="flex flex-wrap items-center justify-center gap-2">
                    <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                      Ready to use:
                    </span>
                    {matchedBenchmarks.map((bench) => (
                      <button
                        key={bench.id}
                        type="button"
                        onClick={() => setActiveBenchmarkPdf(bench)}
                        className={`min-h-[36px] px-3 py-1.5 rounded-lg border text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap transition-colors ${theme.borderClass} ${theme.softBgClass} ${theme.textClass} hover:opacity-90`}
                      >
                        <FileText className="w-3.5 h-3.5" /> {bench.setTag}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <p className="text-center text-[11px] text-slate-500 dark:text-slate-400">
                Includes LaTeX equations, inline SVG diagrams, print-ready A4 styling{includeMS ? ', and a step-wise marking scheme.' : '.'}
              </p>
            </div>
          </div>
        </div>
      );
    }

    // 3. Generated Paper Live Preview (Authentic White Printable Sheet inside Desk Frame)
    const generatedNode = (
      <div
        className={
          fullScreen
            ? 'fixed inset-0 z-[100] h-[100dvh] w-screen bg-slate-200 dark:bg-slate-950 flex flex-col'
            : 'rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-100/80 dark:bg-slate-950/70 overflow-hidden shadow-sm flex flex-col'
        }
      >
        {/* Crisp Studio Toolbar */}
        <div className="no-print px-3 sm:px-4 py-2.5 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-wrap items-center justify-between gap-2">
          <div className="min-w-0 flex items-center gap-2.5">
            <div className={`w-2 h-7 rounded-full shrink-0 ${theme.stripClass}`} />
            <span className="text-sm font-bold text-slate-900 dark:text-white truncate">{paperTitle}</span>
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar max-w-full pb-0.5">
            <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-mono-num text-slate-800 dark:text-slate-200 shrink-0">
              <Timer className="w-3.5 h-3.5 text-[#2563EB]" />
              <span>{readingPhase ? 'READ ' : ''}{formatTimer(secondsLeft)}</span>
              <button
                type="button"
                onClick={() => {
                  if (!timerRunning && secondsLeft === 0) setSecondsLeft(activeDuration * 60);
                  setTimerRunning((r) => !r);
                }}
                title={timerRunning ? 'Pause Timer' : 'Start Mock Timer'}
                className="p-0.5 hover:text-[#2563EB]"
              >
                {timerRunning ? <Square className="w-3 h-3" /> : <Play className="w-3 h-3" />}
              </button>
              <button
                type="button"
                onClick={() => {
                  setReadingPhase(true);
                  setSecondsLeft(15 * 60);
                  setTimerRunning(true);
                  onToast('15-minute CBSE Reading Time started!', 'info');
                }}
                className="text-[11px] text-[#2563EB] dark:text-blue-400 font-sans font-semibold hover:underline"
              >
                15m
              </button>
              <button
                type="button"
                onClick={() => {
                  setTimerRunning(false);
                  setReadingPhase(false);
                  setSecondsLeft(activeDuration * 60);
                }}
                title="Reset Timer"
                className="p-0.5 hover:text-rose-600"
              >
                <RotateCcw className="w-3 h-3" />
              </button>
            </div>

            <button
              type="button"
              onClick={scrollToPaperTop}
              className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-xs font-semibold inline-flex items-center gap-1 whitespace-nowrap shrink-0"
              title="Scroll back to top of Question Paper"
            >
              <FileText className="w-3.5 h-3.5 text-[#2563EB]" /> Paper
            </button>

            {markingSchemeContent && (
              <>
                <button
                  type="button"
                  onClick={handleJumpToMS}
                  className={`px-2.5 py-1.5 rounded-lg border text-xs font-semibold inline-flex items-center gap-1 whitespace-nowrap shrink-0 ${
                    showMS
                      ? 'border-emerald-300 dark:border-emerald-700 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300'
                      : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100'
                  }`}
                  title="Show and scroll to Marking Scheme"
                >
                  <Eye className="w-3.5 h-3.5" />
                  MS
                </button>
                {showMS && (
                  <button
                    type="button"
                    onClick={() => {
                      setShowMS(false);
                      setSplitView(false);
                      scrollToPaperTop();
                    }}
                    className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-500 hover:text-slate-800 dark:hover:text-white shrink-0"
                    title="Hide Marking Scheme"
                    aria-label="Hide Marking Scheme"
                  >
                    <EyeOff className="w-3.5 h-3.5" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setShowMS(true);
                    setSplitView((v) => !v);
                  }}
                  className="hidden xl:inline-flex px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold items-center gap-1 whitespace-nowrap shrink-0"
                >
                  <Columns2 className="w-3.5 h-3.5" />
                  {splitView ? 'Stack' : 'Split'}
                </button>
              </>
            )}

            <button
              type="button"
              onClick={handleSaveCurrent}
              className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold inline-flex items-center gap-1 whitespace-nowrap shrink-0"
            >
              <BookmarkPlus className="w-3.5 h-3.5" /> Save
            </button>

            <button
              type="button"
              onClick={() => handlePrintPdf('paper')}
              className="px-2.5 py-1.5 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold inline-flex items-center gap-1 whitespace-nowrap shrink-0"
            >
              <FileDown className="w-3.5 h-3.5" /> Paper PDF
            </button>

            {markingSchemeContent && (
              <button
                type="button"
                onClick={() => handlePrintPdf('ms')}
                className="px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold inline-flex items-center gap-1 whitespace-nowrap shrink-0"
              >
                <Printer className="w-3.5 h-3.5" /> MS PDF
              </button>
            )}

            <button
              type="button"
              onClick={() => setFullScreen((f) => !f)}
              aria-label="Toggle full screen"
              className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 shrink-0"
            >
              {fullScreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Desk Canvas Wrapping Crisp Printable Sheet */}
        <div
          ref={paperScrollRef}
          className={`p-3 sm:p-5 lg:p-6 overflow-y-auto print-surface scroll-smooth ${
            fullScreen ? 'flex-1' : 'max-h-[78vh]'
          }`}
        >
          <div className="mx-auto max-w-[900px] rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm p-5 sm:p-7 md:p-8 print-surface">
            <div
              className={
                splitView && showMS && markingSchemeContent
                  ? 'grid grid-cols-1 lg:grid-cols-2 gap-6 divide-y lg:divide-y-0 lg:divide-x divide-slate-200 dark:divide-slate-800'
                  : 'space-y-8'
              }
            >
              <div ref={paperTopRef} className={`scroll-mt-4 ${printTarget === 'ms' ? 'no-print' : ''}`}>
                <MathContent content={paperContent} className="boardmate-paper" />
              </div>

              {showMS && markingSchemeContent && (
                <div
                  ref={msSectionRef}
                  className={`scroll-mt-4 ${splitView ? 'lg:pl-6' : 'pt-6 border-t-2 border-emerald-600/40 print-page-break'} ${
                    printTarget === 'paper' ? 'no-print' : ''
                  }`}
                >
                  <div className="no-print mb-3 flex items-center justify-between gap-2">
                    <div className="text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                      Step-Wise Marking Scheme &amp; Detailed Solutions
                    </div>
                    <button
                      type="button"
                      onClick={scrollToPaperTop}
                      className="text-xs font-semibold text-[#2563EB] dark:text-cyan-300 hover:underline whitespace-nowrap shrink-0"
                    >
                      ↑ Back to Paper
                    </button>
                  </div>
                  <div className="hidden print:block mb-3 text-xs font-bold uppercase tracking-wider text-emerald-700">
                    Step-Wise Marking Scheme &amp; Detailed Solutions
                  </div>
                  <MathContent content={markingSchemeContent} className="boardmate-paper" />
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
    return fullScreen ? createPortal(generatedNode, document.body) : generatedNode;
  };

  return (
    <div className="space-y-5 animate-panel-in">
      {/* Sleek, Compact Studio Header Bar */}
      <div className="no-print rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-sm">
        <div className={`h-1 w-full ${theme.stripClass}`} />
        <div className="px-4 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className={`w-11 h-11 rounded-xl ${theme.softBgClass} ${theme.textClass} flex items-center justify-center shrink-0`}>
              <Sparkles className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                <h1 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white tracking-tight">
                  AI Paper Studio
                </h1>
                <span className={`text-xs font-mono-num font-semibold ${theme.textClass}`}>
                  {subjectCfg.shortName} · {activeMarks}M · {activeDuration}m
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                Print-ready CBSE 2026–27 papers with MathJax, SVG diagrams &amp; Sets 01–03 PDFs.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800 overflow-x-auto no-scrollbar max-w-full">
            {[
              { id: 'full-paper', label: 'Paper Studio' },
              { id: 'chapter-drill', label: 'Chapter Drill' },
              { id: 'saved', label: `Archive (${savedPapers.length})` },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setGeneratorTab(t.id as typeof generatorTab)}
                className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-all whitespace-nowrap shrink-0 ${
                  generatorTab === t.id
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {t.label}
              </button>
            ))}
            <button
              type="button"
              onClick={onOpenSavedPapers}
              className="px-3 py-1.5 text-xs font-semibold rounded-lg text-[#2563EB] dark:text-cyan-300 hover:bg-white/70 dark:hover:bg-slate-900/60 whitespace-nowrap shrink-0"
            >
              Saved Page →
            </button>
          </div>
        </div>
      </div>

      {generatorTab === 'full-paper' && (
        <div className="space-y-4">
          {/* Mobile Pane Switcher (< lg) */}
          <div className="no-print grid grid-cols-2 gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800 lg:hidden">
            {[
              { id: 'config', label: 'Configure Paper' },
              { id: 'preview', label: paperContent || activeBenchmarkPdf ? 'Live Preview' : 'Blueprint Sheet' },
            ].map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setMobilePane(p.id as typeof mobilePane)}
                className={`min-h-[42px] rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                  mobilePane === p.id
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>

          {/* Spacious 2-Column Studio Grid (4/8 split gives huge room for both controls and paper!) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* LEFT PANEL: Clean, Spacious Studio Configurator */}
            <div className={`no-print lg:col-span-4 space-y-4 ${mobilePane === 'config' ? 'block' : 'hidden lg:block'}`}>
              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-5 shadow-sm">
                {/* 1. Quick Subject Grid */}
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Subject
                    </span>
                    <span className="text-[11px] font-mono-num text-slate-500">Code {subjectCfg.code}</span>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-2 gap-2">
                    {QUICK_SUBJECT_IDS.map((sid) => {
                      const cfg = SUBJECT_MAP[sid];
                      if (!cfg) return null;
                      const st = getSubjectTheme(sid);
                      const active = subjectId === sid;
                      return (
                        <button
                          key={sid}
                          type="button"
                          onClick={() => setSubjectId(sid)}
                          className={`min-h-[40px] px-3 py-2 rounded-xl border text-left text-xs font-semibold flex items-center gap-2 transition-all ${
                            active
                              ? `${st.softBgClass} ${st.borderClass} ${st.textClass} ring-1 ${st.ringClass}`
                              : 'border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/60'
                          }`}
                        >
                          <span className={`w-2 h-2 rounded-full shrink-0 ${st.stripClass}`} />
                          <span className="truncate">{cfg.shortName}</span>
                        </button>
                      );
                    })}
                  </div>
                  <select
                    value={subjectId}
                    onChange={(e) => setSubjectId(e.target.value as SubjectId)}
                    aria-label="All CBSE Subjects"
                    className="w-full min-h-[40px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-800 dark:text-slate-100"
                  >
                    {SUBJECT_CONFIGS.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name} ({s.code})
                      </option>
                    ))}
                  </select>
                </div>

                {/* 2. Paper Set Segmented Control */}
                <div className="space-y-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Paper Set
                  </span>
                  <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-slate-800">
                    {(['Set A', 'Set B', 'Set C'] as const).map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => setSetLabel(s)}
                        className={`min-h-[36px] rounded-lg text-xs font-semibold transition-all ${
                          setLabel === s
                            ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                            : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                        }`}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>

                {/* 3. Clean 2-Column Selects */}
                <div className="grid grid-cols-2 gap-3">
                  <label className="block space-y-1.5 text-xs">
                    <span className="font-semibold text-slate-600 dark:text-slate-300">Mode</span>
                    <select
                      value={mode}
                      onChange={(e) => setMode(e.target.value as typeof mode)}
                      className="w-full min-h-[42px] px-2.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-slate-100"
                    >
                      <option value="Board Simulator">Board Simulator</option>
                      <option value="Practice Paper">Practice Paper</option>
                      <option value="Challenge Paper">Challenge Paper</option>
                    </select>
                  </label>

                  <label className="block space-y-1.5 text-xs">
                    <span className="font-semibold text-slate-600 dark:text-slate-300">Difficulty</span>
                    <select
                      value={difficulty}
                      onChange={(e) => setDifficulty(e.target.value)}
                      className="w-full min-h-[42px] px-2.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-slate-100"
                    >
                      <option value="Easy-Moderate">Easy–Moderate</option>
                      <option value="Exact Board Level">Board Level</option>
                      <option value="Challenging 95%+">Challenging 95%+</option>
                      <option value="Mixed Difficulty">Mixed</option>
                    </select>
                  </label>
                </div>

                <label className="block space-y-1.5 text-xs">
                  <span className="font-semibold text-slate-600 dark:text-slate-300">Paper Scope</span>
                  <select
                    value={scope}
                    onChange={(e) => setScope(e.target.value)}
                    className="w-full min-h-[42px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-slate-100"
                  >
                    <option value="Full Syllabus (80M)">Full Syllabus ({subjectCfg.totalMarks}M)</option>
                    <option value="Mini Mock PYQs (40M)">Mini Mock PYQs (40M)</option>
                    <option value="Competency & Case-Based">Competency &amp; Case-Based</option>
                    <option value="Numericals & Diagrams Drill">Numericals &amp; Diagrams</option>
                  </select>
                </label>

                <div className="space-y-1.5">
                  <span className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
                    CBSE PYQ &amp; Diagram Focus
                  </span>
                  <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800">
                    {(
                      [
                        { id: 'balanced', label: 'Balanced' },
                        { id: 'pyq-heavy', label: 'PYQ Heavy' },
                        { id: 'diagrams-focus', label: 'Diagrams+' },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setPyqStyle(opt.id)}
                        className={`min-h-[34px] rounded-lg text-[11px] font-semibold transition-all ${
                          pyqStyle === opt.id
                            ? 'bg-white dark:bg-slate-900 text-[#2563EB] dark:text-cyan-300 shadow-sm'
                            : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug">
                    Pulls authentic 2024–26 CBSE PYQ archetypes &amp; verified numeric variants with crisp SVG diagrams (BPT, tangents, shaded segments, 3D solids, ray/circuit &amp; map outlines).
                  </p>
                </div>

                {/* 4. Marking Scheme Switch */}
                <label className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 px-3.5 py-2.5 cursor-pointer">
                  <span className="text-xs font-medium text-slate-700 dark:text-slate-200">
                    Include Answer Key &amp; MS
                  </span>
                  <input
                    type="checkbox"
                    checked={includeMS}
                    onChange={(e) => setIncludeMS(e.target.checked)}
                    className="w-4 h-4 rounded border-slate-300 text-[#2563EB] focus:ring-[#2563EB]"
                  />
                </label>

                {/* 5. Collapsible Question Types & Chapters */}
                <div className="border-t border-slate-100 dark:border-slate-800 pt-3">
                  <button
                    type="button"
                    onClick={() => setAdvancedOpen((o) => !o)}
                    className="w-full flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-slate-200 py-1"
                  >
                    <span className="inline-flex items-center gap-2">
                      <SlidersHorizontal className="w-3.5 h-3.5 text-slate-400" />
                      Question Types &amp; Chapters
                      {selectedChapters.length > 0 && (
                        <span className={`font-mono-num text-[11px] ${theme.textClass}`}>
                          ({selectedChapters.length} sel)
                        </span>
                      )}
                    </span>
                    {advancedOpen ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
                  </button>

                  {advancedOpen && (
                    <div className="space-y-4 pt-3">
                      <div className="space-y-2">
                        <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                          Question Formats
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {QUESTION_TYPE_OPTIONS.map((qt) => {
                            const active = selectedQTypes.includes(qt);
                            return (
                              <button
                                key={qt}
                                type="button"
                                onClick={() =>
                                  setSelectedQTypes((prev) =>
                                    prev.includes(qt) ? prev.filter((x) => x !== qt) : [...prev, qt]
                                  )
                                }
                                className={`px-2.5 py-1 rounded-lg text-[11px] border transition-colors ${
                                  active
                                    ? `${theme.softBgClass} ${theme.borderClass} ${theme.textClass} font-semibold`
                                    : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                                }`}
                              >
                                {qt}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                            Focus Chapters ({selectedChapters.length === 0 ? 'All' : selectedChapters.length})
                          </span>
                          {selectedChapters.length > 0 && (
                            <button
                              type="button"
                              onClick={() => setSelectedChapters([])}
                              className="text-[11px] font-semibold text-rose-600 hover:underline"
                            >
                              Reset
                            </button>
                          )}
                        </div>
                        <div className="flex flex-wrap gap-1.5 max-h-40 overflow-y-auto pr-1">
                          {subjectChapters.map((ch) => {
                            const active = selectedChapters.includes(ch.title);
                            return (
                              <button
                                key={ch.id}
                                type="button"
                                onClick={() =>
                                  setSelectedChapters((prev) =>
                                    prev.includes(ch.title) ? prev.filter((x) => x !== ch.title) : [...prev, ch.title]
                                  )
                                }
                                className={`px-2 py-1 rounded-lg text-[11px] border text-left transition-colors ${
                                  active
                                    ? `${theme.stripClass} text-white border-transparent font-medium`
                                    : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                                }`}
                              >
                                {ch.number}: {ch.title}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* 6. Primary Generate Button */}
                <div className="space-y-2">
                  <button
                    type="button"
                    disabled={loading}
                    onClick={handleGeneratePaper}
                    className="w-full min-h-[46px] py-2.5 px-4 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-60 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 shadow-sm transition-colors whitespace-nowrap"
                  >
                    <Sparkles className="w-4 h-4" />
                    {loading ? 'Generating Paper...' : `Generate ${subjectCfg.shortName} (${setLabel})`}
                  </button>

                  {aiConfigured === false && (
                    <div className="flex items-start gap-2 rounded-lg bg-amber-50 dark:bg-amber-950/35 border border-amber-200/80 dark:border-amber-800/60 px-3 py-2 text-[11px] text-amber-900 dark:text-amber-200">
                      <Info className="w-3.5 h-3.5 shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
                      <span>
                        Live AI needs server key configuration. Ready <strong>Sets 01–03 PDFs</strong> below work offline anytime.
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* Ready-to-Use Practice PDFs (Sets 01, 02, 03) */}
              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3 shadow-sm">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <div className="text-xs font-bold text-slate-900 dark:text-white">
                      Ready Practice PDFs (Sets 01–03)
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      15 ready-to-use 2026–27 SQPs · 3 sets per subject
                    </p>
                  </div>
                  <BookOpen className="w-4 h-4 text-slate-400 shrink-0" />
                </div>

                <div className="divide-y divide-slate-100 dark:divide-slate-800">
                  {groupedBenchmarks.map((group) => {
                    const bTheme = getSubjectTheme(group.subjectId);
                    const hasActive = group.items.some((it) => it.id === activeBenchmarkPdf?.id);
                    return (
                      <div
                        key={group.subjectId}
                        className={`py-2.5 first:pt-1 last:pb-1 space-y-2 ${hasActive ? '' : ''}`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2 min-w-0">
                            <span className={`w-1.5 h-5 rounded-full shrink-0 ${bTheme.stripClass}`} />
                            <div className="min-w-0">
                              <div className={`text-xs font-semibold truncate ${hasActive ? bTheme.textClass : 'text-slate-900 dark:text-white'}`}>
                                {group.label}
                              </div>
                              <div className="text-[10px] font-mono-num text-slate-500">
                                {group.pagesRange} · {group.maxMarks}M · 3 Sets
                              </div>
                            </div>
                          </div>
                        </div>

                        <div className="grid grid-cols-3 gap-1.5 pl-3.5">
                          {group.items.map((bench) => {
                            const isActive = activeBenchmarkPdf?.id === bench.id;
                            return (
                              <button
                                key={bench.id}
                                type="button"
                                onClick={() => {
                                  setActiveBenchmarkPdf(bench);
                                  setMobilePane('preview');
                                }}
                                className={`min-h-[34px] px-2 py-1 rounded-lg border text-[11px] font-semibold transition-all whitespace-nowrap ${
                                  isActive
                                    ? `${bTheme.stripClass} text-white border-transparent shadow-sm`
                                    : `border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 ${bTheme.textClass} hover:bg-slate-100 dark:hover:bg-slate-800`
                                }`}
                              >
                                {bench.setTag}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* RIGHT PANEL: Generous Live Exam Paper Canvas */}
            <div className={`lg:col-span-8 space-y-3 ${mobilePane === 'preview' ? 'block' : 'hidden lg:block'}`}>
              {aiError && (paperContent || activeBenchmarkPdf) && (
                <div className="no-print rounded-xl border border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/40 px-4 py-3 text-xs text-rose-800 dark:text-rose-200 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
                    <span>{aiError}</span>
                  </div>
                  <button
                    type="button"
                    disabled={loading}
                    onClick={() => (lastAiAction === 'drill' ? handleGenerateChapterDrill() : handleGeneratePaper())}
                    className="px-2.5 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-semibold inline-flex items-center gap-1 shrink-0 whitespace-nowrap"
                  >
                    <RefreshCw className="w-3 h-3" /> Retry
                  </button>
                </div>
              )}
              {renderPreviewWorkspace()}
            </div>
          </div>
        </div>
      )}

      {generatorTab === 'chapter-drill' && (
        <div className="space-y-5">
          <div className="no-print rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4 shadow-sm">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
              <label className="space-y-1.5 text-xs md:col-span-3">
                <span className="font-semibold text-slate-600 dark:text-slate-300">Subject</span>
                <select
                  value={subjectId}
                  onChange={(e) => setSubjectId(e.target.value as SubjectId)}
                  className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                >
                  {SUBJECT_CONFIGS.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} ({s.code})
                    </option>
                  ))}
                </select>
              </label>

              <label className="space-y-1.5 text-xs md:col-span-5">
                <span className="font-semibold text-slate-600 dark:text-slate-300">NCERT 2026–27 Chapter</span>
                <select
                  value={drillChapter}
                  onChange={(e) => setDrillChapter(e.target.value)}
                  className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                >
                  {subjectChapters.map((ch) => (
                    <option key={ch.id} value={ch.title}>
                      {ch.number}: {ch.title} ({ch.weightage})
                    </option>
                  ))}
                </select>
              </label>

              <label className="space-y-1.5 text-xs md:col-span-2">
                <span className="font-semibold text-slate-600 dark:text-slate-300">Difficulty</span>
                <select
                  value={drillDifficulty}
                  onChange={(e) => setDrillDifficulty(e.target.value)}
                  className="w-full min-h-[44px] px-2.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                >
                  <option value="Easy">Easy</option>
                  <option value="Moderate">Moderate</option>
                  <option value="Hard">Hard</option>
                </select>
              </label>

              <label className="space-y-1.5 text-xs md:col-span-2">
                <span className="font-semibold text-slate-600 dark:text-slate-300">Questions</span>
                <select
                  value={drillCount}
                  onChange={(e) => setDrillCount(Number(e.target.value))}
                  className="w-full min-h-[44px] px-2.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                >
                  {[5, 10, 15, 20].map((n) => (
                    <option key={n} value={n}>
                      {n} Qs
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <span className="text-xs text-slate-500 dark:text-slate-400">
                Questions appear first; marking scheme stays hidden until you click &quot;Show MS&quot;.
              </span>
              <button
                type="button"
                disabled={loading}
                onClick={handleGenerateChapterDrill}
                className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-60 text-white text-sm font-semibold inline-flex items-center gap-2 whitespace-nowrap"
              >
                <Sparkles className="w-4 h-4" />
                {loading ? 'Generating...' : 'Generate Chapter Drill'}
              </button>
            </div>
          </div>

          {aiError && (
            <div className="no-print rounded-xl border border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/40 px-4 py-3 text-xs text-rose-800 dark:text-rose-200 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
                <span>{aiError}</span>
              </div>
              <button
                type="button"
                disabled={loading}
                onClick={handleGenerateChapterDrill}
                className="px-2.5 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-semibold inline-flex items-center gap-1 shrink-0 whitespace-nowrap"
              >
                <RefreshCw className="w-3 h-3" /> Retry
              </button>
            </div>
          )}

          {paperContent && renderPreviewWorkspace()}
        </div>
      )}

      {generatorTab === 'saved' && (
        <div className="no-print space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-3 text-xs">
            <span className="text-slate-600 dark:text-slate-300">
              All generated papers auto-save with their Marking Scheme (MS).
            </span>
            <button
              type="button"
              onClick={onOpenSavedPapers}
              className="font-semibold text-[#2563EB] dark:text-cyan-300 hover:underline whitespace-nowrap"
            >
              Open Full Saved Papers Library →
            </button>
          </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {savedPapers.length === 0 ? (
            <div className="md:col-span-2 lg:col-span-3 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-12 text-center space-y-2">
              <div className="mx-auto w-11 h-11 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-400 flex items-center justify-center">
                <Clock className="w-5 h-5" />
              </div>
              <div className="text-sm font-semibold text-slate-800 dark:text-slate-200">No saved papers yet</div>
              <p className="text-xs text-slate-500">
                Generate a paper in Studio and click &quot;Save&quot; to archive it for offline review &amp; printing.
              </p>
            </div>
          ) : (
            savedPapers.map((sp) => {
              const spTheme = getSubjectTheme(sp.subject);
              return (
                <div
                  key={sp.id}
                  className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-sm flex flex-col justify-between"
                >
                  <div className={`h-1 w-full ${spTheme.stripClass}`} />
                  <div className="p-4 space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="text-[11px] text-slate-500 font-mono-num">
                          {sp.mode} · {sp.setLabel} · {sp.totalMarks}M ({sp.durationMinutes}m)
                        </div>
                        <h3 className="text-sm font-bold text-slate-900 dark:text-white mt-0.5 truncate">{sp.title}</h3>
                      </div>
                      <button
                        type="button"
                        onClick={() => onDeletePaper(sp.id)}
                        aria-label="Delete saved paper"
                        className="p-1.5 text-slate-400 hover:text-rose-600 shrink-0"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="flex items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => {
                          setActiveBenchmarkPdf(null);
                          setPaperTitle(sp.title);
                          setPaperContent(sp.paperContent);
                          setMarkingSchemeContent(sp.markingSchemeContent);
                          setShowMS(false);
                          setGeneratorTab('full-paper');
                          setMobilePane('preview');
                        }}
                        className="flex-1 min-h-[38px] px-3 py-1.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold whitespace-nowrap"
                      >
                        Open Paper
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setActiveBenchmarkPdf(null);
                          setPaperTitle(sp.title);
                          setPaperContent(sp.paperContent);
                          setMarkingSchemeContent(sp.markingSchemeContent);
                          setGeneratorTab('full-paper');
                          setMobilePane('preview');
                          handlePrintPdf('paper');
                        }}
                        className="min-h-[38px] px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
                      >
                        <Printer className="w-3.5 h-3.5" /> Print
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
        </div>
      )}
    </div>
  );
}
