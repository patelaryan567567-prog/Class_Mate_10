import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Bookmark,
  Check,
  Columns2,
  Download,
  ExternalLink,
  FileText,
  FileUp,
  Maximize2,
  Minimize2,
  PlusCircle,
  Printer,
  Search,
  Sparkles,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { AI_ALL_BENCHMARKS, EMBEDDED_SQPS, PYQ_BANK } from '../data/pyqsAndSqps';
import { SUBJECT_CONFIGS, SUBJECT_MAP } from '../data/subjectsAndDatesheet';
import { getSubjectTheme } from '../utils/subjectTheme';
import { MathContent } from './MathContent';
import { PdfCanvasViewer, downloadPdfSafely, printCanvasPdfPages } from './PdfCanvasViewer';
import { PaperExamTimer } from './PaperExamTimer';
import type { AiBenchmarkPaper, EmbeddedSqpDoc, MistakeCategory, PyqQuestion, SubjectId } from '../types/boardmate';

interface PyqSqpLibraryViewProps {
  bookmarkedIds: string[];
  onToggleBookmark: (pyq: PyqQuestion) => void;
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

type DocViewerMode = 'paper' | 'ms' | 'split' | 'pdf-paper' | 'pdf-ms' | 'pdf-ai';

export function PyqSqpLibraryView({
  bookmarkedIds,
  onToggleBookmark,
  onAddMistake,
  onToast,
}: PyqSqpLibraryViewProps) {
  const [libraryTab, setLibraryTab] = useState<'sqps' | 'benchmarks' | 'pyqs'>('sqps');
  const [benchSetFilter, setBenchSetFilter] = useState<'all' | '01' | '02' | '03'>('all');

  // SQP Modal Viewer (Interactive HTML + Direct Official/AI PDF Tabs)
  const [activeDoc, setActiveDoc] = useState<EmbeddedSqpDoc | null>(null);
  const [docMode, setDocMode] = useState<DocViewerMode>('paper');
  const [docZoom, setDocZoom] = useState(100);
  const [docFullScreen, setDocFullScreen] = useState(false);

  // PYQ Filters
  const [pyqSubject, setPyqSubject] = useState<'all' | SubjectId>('all');
  const [pyqYear, setPyqYear] = useState<'all' | number>('all');
  const [pyqMarks, setPyqMarks] = useState<'all' | number>('all');
  const [competencyOnly, setCompetencyOnly] = useState(false);
  const [bookmarkedOnly, setBookmarkedOnly] = useState(false);
  const [pyqSearch, setPyqSearch] = useState('');
  const [revealedPyqs, setRevealedPyqs] = useState<Record<string, boolean>>({});

  // Local & Standalone PDF Reader Modal (Edge-proof Uint8Array/URL canvas renderer)
  const [localPdfData, setLocalPdfData] = useState<Uint8Array | null>(null);
  const [localPdfUrl, setLocalPdfUrl] = useState<string | null>(null);
  const [pdfFileName, setPdfFileName] = useState('');
  const [pdfZoom, setPdfZoom] = useState(100);
  const [pdfFullScreen, setPdfFullScreen] = useState(false);

  const docPdfContainerRef = useRef<HTMLDivElement | null>(null);
  const localPdfContainerRef = useRef<HTMLDivElement | null>(null);
  const docScrollRef = useRef<HTMLDivElement | null>(null);
  const docMsRef = useRef<HTMLDivElement | null>(null);
  const pendingDocScrollRef = useRef<'paper' | 'ms' | null>(null);

  useEffect(() => {
    const target = pendingDocScrollRef.current;
    if (!target || !activeDoc) return;
    pendingDocScrollRef.current = null;
    const t = window.setTimeout(() => {
      const container = docScrollRef.current;
      if (!container) return;
      if (target === 'paper') {
        container.scrollTo({ top: 0, behavior: 'smooth' });
      } else if (docMsRef.current) {
        const cRect = container.getBoundingClientRect();
        const tRect = docMsRef.current.getBoundingClientRect();
        const nextTop = Math.max(0, container.scrollTop + (tRect.top - cRect.top) - 16);
        container.scrollTo({ top: nextTop, behavior: 'smooth' });
      }
    }, 70);
    return () => window.clearTimeout(t);
  }, [activeDoc, docMode]);

  const closeDocViewer = () => {
    setActiveDoc(null);
    setDocFullScreen(false);
    setDocZoom(100);
    document.body.style.overflow = '';
  };

  const openSqpModal = (doc: EmbeddedSqpDoc, mode: DocViewerMode) => {
    setActiveDoc(doc);
    setDocMode(mode);
    setDocZoom(100);
    document.body.style.overflow = 'hidden';
    pendingDocScrollRef.current = mode === 'ms' ? 'ms' : mode === 'paper' ? 'paper' : null;
  };

  const handleSwitchDocMode = (mode: DocViewerMode) => {
    if (mode === 'paper' && docMode === 'paper') {
      docScrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (mode === 'ms' && (docMode === 'ms' || docMode === 'split') && docMsRef.current && docScrollRef.current) {
      const cRect = docScrollRef.current.getBoundingClientRect();
      const tRect = docMsRef.current.getBoundingClientRect();
      const nextTop = Math.max(0, docScrollRef.current.scrollTop + (tRect.top - cRect.top) - 16);
      docScrollRef.current.scrollTo({ top: nextTop, behavior: 'smooth' });
      return;
    }
    setDocMode(mode);
    if (mode === 'ms') pendingDocScrollRef.current = 'ms';
    if (mode === 'paper') pendingDocScrollRef.current = 'paper';
  };

  const openBenchmarkPaper = (bench: AiBenchmarkPaper) => {
    setLocalPdfData(null);
    setLocalPdfUrl(bench.pdfUrl);
    setPdfFileName(`${bench.title}.pdf`);
    setPdfZoom(100);
    document.body.style.overflow = 'hidden';
  };

  const handleLocalPdfSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const buffer = await file.arrayBuffer();
      setLocalPdfData(new Uint8Array(buffer));
      setLocalPdfUrl(null);
      setPdfFileName(file.name);
      setPdfZoom(100);
      document.body.style.overflow = 'hidden';
    } catch {
      onToast('Could not read the selected PDF file.', 'error');
    } finally {
      e.target.value = '';
    }
  };

