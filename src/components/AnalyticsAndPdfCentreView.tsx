import { useMemo, useRef, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  ArrowRight,
  Award,
  Download,
  ExternalLink,
  FileText,
  FolderOpen,
  Maximize2,
  Minimize2,
  Printer,
  Sparkles,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { NCERT_CHAPTERS } from '../data/ncertCurriculum';
import { AI_ALL_BENCHMARKS, EMBEDDED_SQPS } from '../data/pyqsAndSqps';
import { SST_MAP_LOCATIONS } from '../data/sstMapsData';
import { OFFICIAL_RESOURCE_REGISTRY, SUBJECT_MAP } from '../data/subjectsAndDatesheet';
import { computeCbseGrade, getSubjectTheme } from '../utils/subjectTheme';
import { PdfCanvasViewer, downloadPdfSafely, printCanvasPdfPages } from './PdfCanvasViewer';
import type {
  MistakeEntry,
  MockAttempt,
  NavTabId,
  PersonalNote,
  SavedPaper,
  StudentProfile,
  StudyTarget,
  ToastMessage,
} from '../types/boardmate';

interface AnalyticsViewProps {
  profile: StudentProfile;
  mockAttempts: MockAttempt[];
  mistakes: MistakeEntry[];
  onNavigate?: (tab: NavTabId) => void;
}

export function AnalyticsView({ profile, mockAttempts, mistakes, onNavigate }: AnalyticsViewProps) {
  const subjectData = useMemo(() => {
    return profile.selectedSubjects.map((subId) => {
      const cfg = SUBJECT_MAP[subId];
      const chs = NCERT_CHAPTERS.filter((c) => c.subjectId === subId);
      const done = chs.filter((c) => profile.completedChapters.includes(c.id)).length;
      const pct = chs.length > 0 ? Math.round((done / chs.length) * 100) : 0;
      const theme = getSubjectTheme(subId);
      return {
        subject: cfg?.shortName ?? subId,
        mastery: pct,
        color: theme.hex,
      };
    });
  }, [profile.selectedSubjects, profile.completedChapters]);

  const mockTrendData = useMemo(() => {
    return [...mockAttempts]
      .reverse()
      .slice(-8)
      .map((m, idx) => ({
        label: `Mock ${idx + 1}`,
        scorePct: m.maxScore > 0 ? Math.round((m.score / m.maxScore) * 100) : 0,
        accuracy: m.accuracy,
      }));
  }, [mockAttempts]);

  const mistakeCategoryData = useMemo(() => {
    const counts: Record<string, number> = {};
    mistakes.forEach((m) => {
      counts[m.category] = (counts[m.category] || 0) + 1;
    });
    return Object.entries(counts)
      .map(([category, count]) => ({ category, count }))
      .sort((a, b) => b.count - a.count);
  }, [mistakes]);

  // Interactive CBSE Board % & Best-of-5 Simulator
  const [simScores, setSimScores] = useState<Record<string, { board: number; internal: number }>>(() => {
    const initial: Record<string, { board: number; internal: number }> = {};
    profile.selectedSubjects.forEach((subId) => {
      const cfg = SUBJECT_MAP[subId];
      const matchingMock = mockAttempts.find((m) => m.subject.toLowerCase().includes((cfg?.shortName || '').toLowerCase().split(' ')[0]));
      const mockBoard = matchingMock && matchingMock.maxScore > 0 ? Math.round((matchingMock.score / matchingMock.maxScore) * 80) : 68;
      initial[subId] = { board: Math.min(80, Math.max(0, mockBoard)), internal: 19 };
    });
    return initial;
  });

  const simSummary = useMemo(() => {
    const totals = profile.selectedSubjects.map((subId) => {
      const cfg = SUBJECT_MAP[subId];
      const entry = simScores[subId] ?? { board: 68, internal: 19 };
      const total = Math.min(100, entry.board + entry.internal);
      return { subId, label: cfg?.shortName ?? subId, total, board: entry.board, internal: entry.internal };
    });
    const allAvg = totals.length > 0 ? Math.round((totals.reduce((s, t) => s + t.total, 0) / totals.length) * 10) / 10 : 0;
    const sorted = [...totals].sort((a, b) => b.total - a.total);
    const topFive = sorted.slice(0, 5);
    const bestOf5Avg = topFive.length > 0 ? Math.round((topFive.reduce((s, t) => s + t.total, 0) / topFive.length) * 10) / 10 : 0;
    return { totals, allAvg, bestOf5Avg, gradeInfo: computeCbseGrade(bestOf5Avg) };
  }, [profile.selectedSubjects, simScores]);

  const overallAccuracy =
    profile.questionsAttempted > 0
      ? Math.round((profile.questionsCorrect / profile.questionsAttempted) * 100)
      : 0;

  const avgMockPct =
    mockAttempts.length > 0
      ? Math.round(
          mockAttempts.reduce((acc, m) => acc + (m.maxScore > 0 ? (m.score / m.maxScore) * 100 : 0), 0) /
            mockAttempts.length
        )
      : null;

  const indicativeLow = avgMockPct !== null ? Math.max(40, avgMockPct - 5) : null;
  const indicativeHigh = avgMockPct !== null ? Math.min(99, avgMockPct + 5) : null;

  return (
    <div className="space-y-6 animate-panel-in">
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-gradient-to-r from-emerald-600/10 via-blue-600/10 to-indigo-600/10 dark:from-emerald-950/40 dark:via-blue-950/35 dark:to-indigo-950/40 p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl md:text-2xl font-extrabold text-slate-900 dark:text-white">
            Performance Analytics &amp; Grade Predictor
          </h1>
          <p className="text-xs md:text-sm text-slate-600 dark:text-slate-300 mt-1">
            Visualise subject mastery, mock score trends, mistake patterns, and simulate your Best-of-5 CBSE percentage.
          </p>
        </div>
        <button
          type="button"
          onClick={() => window.print()}
          className="no-print min-h-[40px] px-4 py-2 rounded-xl bg-[#0F2942] dark:bg-[#2563EB] text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
        >
          <Printer className="w-3.5 h-3.5" /> Print Report
        </button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <div className="text-xs text-slate-500">Questions Solved</div>
          <div className="text-2xl font-extrabold font-mono-num mt-1 text-slate-900 dark:text-white">
            {profile.questionsAttempted}
          </div>
          <div className="text-[11px] text-slate-500 font-mono-num mt-0.5">
            {Math.round((profile.studyMinutesTotal / 60) * 10) / 10} hrs focus logged
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <div className="text-xs text-slate-500">Practice Accuracy</div>
          <div className="text-2xl font-extrabold font-mono-num text-emerald-600 dark:text-emerald-400 mt-1">
            {overallAccuracy}%
          </div>
          <div className="text-[11px] text-slate-500 mt-0.5">
            {profile.questionsCorrect} correct
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <div className="text-xs text-slate-500">Active Mistakes</div>
          <div className="text-2xl font-extrabold font-mono-num text-rose-600 dark:text-rose-400 mt-1">
            {mistakes.filter((m) => !m.mastered).length}
          </div>
          <div className="text-[11px] text-slate-500 mt-0.5">
            {mistakes.filter((m) => m.mastered).length} mastered
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <div className="text-xs text-slate-500">Practice Mock Band</div>
          <div className="text-2xl font-extrabold font-mono-num text-[#2563EB] dark:text-blue-400 mt-1">
            {indicativeLow !== null ? `${indicativeLow}–${indicativeHigh}%` : '—'}
          </div>
          {indicativeLow === null && onNavigate ? (
            <button
              type="button"
              onClick={() => onNavigate('mock-tests')}
              className="mt-0.5 text-[11px] font-semibold text-[#2563EB] dark:text-blue-400 hover:underline inline-flex items-center gap-1"
            >
              Take first mock <ArrowRight className="w-3 h-3" />
            </button>
          ) : (
            <div className="text-[10px] text-slate-400 mt-0.5">Based on mock attempts</div>
          )}
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 space-y-3">
          <h2 className="text-sm font-bold text-slate-900 dark:text-white">Subject Mastery (%)</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={subjectData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#64748b" opacity={0.18} />
                <XAxis dataKey="subject" tick={{ fontSize: 11 }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="mastery" radius={[6, 6, 0, 0]}>
                  {subjectData.map((entry) => (
                    <Cell key={entry.subject} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 space-y-3">
          <h2 className="text-sm font-bold text-slate-900 dark:text-white">Mock Score &amp; Accuracy Trend</h2>
          {mockTrendData.length === 0 ? (
            <div className="h-64 flex flex-col items-center justify-center text-center gap-3 px-4">
              <p className="text-xs text-slate-500 max-w-xs">
                Complete a test in the Mock Test Centre to plot your real score progression and accuracy curve.
              </p>
              {onNavigate && (
                <button
                  type="button"
                  onClick={() => onNavigate('mock-tests')}
                  className="px-4 py-2 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white text-xs font-semibold inline-flex items-center gap-1.5"
                >
                  Open Mock Tests <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          ) : (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={mockTrendData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#64748b" opacity={0.18} />
                  <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Line type="monotone" dataKey="scorePct" stroke="#2563EB" strokeWidth={2.5} name="Score %" />
                  <Line type="monotone" dataKey="accuracy" stroke="#10B981" strokeWidth={2} name="Accuracy %" />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      {/* Interactive CBSE Board % & Best-of-5 Grade Predictor */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Award className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              CBSE Board Target &amp; Best-of-5 Calculator
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Slide your expected Theory (80M) + Internal (20M) scores per subject to simulate your final CBSE grade band.
            </p>
          </div>
          <div className={`px-4 py-2.5 rounded-xl border flex items-center gap-3 ${simSummary.gradeInfo.bgClass}`}>
            <div>
              <div className="text-[10px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                Best-of-5 %
              </div>
              <div className={`text-2xl font-extrabold font-mono-num leading-none ${simSummary.gradeInfo.textClass}`}>
                {simSummary.bestOf5Avg}%
              </div>
            </div>
            <div className="border-l border-slate-300/60 dark:border-slate-700 pl-3">
              <div className={`text-sm font-extrabold ${simSummary.gradeInfo.textClass}`}>
                Grade {simSummary.gradeInfo.grade}
              </div>
              <div className="text-[11px] text-slate-600 dark:text-slate-300">{simSummary.gradeInfo.remark}</div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {simSummary.totals.map((row) => {
            const theme = getSubjectTheme(row.subId);
            return (
              <div
                key={row.subId}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/30 p-3.5 space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className={`text-xs font-bold ${theme.textClass}`}>{row.label}</span>
                  <span className="text-sm font-extrabold font-mono-num text-slate-900 dark:text-white">
                    {row.total}/100
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-3 text-[11px]">
                  <label className="space-y-1">
                    <div className="flex justify-between text-slate-500">
                      <span>Board (80M)</span>
                      <span className="font-mono-num font-semibold text-slate-800 dark:text-slate-200">{row.board}</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={80}
                      value={row.board}
                      onChange={(e) =>
                        setSimScores((prev) => ({
                          ...prev,
                          [row.subId]: { ...(prev[row.subId] ?? { board: 68, internal: 19 }), board: Number(e.target.value) },
                        }))
                      }
                      className="w-full accent-[#2563EB]"
                    />
                  </label>
                  <label className="space-y-1">
                    <div className="flex justify-between text-slate-500">
                      <span>Internal (20M)</span>
                      <span className="font-mono-num font-semibold text-slate-800 dark:text-slate-200">{row.internal}</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={20}
                      value={row.internal}
                      onChange={(e) =>
                        setSimScores((prev) => ({
                          ...prev,
                          [row.subId]: { ...(prev[row.subId] ?? { board: 68, internal: 19 }), internal: Number(e.target.value) },
                        }))
                      }
                      className="w-full accent-emerald-600"
                    />
                  </label>
                </div>
              </div>
            );
          })}
        </div>
        <div className="text-xs text-slate-500 dark:text-slate-400 font-mono-num">
          Overall average across all {simSummary.totals.length} subjects: <strong>{simSummary.allAvg}%</strong> · Goal set: <strong>{profile.targetPercentage}%</strong>
        </div>
      </section>

      {/* Mistake Breakdown */}
      {mistakeCategoryData.length > 0 && (
        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 space-y-3">
          <h2 className="text-sm font-bold text-slate-900 dark:text-white">Mistake Root-Cause Breakdown</h2>
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={mistakeCategoryData} layout="vertical" margin={{ left: 16 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#64748b" opacity={0.18} />
                <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11 }} />
                <YAxis type="category" dataKey="category" width={110} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="count" fill="#E11D48" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      )}
    </div>
  );
}

interface PdfDocumentCentreViewProps {
  profile: StudentProfile;
  savedPapers: SavedPaper[];
  targets: StudyTarget[];
  mistakes: MistakeEntry[];
  personalNotes: PersonalNote[];
  mockAttempts: MockAttempt[];
  onOpenPaper: () => void;
  onOpenMaps: () => void;
  onOpenLibrary: () => void;
  onToast?: (title: string, tone?: ToastMessage['tone']) => void;
}

export function PdfDocumentCentreView({
  profile,
  savedPapers,
  targets,
  mistakes,
  personalNotes,
  mockAttempts,
  onOpenPaper,
  onOpenMaps,
  onOpenLibrary,
  onToast,
}: PdfDocumentCentreViewProps) {
  const [previewPdf, setPreviewPdf] = useState<{ url: string; title: string; filename: string } | null>(null);
  const [previewZoom, setPreviewZoom] = useState(100);
  const [previewFullScreen, setPreviewFullScreen] = useState(false);
  const modalPdfRef = useRef<HTMLDivElement | null>(null);

  const openModalPdf = (url: string, title: string, filename: string) => {
    setPreviewPdf({ url, title, filename });
    setPreviewZoom(100);
    document.body.style.overflow = 'hidden';
  };

  const closeModalPdf = () => {
    setPreviewPdf(null);
    setPreviewFullScreen(false);
    document.body.style.overflow = '';
  };

  const handleSafeDownload = async (url: string, filename: string) => {
    try {
      await downloadPdfSafely(url, filename);
      onToast?.(`Downloading ${filename}`, 'success');
    } catch {
      onToast?.(`Could not download ${filename}. Please retry.`, 'error');
    }
  };

  const handleExportBackup = () => {
    try {
      const payload = {
        exportedAt: new Date().toISOString(),
        session: 'CBSE Class 10 (2026-27)',
        profile,
        targets,
        savedPapers,
        mistakes,
        personalNotes,
        mockAttempts,
      };
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `boardmate10-backup-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      onToast?.('Backup exported as JSON.', 'success');
    } catch {
      onToast?.('Backup export failed.', 'error');
    }
  };

  return (
    <div className="space-y-6 animate-panel-in">
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-gradient-to-r from-slate-100 via-blue-50/70 to-indigo-50/70 dark:from-slate-900 dark:via-blue-950/35 dark:to-indigo-950/30 p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl md:text-2xl font-extrabold text-slate-900 dark:text-white">
            PDF, Document &amp; Source Centre
          </h1>
          <p className="text-xs md:text-sm text-slate-600 dark:text-slate-300 mt-1">
            All 25 embedded 2026–27 PDFs (10 Official CBSE + 15 AI Practice Sets 01–03), printable packs, and verified CBSE portals.
          </p>
        </div>

        <button
          type="button"
          onClick={handleExportBackup}
          className="min-h-[42px] px-4 py-2 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
        >
          <Download className="w-4 h-4" /> Export Study Backup
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-2">
          <div className="text-xs text-slate-500">Saved AI Papers</div>
          <div className="text-2xl font-extrabold font-mono-num">{savedPapers.length}</div>
          <button
            type="button"
            onClick={onOpenPaper}
            className="text-xs font-semibold text-[#2563EB] dark:text-blue-400 hover:underline"
          >
            Open AI Paper Studio
          </button>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-2">
          <div className="text-xs text-slate-500">Printable SST Maps (2026–27)</div>
          <div className="text-2xl font-extrabold font-mono-num text-amber-600 dark:text-amber-400">
            {SST_MAP_LOCATIONS.length} Pins
          </div>
          <button
            type="button"
            onClick={onOpenMaps}
            className="text-xs font-semibold text-[#2563EB] dark:text-blue-400 hover:underline"
          >
            Print Blank / Labelled India Map
          </button>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-2">
          <div className="text-xs text-slate-500">Weekly Report Sheet</div>
          <div className="text-2xl font-extrabold font-mono-num text-emerald-600 dark:text-emerald-400">
            {mockAttempts.length} Mocks
          </div>
          <button
            type="button"
            onClick={() => window.print()}
            className="text-xs font-semibold text-[#2563EB] dark:text-blue-400 hover:underline inline-flex items-center gap-1"
          >
            <Printer className="w-3.5 h-3.5" /> Print Current View (A4)
          </button>
        </div>
      </div>

      {/* Direct PDF Vault */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
        <div className="px-4 sm:px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              2026–27 Official CBSE PDFs &amp; AI Practice Sets (01–03)
            </h2>
            <p className="text-xs text-slate-500">
              Edge-proof built-in canvas reader with A4 printing and direct downloads.
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenLibrary}
            className="min-h-[38px] px-3 py-1.5 rounded-lg bg-[#0F2942] hover:bg-[#173B5E] text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
          >
            <FolderOpen className="w-3.5 h-3.5" /> Open In-App Library
          </button>
        </div>

        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          {EMBEDDED_SQPS.map((doc) => {
            const subjectBenches = AI_ALL_BENCHMARKS.filter((b) => b.subjectId === doc.subjectId).sort((a, b) =>
              (a.setNumber ?? '02').localeCompare(b.setNumber ?? '02')
            );
            const theme = getSubjectTheme(doc.subjectId);
            return (
              <div
                key={doc.id}
                className="px-4 sm:px-5 py-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3 text-xs"
              >
                <div className="flex items-start gap-3">
                  <div className={`w-1 self-stretch rounded-full shrink-0 ${theme.stripClass}`} />
                  <div className="space-y-0.5">
                    <div className="font-bold text-slate-900 dark:text-white">
                      {doc.subjectLabel} · <span className="font-mono-num text-slate-500">Code {doc.code}</span>
                    </div>
                    <div className="text-slate-500 dark:text-slate-400">
                      Official CBSE 2026–27 SQP + Marking Scheme
                      {subjectBenches.length > 0 ? ` · ${subjectBenches.length} AI Practice Sets (01–03)` : ''}
                    </div>
                  </div>
                </div>

                <div className="w-full lg:w-auto space-y-2 lg:space-y-0 lg:flex lg:flex-wrap lg:items-center lg:gap-2">
                  {(doc.officialPaperPdfUrl || doc.officialMsPdfUrl) && (
                    <div className="grid grid-cols-2 gap-2 lg:flex lg:items-center lg:gap-2">
                      {doc.officialPaperPdfUrl && (
                        <div className="flex w-full lg:w-auto rounded-lg border border-slate-200 dark:border-slate-700 overflow-hidden">
                          <button
                            type="button"
                            onClick={() =>
                              openModalPdf(
                                doc.officialPaperPdfUrl!,
                                `${doc.subjectLabel} — Official CBSE SQP (2026–27)`,
                                `CBSE-Official-SQP-${doc.code}-2026-27.pdf`
                              )
                            }
                            className="flex-1 min-w-0 justify-center min-h-[36px] px-2 sm:px-2.5 py-1.5 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-[11px] sm:text-xs font-medium inline-flex items-center gap-1 whitespace-nowrap"
                          >
                            <FileText className="w-3.5 h-3.5 shrink-0 text-[#2563EB]" /> Official SQP
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              void handleSafeDownload(
                                doc.officialPaperPdfUrl!,
                                `CBSE-Official-SQP-${doc.code}-2026-27.pdf`
                              )
                            }
                            title="Download Official SQP PDF"
                            className="shrink-0 w-8 sm:w-9 justify-center min-h-[36px] border-l border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700 inline-flex items-center"
                          >
                            <Download className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}

                      {doc.officialMsPdfUrl && (
                        <div className="flex w-full lg:w-auto rounded-lg border border-slate-200 dark:border-slate-700 overflow-hidden">
                          <button
                            type="button"
                            onClick={() =>
                              openModalPdf(
                                doc.officialMsPdfUrl!,
                                `${doc.subjectLabel} — Official Marking Scheme (2026–27)`,
                                `CBSE-Official-MS-${doc.code}-2026-27.pdf`
                              )
                            }
                            className="flex-1 min-w-0 justify-center min-h-[36px] px-2 sm:px-2.5 py-1.5 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-[11px] sm:text-xs font-medium inline-flex items-center gap-1 whitespace-nowrap"
                          >
                            <FileText className="w-3.5 h-3.5 shrink-0 text-emerald-600" /> Official MS
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              void handleSafeDownload(
                                doc.officialMsPdfUrl!,
                                `CBSE-Official-MS-${doc.code}-2026-27.pdf`
                              )
                            }
                            title="Download Official MS PDF"
                            className="shrink-0 w-8 sm:w-9 justify-center min-h-[36px] border-l border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700 inline-flex items-center"
                          >
                            <Download className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}
                    </div>
                  )}

                  {subjectBenches.length > 0 && (
                    <div className="grid grid-cols-3 gap-1.5 sm:gap-2 lg:flex lg:items-center lg:gap-2">
                      {subjectBenches.map((bench) => {
                        const setNum = bench.setNumber ?? '02';
                        return (
                          <div key={bench.id} className="flex w-full lg:w-auto rounded-lg border border-blue-200 dark:border-blue-900 overflow-hidden">
                            <button
                              type="button"
                              onClick={() =>
                                openModalPdf(
                                  bench.pdfUrl,
                                  `${doc.subjectLabel} — AI Competency ${bench.setTag} Practice Paper`,
                                  `BoardMate-Set${setNum}-Practice-${doc.code}-2026-27.pdf`
                                )
                              }
                              className="flex-1 min-w-0 justify-center min-h-[34px] sm:min-h-[36px] px-1 sm:px-2.5 py-1.5 bg-blue-50 dark:bg-blue-950/40 text-[#2563EB] dark:text-blue-300 hover:bg-blue-100 dark:hover:bg-blue-900/50 text-[11px] sm:text-xs font-medium inline-flex items-center gap-1 whitespace-nowrap"
                            >
                              <Sparkles className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" /> {bench.setTag}
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                void handleSafeDownload(
                                  bench.pdfUrl,
                                  `BoardMate-Set${setNum}-Practice-${doc.code}-2026-27.pdf`
                                )
                              }
                              title={`Download ${bench.setTag} Practice PDF`}
                              className="shrink-0 w-7 sm:w-8 justify-center min-h-[34px] sm:min-h-[36px] border-l border-blue-200 dark:border-blue-900 bg-blue-50 dark:bg-blue-950/40 text-[#2563EB] dark:text-blue-300 hover:bg-blue-100 dark:hover:bg-blue-900/50 inline-flex items-center"
                            >
                              <Download className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Verified Official Academic Source Registry */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
        <div className="px-4 sm:px-5 py-4 border-b border-slate-200 dark:border-slate-800">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Verified Academic Source Registry (Session 2026–27)
          </h2>
          <p className="text-xs text-slate-500">
            All blueprints, chapters, and map locations trace to official CBSE &amp; NCERT portals.
          </p>
        </div>
        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          {OFFICIAL_RESOURCE_REGISTRY.map((src) => (
            <div key={src.url} className="px-4 sm:px-5 py-3 flex flex-wrap items-center justify-between gap-2 text-xs">
              <div>
                <div className="font-semibold text-slate-900 dark:text-white">{src.title}</div>
                <div className="text-slate-500">
                  Session {src.session} · {src.status}
                </div>
              </div>
              <a
                href={src.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#2563EB] dark:text-blue-400 font-semibold inline-flex items-center gap-1 hover:underline"
              >
                Visit Portal <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          ))}
        </div>
      </div>

      {/* Built-in Edge-Proof Canvas PDF Viewer Modal */}
      {previewPdf && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 flex items-center justify-center p-0 sm:p-4">
          <div
            className={`bg-white dark:bg-slate-900 sm:rounded-2xl border border-slate-200 dark:border-slate-800 flex flex-col overflow-hidden ${
              previewFullScreen ? 'w-full h-full sm:rounded-none' : 'w-full h-full sm:max-w-6xl sm:h-[92vh]'
            }`}
          >
            <div className="no-print px-3 sm:px-4 py-2.5 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 bg-slate-50 dark:bg-slate-900">
              <div className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white truncate max-w-[65vw] sm:max-w-md">
                {previewPdf.title}
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setPreviewZoom((z) => Math.max(60, z - 15))}
                  className="min-w-[34px] min-h-[34px] rounded-lg border border-slate-200 dark:border-slate-700 inline-flex items-center justify-center"
                  title="Zoom out"
                >
                  <ZoomOut className="w-4 h-4" />
                </button>
                <span className="text-xs font-mono-num px-1">{previewZoom}%</span>
                <button
                  type="button"
                  onClick={() => setPreviewZoom((z) => Math.min(180, z + 15))}
                  className="min-w-[34px] min-h-[34px] rounded-lg border border-slate-200 dark:border-slate-700 inline-flex items-center justify-center"
                  title="Zoom in"
                >
                  <ZoomIn className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => void handleSafeDownload(previewPdf.url, previewPdf.filename)}
                  className="min-h-[34px] px-2.5 py-1.5 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-medium inline-flex items-center gap-1 whitespace-nowrap"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Download</span>
                </button>
                <button
                  type="button"
                  onClick={() => printCanvasPdfPages(modalPdfRef.current, previewPdf.title)}
                  className="min-h-[34px] px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium inline-flex items-center gap-1 whitespace-nowrap"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Print A4</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewFullScreen((f) => !f)}
                  className="hidden sm:inline-flex min-w-[34px] min-h-[34px] rounded-lg border border-slate-200 dark:border-slate-700 items-center justify-center"
                  title="Toggle Fullscreen"
                >
                  {previewFullScreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
                </button>
                <button
                  type="button"
                  onClick={closeModalPdf}
                  aria-label="Close PDF preview"
                  className="min-w-[34px] min-h-[34px] rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-rose-50 hover:text-rose-600 inline-flex items-center justify-center"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
            <div className="flex-1 min-h-0 overflow-auto bg-slate-100 dark:bg-slate-950">
              <PdfCanvasViewer
                url={previewPdf.url}
                title={previewPdf.title}
                zoomPercent={previewZoom}
                containerRef={modalPdfRef}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