  const closeLocalPdf = () => {
    setLocalPdfData(null);
    setLocalPdfUrl(null);
    setPdfFileName('');
    setPdfFullScreen(false);
    document.body.style.overflow = '';
  };

  const handleSafeDownload = async (source: string | Uint8Array, filename: string) => {
    try {
      await downloadPdfSafely(source, filename);
      onToast(`Downloaded ${filename}`, 'success');
    } catch {
      onToast('Download failed. Please retry.', 'error');
    }
  };

  const filteredPyqs = useMemo(() => {
    const q = pyqSearch.trim().toLowerCase();
    return PYQ_BANK.filter((item) => {
      if (pyqSubject !== 'all' && item.subjectId !== pyqSubject) return false;
      if (pyqYear !== 'all' && item.year !== pyqYear) return false;
      if (pyqMarks !== 'all' && item.marks !== pyqMarks) return false;
      if (competencyOnly && !item.isCompetency) return false;
      if (bookmarkedOnly && !bookmarkedIds.includes(item.id)) return false;
      if (
        q &&
        !item.question.toLowerCase().includes(q) &&
        !item.chapter.toLowerCase().includes(q) &&
        !item.topic.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [pyqSubject, pyqYear, pyqMarks, competencyOnly, bookmarkedOnly, bookmarkedIds, pyqSearch]);

  const allFilteredExpanded = filteredPyqs.length > 0 && filteredPyqs.every((p) => revealedPyqs[p.id]);

  const toggleExpandAll = () => {
    if (allFilteredExpanded) {
      setRevealedPyqs({});
    } else {
      const next: Record<string, boolean> = { ...revealedPyqs };
      filteredPyqs.forEach((p) => {
        next[p.id] = true;
      });
      setRevealedPyqs(next);
    }
  };

  const activePdfUrl = useMemo(() => {
    if (!activeDoc) return null;
    if (docMode === 'pdf-paper') return activeDoc.officialPaperPdfUrl ?? null;
    if (docMode === 'pdf-ms') return activeDoc.officialMsPdfUrl ?? null;
    if (docMode === 'pdf-ai') return activeDoc.aiBenchmarkPdfUrl ?? null;
    return null;
  }, [activeDoc, docMode]);

  const activePdfDownloadName = useMemo(() => {
    if (!activeDoc) return 'CBSE-Class10-2026-27.pdf';
    if (docMode === 'pdf-paper') return `CBSE-Official-SQP-${activeDoc.code}-2026-27.pdf`;
    if (docMode === 'pdf-ms') return `CBSE-Official-MS-${activeDoc.code}-2026-27.pdf`;
    return `BoardMate-Set02-Practice-${activeDoc.code}-2026-27.pdf`;
  }, [activeDoc, docMode]);

  return (
    <div className="space-y-6 animate-panel-in">
      {/* Header Banner */}
      <div className="rounded-2xl bg-gradient-to-r from-[#0F2942] via-[#173B63] to-[#1D4ED8] text-white p-5 sm:p-6 shadow-sm space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-blue-200">
              CBSE Class X · 2026–27 Question Vault
            </div>
            <h1 className="text-xl md:text-2xl font-bold">
              Official SQPs, Practice Sets 01–03 &amp; PYQ Bank
            </h1>
            <p className="text-xs md:text-sm text-blue-100/90 max-w-2xl">
              10 official CBSE Sample Papers &amp; Marking Schemes, 15 ready-to-use AI Practice PDFs (Sets 01, 02 &amp; 03), searchable PYQs, and Edge-safe built-in PDF reader.
            </p>
          </div>

          <label className="min-h-[42px] px-4 py-2 rounded-xl bg-white text-[#0F2942] hover:bg-blue-50 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 shadow-sm">
            <FileUp className="w-4 h-4" />
            Open Local PDF
            <input type="file" accept="application/pdf" onChange={handleLocalPdfSelect} className="hidden" />
          </label>
        </div>

        <div className="flex items-center gap-1.5 p-1 rounded-xl bg-white/15 backdrop-blur-sm overflow-x-auto no-scrollbar max-w-fit">
          <button
            type="button"
            onClick={() => setLibraryTab('sqps')}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 ${
              libraryTab === 'sqps' ? 'bg-white text-slate-900 shadow-sm' : 'text-white/90 hover:bg-white/10'
            }`}
          >
            Official SQPs (2026–27)
          </button>
          <button
            type="button"
            onClick={() => setLibraryTab('benchmarks')}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 ${
              libraryTab === 'benchmarks' ? 'bg-white text-[#2563EB] shadow-sm' : 'text-white/90 hover:bg-white/10'
            }`}
          >
            Sets 01–03 (15 PDFs)
          </button>
          <button
            type="button"
            onClick={() => setLibraryTab('pyqs')}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 ${
              libraryTab === 'pyqs' ? 'bg-white text-slate-900 shadow-sm' : 'text-white/90 hover:bg-white/10'
            }`}
          >
            PYQ Bank ({PYQ_BANK.length})
          </button>
        </div>
      </div>

      {/* Single Official Source Banner */}
      <div className="rounded-xl border border-blue-200 dark:border-blue-900/60 bg-blue-50/70 dark:bg-blue-950/30 p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="text-xs text-slate-800 dark:text-slate-100">
          <strong>Official CBSE Academic Portal:</strong> Official 2026–27 Class X SQP &amp; Marking Scheme PDFs are embedded directly below for instant in-app reading, separate from AI Practice Sets 01–03.
        </div>
        <div className="flex flex-wrap items-center gap-3 text-xs font-semibold shrink-0">
          <a
            href="https://cbseacademic.nic.in/SQP_CLASSX_2026-27.html"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#2563EB] dark:text-blue-400 hover:underline inline-flex items-center gap-1 whitespace-nowrap"
          >
            CBSE 2026–27 SQPs <ExternalLink className="w-3.5 h-3.5" />
          </a>
          <a
            href="https://www.cbse.gov.in/cbsenew/question-paper.html"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#2563EB] dark:text-blue-400 hover:underline inline-flex items-center gap-1 whitespace-nowrap"
          >
            CBSE PYQ Archive <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>

      {libraryTab === 'sqps' && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {EMBEDDED_SQPS.map((doc) => {
            const theme = getSubjectTheme(doc.subjectId);
            return (
              <div
                key={doc.id}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden flex flex-col justify-between shadow-sm"
              >
                <div className={`h-1.5 w-full ${theme.stripClass}`} />
                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-mono-num font-semibold text-slate-500 dark:text-slate-400">
                        Code {doc.code} · {doc.maxMarks}M · {doc.timeAllowed}
                      </span>
                      <span className="text-[11px] font-bold text-emerald-700 dark:text-emerald-400">
                        Official CBSE
                      </span>
                    </div>
                    <div>
                      <h2 className="text-base font-bold text-slate-900 dark:text-white">{doc.subjectLabel}</h2>
                      <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">{doc.sourceTitle}</p>
                    </div>

                    {doc.competencyBreakdown && (
                      <div className={`text-[11px] font-medium ${theme.textClass} ${theme.softBgClass} rounded-lg px-3 py-1.5`}>
                        {doc.competencyBreakdown}
                      </div>
                    )}

                    {doc.blueprintSections && doc.blueprintSections.length > 0 && (
                      <div className="space-y-1 pt-1">
                        {doc.blueprintSections.map((sec) => (
                          <div
                            key={sec.label}
                            className="flex items-center justify-between text-[11px] text-slate-600 dark:text-slate-400 border-b border-slate-100 dark:border-slate-800/70 pb-1 last:border-b-0"
                          >
                            <span className="truncate pr-2">{sec.label}</span>
                            <span className="font-mono-num font-semibold text-slate-800 dark:text-slate-200 shrink-0">
                              {sec.questions} · {sec.marks}M
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="space-y-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => openSqpModal(doc, 'paper')}
                        className={`min-h-[40px] py-2 px-3 rounded-xl ${theme.stripClass} hover:opacity-95 text-white text-xs font-semibold whitespace-nowrap`}
                      >
                        Interactive Paper
                      </button>
                      <button
                        type="button"
                        onClick={() => openSqpModal(doc, 'ms')}
                        className="min-h-[40px] py-2 px-3 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-semibold whitespace-nowrap"
                      >
                        Interactive MS
                      </button>
                    </div>

                    {(doc.officialPaperPdfUrl || doc.officialMsPdfUrl || doc.aiBenchmarkPdfUrl) && (
                      <div className="grid grid-cols-3 gap-1.5">
                        {doc.officialPaperPdfUrl && (
                          <button
                            type="button"
                            onClick={() => openSqpModal(doc, 'pdf-paper')}
                            className="min-h-[36px] py-1.5 px-2 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-[11px] font-semibold text-slate-800 dark:text-slate-200 inline-flex items-center justify-center gap-1 whitespace-nowrap"
                          >
                            <FileText className="w-3 h-3 text-[#2563EB]" /> SQP PDF
                          </button>
                        )}
                        {doc.officialMsPdfUrl && (
                          <button
                            type="button"
                            onClick={() => openSqpModal(doc, 'pdf-ms')}
                            className="min-h-[36px] py-1.5 px-2 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-[11px] font-semibold text-slate-800 dark:text-slate-200 inline-flex items-center justify-center gap-1 whitespace-nowrap"
                          >
                            <FileText className="w-3 h-3 text-emerald-600" /> MS PDF
                          </button>
                        )}
                        {doc.aiBenchmarkPdfUrl && (
                          <button
                            type="button"
                            onClick={() => openSqpModal(doc, 'pdf-ai')}
                            className={`min-h-[36px] py-1.5 px-2 rounded-lg ${theme.softBgClass} ${theme.textClass} text-[11px] font-semibold inline-flex items-center justify-center gap-1 whitespace-nowrap`}
                          >
                            <Sparkles className="w-3 h-3" /> Set 02
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {libraryTab === 'benchmarks' && (
        <div className="space-y-4">
          <div className="rounded-xl border border-amber-200 dark:border-amber-900/60 bg-amber-50/75 dark:bg-amber-950/30 p-4 flex flex-wrap items-center justify-between gap-3 text-xs text-amber-950 dark:text-amber-100">
            <div>
              <strong>AI Practice Benchmark Papers (Sets 01, 02 &amp; 03 — Not Official CBSE Releases):</strong> 15 model papers aligned strictly to the 2026–27 CBSE blueprint (50% Competency, 20% MCQ, 30% Constructed).
            </div>
            <div className="flex items-center gap-1 p-0.5 rounded-lg bg-white/80 dark:bg-slate-900/80 border border-amber-200/80 dark:border-amber-800 shrink-0">
              {([
                { id: 'all', label: 'All (15)' },
                { id: '01', label: 'Set 01' },
                { id: '02', label: 'Set 02' },
                { id: '03', label: 'Set 03' },
              ] as const).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setBenchSetFilter(opt.id)}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-semibold whitespace-nowrap ${
                    benchSetFilter === opt.id
                      ? 'bg-[#2563EB] text-white shadow-sm'
                      : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {AI_ALL_BENCHMARKS.filter((b) => benchSetFilter === 'all' || (b.setNumber ?? '02') === benchSetFilter).map((bench) => {
              const theme = getSubjectTheme(bench.subjectId);
              const setNum = bench.setNumber ?? '02';
              return (
                <div
                  key={bench.id}
                  className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden flex flex-col justify-between shadow-sm"
                >
                  <div className={`h-1.5 w-full ${theme.stripClass}`} />
                  <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-mono-num text-slate-500 dark:text-slate-400">
                          Code {bench.code} · {bench.pages} Pages · {bench.maxMarks}M
                        </span>
                        <span className={`text-[11px] font-bold ${theme.textClass}`}>
                          {bench.setTag}
                        </span>
                      </div>
                      <div>
                        <h2 className="text-base font-bold text-slate-900 dark:text-white">{bench.subjectLabel}</h2>
                        <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">{bench.title}</p>
                      </div>
                      <div className={`text-[11px] font-medium ${theme.textClass} ${theme.softBgClass} rounded-lg px-3 py-1.5`}>
                        {bench.competencyBreakdown}
                      </div>
                      <ul className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
                        {bench.highlights.map((hl, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <Check className={`w-3.5 h-3.5 ${theme.textClass} mt-0.5 shrink-0`} />
                            <span>{hl}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="flex items-center gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                      <button
                        type="button"
                        onClick={() => openBenchmarkPaper(bench)}
                        className={`flex-1 min-h-[40px] py-2 px-3 rounded-xl ${theme.stripClass} hover:opacity-95 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap`}
                      >
                        <FileText className="w-3.5 h-3.5" /> Preview {bench.setTag}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSafeDownload(bench.pdfUrl, `BoardMate-Set${setNum}-${bench.code}-2026-27.pdf`)}
                        className="min-h-[40px] py-2 px-3 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-semibold inline-flex items-center gap-1 whitespace-nowrap"
                      >
                        <Download className="w-3.5 h-3.5" /> PDF
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {libraryTab === 'pyqs' && (
        <div className="space-y-4">
          {/* PYQ Search & Filters */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3 shadow-sm">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              <div className="relative lg:col-span-2">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="text"
                  value={pyqSearch}
                  onChange={(e) => setPyqSearch(e.target.value)}
                  placeholder="Search chapter, topic or question text..."
                  className="w-full min-h-[42px] pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                />
              </div>

              <select
                value={pyqSubject}
                onChange={(e) => setPyqSubject(e.target.value as 'all' | SubjectId)}
                className="min-h-[42px] px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
              >
                <option value="all">All Subjects</option>
                {SUBJECT_CONFIGS.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.shortName}
                  </option>
                ))}
              </select>

              <select
                value={pyqYear}
                onChange={(e) => setPyqYear(e.target.value === 'all' ? 'all' : Number(e.target.value))}
                className="min-h-[42px] px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
              >
                <option value="all">All Years (2024–27)</option>
                <option value={2027}>2026–27 SQP</option>
                <option value={2026}>2026 Board</option>
                <option value={2025}>2025 Board</option>
                <option value={2024}>2024 Board</option>
              </select>

              <select
                value={pyqMarks}
                onChange={(e) => setPyqMarks(e.target.value === 'all' ? 'all' : Number(e.target.value))}
                className="min-h-[42px] px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
              >
                <option value="all">All Marks</option>
                {[1, 2, 3, 4, 5, 6].map((m) => (
                  <option key={m} value={m}>
                    {m} Marks
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
              <div className="flex flex-wrap items-center gap-3">
                <label className="inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap">
                  <input
                    type="checkbox"
                    checked={competencyOnly}
                    onChange={(e) => setCompetencyOnly(e.target.checked)}
                    className="rounded border-slate-300 text-[#2563EB]"
                  />
                  Competency Only
                </label>
                <label className="inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap">
                  <input
                    type="checkbox"
                    checked={bookmarkedOnly}
                    onChange={(e) => setBookmarkedOnly(e.target.checked)}
                    className="rounded border-slate-300 text-[#2563EB]"
                  />
                  Bookmarked ({bookmarkedIds.length})
                </label>
              </div>

              <div className="flex items-center gap-3">
                <span className="font-mono-num text-slate-500">
                  {filteredPyqs.length} {filteredPyqs.length === 1 ? 'question' : 'questions'}
                </span>
                {filteredPyqs.length > 0 && (
                  <button
                    type="button"
                    onClick={toggleExpandAll}
                    className="font-semibold text-[#2563EB] dark:text-blue-400 hover:underline whitespace-nowrap"
                  >
                    {allFilteredExpanded ? 'Collapse All' : 'Expand All'}
                  </button>
                )}
              </div>
            </div>
          </div>

          {filteredPyqs.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 p-10 text-center text-xs text-slate-500">
              No PYQs match the selected filters. Try clearing your search query or toggling off Bookmarked Only.
            </div>
          ) : (
            <div className="space-y-3">
              {filteredPyqs.map((item) => {
                const revealed = Boolean(revealedPyqs[item.id]);
                const bookmarked = bookmarkedIds.includes(item.id);
                const theme = getSubjectTheme(item.subjectId);
                return (
                  <div
                    key={item.id}
                    className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-sm"
                  >
                    <div className={`h-1 w-full ${theme.stripClass}`} />
                    <div className="p-4 sm:p-5 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                        <span className={`font-mono-num font-semibold ${theme.textClass}`}>
                          {SUBJECT_MAP[item.subjectId]?.shortName} · {item.chapter} · {item.marks}M · {item.source}
                        </span>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => onToggleBookmark(item)}
                            className={`p-2 rounded-lg border ${
                              bookmarked ? `${theme.borderClass} ${theme.textClass} ${theme.softBgClass}` : 'border-slate-200 dark:border-slate-700'
                            }`}
                            title="Bookmark PYQ"
                          >
                            <Bookmark className={`w-3.5 h-3.5 ${bookmarked ? 'fill-current' : ''}`} />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              onAddMistake({
                                subject: SUBJECT_MAP[item.subjectId]?.shortName ?? item.subjectId,
                                chapter: item.chapter,
                                question: item.question,
                                attemptedAnswer: 'Marked for revision from PYQ Bank',
                                correctAnswer: item.solution,
                                category: 'Conceptual mistake',
                                explanation: item.markingSchemePoints.join(' | '),
                              });
                              onToast('Added PYQ to Mistake Book for revision!', 'info');
                            }}
                            className="min-h-[34px] px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium inline-flex items-center gap-1 whitespace-nowrap"
                          >
                            <PlusCircle className="w-3.5 h-3.5" /> Mistake Book
                          </button>
                        </div>
                      </div>

                      <MathContent content={item.question} className="font-medium text-slate-900 dark:text-white" />

                      <div>
                        <button
                          type="button"
                          onClick={() => setRevealedPyqs((p) => ({ ...p, [item.id]: !p[item.id] }))}
                          className={`text-xs font-semibold ${theme.textClass} hover:underline`}
                        >
                          {revealed ? 'Hide Solution & Marking Scheme' : 'Show Solution & Marking Scheme'}
                        </button>
                      </div>

                      {revealed && (
                        <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 p-4 space-y-2 text-xs">
                          <div className="font-bold text-emerald-700 dark:text-emerald-400">
                            Step-Wise Marking Scheme:
                          </div>
                          <ol className="list-decimal ml-4 space-y-1">
                            {item.markingSchemePoints.map((pt, idx) => (
                              <li key={idx}>
                                <MathContent content={pt} />
                              </li>
                            ))}
                          </ol>
                          <div className="pt-2 border-t border-slate-200 dark:border-slate-700">
                            <strong>Complete Solution:</strong> <MathContent content={item.solution} />
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Embedded SQP Document Viewer Modal with Interactive + Direct Official/AI PDF Support */}
      {activeDoc && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 flex items-center justify-center p-1 sm:p-4 md:p-6">
          <div
            className={`bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 flex flex-col overflow-hidden ${
              docFullScreen ? 'w-full h-full rounded-none' : 'w-full max-w-6xl h-[94dvh] sm:h-[92vh]'
            }`}
          >
            <div className="no-print px-3 sm:px-4 py-2.5 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 bg-slate-50 dark:bg-slate-900">
              <div className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white truncate max-w-[70%]">
                {activeDoc.subjectLabel} ·{' '}
                {docMode === 'pdf-ai' ? 'Set 02 Practice PDF' : activeDoc.session}
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setDocFullScreen((f) => !f)}
                  className="p-2 rounded-lg border border-slate-200 dark:border-slate-700"
                  title="Toggle Fullscreen"
                >
                  {docFullScreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
                </button>
                <button
                  type="button"
                  onClick={closeDocViewer}
                  aria-label="Close document viewer"
                  className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-rose-50 hover:text-rose-600"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="w-full flex items-center gap-1.5 overflow-x-auto no-scrollbar pt-1">
                <button
                  type="button"
                  onClick={() => handleSwitchDocMode('paper')}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 ${
                    docMode === 'paper' ? 'bg-[#2563EB] text-white' : 'border border-slate-200 dark:border-slate-700'
                  }`}
                >
                  Paper
                </button>
                <button
                  type="button"
                  onClick={() => handleSwitchDocMode('ms')}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 ${
                    docMode === 'ms' ? 'bg-emerald-700 text-white' : 'border border-slate-200 dark:border-slate-700'
                  }`}
                >
                  Marking Scheme
                </button>
                <button
                  type="button"
                  onClick={() => handleSwitchDocMode('split')}
                  className={`hidden md:inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 ${
                    docMode === 'split' ? 'bg-[#0F2942] text-white' : 'border border-slate-200 dark:border-slate-700'
                  }`}
                >
                  <Columns2 className="w-3.5 h-3.5" /> Split
                </button>

                {activeDoc.officialPaperPdfUrl && (
                  <button
                    type="button"
                    onClick={() => setDocMode('pdf-paper')}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 ${
                      docMode === 'pdf-paper'
                        ? 'bg-[#2563EB] text-white'
                        : 'border border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    Official SQP PDF
                  </button>
                )}
                {activeDoc.officialMsPdfUrl && (
                  <button
                    type="button"
                    onClick={() => setDocMode('pdf-ms')}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 ${
                      docMode === 'pdf-ms'
                        ? 'bg-emerald-700 text-white'
                        : 'border border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    Official MS PDF
                  </button>
                )}
                {activeDoc.aiBenchmarkPdfUrl && (
                  <button
                    type="button"
                    onClick={() => setDocMode('pdf-ai')}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 ${
                      docMode === 'pdf-ai'
                        ? 'bg-[#2563EB] text-white'
                        : 'border border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    AI Set 02 PDF
                  </button>
                )}

                {activePdfUrl ? (
                  <>
                    <button
                      type="button"
                      onClick={() => setDocZoom((z) => Math.max(60, z - 15))}
                      className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 shrink-0"
                      title="Zoom out"
                    >
                      <ZoomOut className="w-3.5 h-3.5" />
                    </button>
                    <span className="text-xs font-mono-num px-1 shrink-0">{docZoom}%</span>
                    <button
                      type="button"
                      onClick={() => setDocZoom((z) => Math.min(180, z + 15))}
                      className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 shrink-0"
                      title="Zoom in"
                    >
                      <ZoomIn className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSafeDownload(activePdfUrl, activePdfDownloadName)}
                      className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold inline-flex items-center gap-1 whitespace-nowrap shrink-0"
                    >
                      <Download className="w-3.5 h-3.5" /> Download
                    </button>
                    <button
                      type="button"
                      onClick={() => printCanvasPdfPages(docPdfContainerRef.current, activePdfDownloadName)}
                      className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold inline-flex items-center gap-1 whitespace-nowrap shrink-0"
                    >
                      <Printer className="w-3.5 h-3.5" /> Print A4
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold inline-flex items-center gap-1 whitespace-nowrap shrink-0"
                  >
                    <Printer className="w-3.5 h-3.5" /> Print / PDF
                  </button>
                )}
              </div>
            </div>

            {activePdfUrl ? (
              <div className="flex-1 min-h-0 overflow-auto bg-slate-100 dark:bg-slate-950">
                <PdfCanvasViewer
                  url={activePdfUrl}
                  title={activePdfDownloadName}
                  zoomPercent={docZoom}
                  containerRef={docPdfContainerRef}
                />
              </div>
            ) : (
              <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
                <PaperExamTimer title={`${activeDoc.subjectLabel} (${activeDoc.code}) ${activeDoc.sourceTitle}`} />
                <div ref={docScrollRef} className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-6 print-surface scroll-smooth">
                {docMode === 'split' ? (
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 divide-y lg:divide-y-0 lg:divide-x divide-slate-200 dark:divide-slate-800">
                    <MathContent content={activeDoc.paperHtml} className="boardmate-paper" />
                    <div ref={docMsRef} className="lg:pl-6 scroll-mt-4">
                      <MathContent content={activeDoc.markingSchemeHtml} className="boardmate-paper" />
                    </div>
                  </div>
                ) : (
                  <div className="space-y-8">
                    <MathContent content={activeDoc.paperHtml} className="boardmate-paper" />
                    {docMode === 'ms' && (
                      <div ref={docMsRef} className="pt-6 border-t-2 border-emerald-600/40 scroll-mt-4">
                        <div className="no-print mb-3 flex items-center justify-between gap-2">
                          <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                            Official Marking Scheme
                          </span>
                          <button
                            type="button"
                            onClick={() => handleSwitchDocMode('paper')}
                            className="text-xs font-semibold text-[#2563EB] dark:text-cyan-300 hover:underline whitespace-nowrap"
                          >
                            ↑ Back to Paper
                          </button>
                        </div>
                        <MathContent content={activeDoc.markingSchemeHtml} className="boardmate-paper" />
                      </div>
                    )}
                  </div>
                )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Local PDF Reader Modal */}
      {(localPdfData || localPdfUrl) && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 flex items-center justify-center p-1 sm:p-4 md:p-6">
          <div
            className={`bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 flex flex-col overflow-hidden ${
              pdfFullScreen ? 'w-full h-full rounded-none' : 'w-full max-w-6xl h-[94dvh] sm:h-[92vh]'
            }`}
          >
            <div className="no-print px-3 sm:px-4 py-2.5 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 bg-slate-50 dark:bg-slate-900">
              <div className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white truncate max-w-[68%]">{pdfFileName}</div>
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar max-w-full">
                <button
                  type="button"
                  onClick={() => setPdfZoom((z) => Math.max(60, z - 15))}
                  className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 shrink-0"
                  title="Zoom out"
                >
                  <ZoomOut className="w-4 h-4" />
                </button>
                <span className="text-xs font-mono-num shrink-0">{pdfZoom}%</span>
                <button
                  type="button"
                  onClick={() => setPdfZoom((z) => Math.min(180, z + 15))}
                  className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 shrink-0"
                  title="Zoom in"
                >
                  <ZoomIn className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const source = localPdfData ?? localPdfUrl;
                    if (source) handleSafeDownload(source, pdfFileName || 'document.pdf');
                  }}
                  className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold inline-flex items-center gap-1 whitespace-nowrap shrink-0"
                >
                  <Download className="w-3.5 h-3.5" /> Download
                </button>
                <button
                  type="button"
                  onClick={() => printCanvasPdfPages(localPdfContainerRef.current, pdfFileName)}
                  className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold inline-flex items-center gap-1 whitespace-nowrap shrink-0"
                >
                  <Printer className="w-3.5 h-3.5" /> Print A4
                </button>
                <button
                  type="button"
                  onClick={() => setPdfFullScreen((f) => !f)}
                  className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 shrink-0"
                  title="Toggle Fullscreen"
                >
                  {pdfFullScreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
                </button>
                <button
                  type="button"
                  onClick={closeLocalPdf}
                  aria-label="Close local PDF reader"
                  className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-rose-50 hover:text-rose-600 shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
            <div className="flex-1 min-h-0 overflow-auto bg-slate-100 dark:bg-slate-950">
              <PdfCanvasViewer
                url={localPdfUrl}
                data={localPdfData}
                title={pdfFileName}
                zoomPercent={pdfZoom}
                containerRef={localPdfContainerRef}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
