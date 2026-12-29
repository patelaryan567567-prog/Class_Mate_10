import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Archive,
  CheckCircle2,
  Clock,
  Columns2,
  Eye,
  FileDown,
  FileText,
  Loader2,
  Maximize2,
  Minimize2,
  Printer,
  Search,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { getSubjectTheme } from '../utils/subjectTheme';
import { MathContent } from './MathContent';
import type { SavedPaper } from '../types/boardmate';

export interface ActivePaperJobInfo {
  id: string;
  kind: 'paper' | 'drill';
  title: string;
  subject: string;
  mode: string;
  setLabel: string;
  totalMarks: number;
  durationMinutes: number;
  startedAtMs: number;
}

interface SavedPapersViewProps {
  savedPapers: SavedPaper[];
  activeJob: ActivePaperJobInfo | null;
  onCancelJob: () => void;
  onDeletePaper: (id: string) => void;
  onOpenGenerator: () => void;
  onToast: (title: string, tone?: 'success' | 'info' | 'warning' | 'error') => void;
}

function formatDate(ms: number) {
  try {
    return new Intl.DateTimeFormat('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(ms));
  } catch {
    return 'Saved';
  }
}

function formatElapsed(startedAtMs: number, nowMs: number) {
  const secs = Math.max(0, Math.floor((nowMs - startedAtMs) / 1000));
  const m = Math.floor(secs / 60);
  const s = secs % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function getStageText(secs: number) {
  if (secs < 10) return 'Mapping official 2026–27 CBSE blueprint & sections...';
  if (secs < 26) return 'Drafting competency, MCQ, and constructed questions...';
  if (secs < 44) return 'Embedding LaTeX formulas & inline SVG diagrams...';
  return 'Finalizing step-wise Marking Scheme & answer key...';
}

export function SavedPapersView({
  savedPapers,
  activeJob,
  onCancelJob,
  onDeletePaper,
  onOpenGenerator,
  onToast,
}: SavedPapersViewProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [subjectFilter, setSubjectFilter] = useState('All');
  const [modeFilter, setModeFilter] = useState('All');
  const [selectedPaper, setSelectedPaper] = useState<SavedPaper | null>(null);
  const [readerTab, setReaderTab] = useState<'paper' | 'ms' | 'split'>('paper');
  const [fullScreen, setFullScreen] = useState(false);
  const [printTarget, setPrintTarget] = useState<'paper' | 'ms' | 'both'>('both');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [nowMs, setNowMs] = useState(() => Date.now());
  const readerScrollRef = useRef<HTMLDivElement | null>(null);
  const paperTopRef = useRef<HTMLDivElement | null>(null);
  const msSectionRef = useRef<HTMLDivElement | null>(null);
  const pendingScrollRef = useRef<'paper' | 'ms' | null>(null);

  useEffect(() => {
    if (!activeJob) return;
    const t = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(t);
  }, [activeJob]);

  useEffect(() => {
    const onAfterPrint = () => setPrintTarget('both');
    window.addEventListener('afterprint', onAfterPrint);
    return () => window.removeEventListener('afterprint', onAfterPrint);
  }, []);

  const subjectOptions = useMemo(() => {
    const unique = Array.from(new Set(savedPapers.map((p) => p.subject))).sort();
    return ['All', ...unique];
  }, [savedPapers]);

  const filteredPapers = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return savedPapers.filter((p) => {
      if (subjectFilter !== 'All' && p.subject !== subjectFilter) return false;
      if (modeFilter !== 'All' && p.mode !== modeFilter) return false;
      if (
        q &&
        !p.title.toLowerCase().includes(q) &&
        !p.subject.toLowerCase().includes(q) &&
        !p.setLabel.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [savedPapers, searchTerm, subjectFilter, modeFilter]);

  const withMsCount = useMemo(
    () => savedPapers.filter((p) => p.markingSchemeContent && p.markingSchemeContent.trim().length > 0).length,
    [savedPapers]
  );

  const scrollToPaperTop = () => {
    if (readerScrollRef.current) {
      readerScrollRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    }
    if (!fullScreen) {
      paperTopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const scrollToMsSection = () => {
    const container = readerScrollRef.current;
    const target = msSectionRef.current;
    if (!target) return;
    if (container && readerTab !== 'split') {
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
    const target = pendingScrollRef.current;
    if (!target || !selectedPaper) return;
    pendingScrollRef.current = null;
    const t = window.setTimeout(() => {
      if (target === 'ms') scrollToMsSection();
      else scrollToPaperTop();
    }, 80);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedPaper, readerTab]);

  const handlePrint = (target: 'paper' | 'ms' | 'both') => {
    setPrintTarget(target);
    if (target === 'ms') setReaderTab('ms');
    if (target === 'both') setReaderTab('split');
    window.setTimeout(() => {
      window.print();
    }, 150);
  };

  const handleSwitchReaderTab = (tab: 'paper' | 'ms' | 'split') => {
    if (tab === 'paper') {
      if (readerTab === 'split') {
        scrollToPaperTop();
      } else {
        setReaderTab('paper');
        pendingScrollRef.current = 'paper';
      }
      return;
    }
    if (tab === 'ms') {
      if (readerTab === 'ms' || readerTab === 'split') {
        scrollToMsSection();
      } else {
        setReaderTab('ms');
        pendingScrollRef.current = 'ms';
      }
      return;
    }
    setReaderTab('split');
  };

  const handleOpenPaper = (paper: SavedPaper, tab: 'paper' | 'ms' | 'split' = 'paper') => {
    setSelectedPaper(paper);
    setReaderTab(tab);
    setFullScreen(false);
    pendingScrollRef.current = tab === 'ms' ? 'ms' : 'paper';
  };

  const handleDeleteConfirmed = (id: string) => {
    onDeletePaper(id);
    if (selectedPaper?.id === id) setSelectedPaper(null);
    setConfirmDeleteId(null);
    onToast('Paper removed from Saved Papers.', 'info');
  };

  const activeJobSecs = activeJob ? Math.max(0, Math.floor((nowMs - activeJob.startedAtMs) / 1000)) : 0;

  return (
    <div className="space-y-5 animate-panel-in min-w-0">
      {/* Header Banner */}
      <div className="no-print rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-sm">
        <div className="h-1 w-full bg-gradient-to-r from-fuchsia-600 via-blue-600 to-emerald-500" />
        <div className="p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-start gap-3.5 min-w-0">
            <div className="w-11 h-11 rounded-xl bg-fuchsia-50 dark:bg-fuchsia-950/50 text-fuchsia-600 dark:text-fuchsia-300 flex items-center justify-center shrink-0">
              <Archive className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h1 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white tracking-tight">
                Saved Papers &amp; Marking Schemes
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                Every AI-generated paper is auto-saved here together with its step-wise Marking Scheme (MS).
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenGenerator}
            className="min-h-[42px] px-4 py-2 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-2 shrink-0 whitespace-nowrap"
          >
            <Sparkles className="w-4 h-4" />
            Generate New Paper
          </button>
        </div>

        {/* Summary KPI Strip */}
        <div className="grid grid-cols-3 divide-x divide-slate-100 dark:divide-slate-800 border-t border-slate-100 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/30">
          <div className="px-4 py-3 text-center">
            <div className="text-lg sm:text-xl font-extrabold font-mono-num text-slate-900 dark:text-white">
              {savedPapers.length}
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400">Total Saved</div>
          </div>
          <div className="px-4 py-3 text-center">
            <div className="text-lg sm:text-xl font-extrabold font-mono-num text-emerald-600 dark:text-emerald-400">
              {withMsCount}
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400">With MS Included</div>
          </div>
          <div className="px-4 py-3 text-center">
            <div className="text-lg sm:text-xl font-extrabold font-mono-num text-blue-600 dark:text-blue-400">
              {Math.max(0, subjectOptions.length - 1)}
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400">Subjects</div>
          </div>
        </div>
      </div>

      {/* Live Background Generation Card */}
      {activeJob && (
        <div className="no-print rounded-2xl border border-blue-300/80 dark:border-blue-500/50 bg-blue-50/80 dark:bg-blue-950/35 p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4 shadow-sm">
          <div className="flex items-start gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center shrink-0">
              <Loader2 className="w-5 h-5 animate-spin" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                <span className="text-xs sm:text-sm font-bold text-blue-950 dark:text-blue-100">
                  Generating in background: {activeJob.title}
                </span>
                <span className="text-xs font-mono-num font-bold text-blue-700 dark:text-cyan-300">
                  {formatElapsed(activeJob.startedAtMs, nowMs)}
                </span>
              </div>
              <p className="text-xs text-blue-800/85 dark:text-blue-200/85 mt-0.5">
                {getStageText(activeJobSecs)} Feel free to switch pages — it will auto-save right here with MS when ready.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onCancelJob}
            className="px-3 py-1.5 rounded-lg border border-blue-300 dark:border-blue-700 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:text-rose-600 shrink-0"
          >
            Cancel
          </button>
        </div>
      )}

      {/* Search & Filters */}
      <div className="no-print flex flex-col sm:flex-row gap-2.5">
        <div className="relative flex-1 min-w-0">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search saved papers by subject, set, or title..."
            className="w-full min-h-[42px] pl-9 pr-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs sm:text-sm"
          />
        </div>
        <select
          value={subjectFilter}
          onChange={(e) => setSubjectFilter(e.target.value)}
          aria-label="Filter saved papers by subject"
          className="min-h-[42px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold"
        >
          {subjectOptions.map((sub) => (
            <option key={sub} value={sub}>
              {sub === 'All' ? 'All Subjects' : sub}
            </option>
          ))}
        </select>
        <select
          value={modeFilter}
          onChange={(e) => setModeFilter(e.target.value)}
          aria-label="Filter saved papers by mode"
          className="min-h-[42px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold"
        >
          <option value="All">All Modes</option>
          <option value="Board Simulator">Board Simulator</option>
          <option value="Practice Paper">Practice Paper</option>
          <option value="Challenge Paper">Challenge Paper</option>
        </select>
      </div>

      {/* Selected Paper Viewer (Inline or Full Screen) */}
      {selectedPaper && (
        <div
          className={
            fullScreen
              ? 'fixed inset-0 z-50 bg-slate-200 dark:bg-slate-950 flex flex-col'
              : 'rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-100/80 dark:bg-slate-950/70 overflow-hidden shadow-md flex flex-col'
          }
        >
          <div className="no-print px-3 sm:px-4 py-3 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-wrap items-center justify-between gap-2">
            <div className="min-w-0 flex items-center gap-2.5">
              <div className={`w-2 h-8 rounded-full shrink-0 ${getSubjectTheme(selectedPaper.subject).stripClass}`} />
              <div className="min-w-0">
                <div className="text-[11px] font-mono-num text-slate-500">
                  {selectedPaper.mode} · {selectedPaper.setLabel} · {selectedPaper.totalMarks}M ({selectedPaper.durationMinutes}m)
                </div>
                <div className="text-sm font-bold text-slate-900 dark:text-white truncate">{selectedPaper.title}</div>
              </div>
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar max-w-full pb-0.5">
              <div className="flex p-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 shrink-0">
                <button
                  type="button"
                  onClick={() => handleSwitchReaderTab('paper')}
                  className={`px-2.5 py-1.5 rounded-md text-xs font-semibold whitespace-nowrap ${
                    readerTab === 'paper' ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm' : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  Paper
                </button>
                {selectedPaper.markingSchemeContent && (
                  <>
                    <button
                      type="button"
                      onClick={() => handleSwitchReaderTab('ms')}
                      className={`px-2.5 py-1.5 rounded-md text-xs font-semibold whitespace-nowrap ${
                        readerTab === 'ms' ? 'bg-white dark:bg-slate-900 text-emerald-700 dark:text-emerald-400 shadow-sm' : 'text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      Marking Scheme
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSwitchReaderTab('split')}
                      className={`hidden lg:inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-semibold whitespace-nowrap ${
                        readerTab === 'split' ? 'bg-white dark:bg-slate-900 text-blue-700 dark:text-blue-300 shadow-sm' : 'text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      <Columns2 className="w-3.5 h-3.5" /> Split
                    </button>
                  </>
                )}
              </div>

              <button
                type="button"
                onClick={() => handlePrint('paper')}
                className="px-2.5 py-1.5 rounded-lg bg-[#2563EB] hover:bg-blue-700 text-white text-xs font-semibold inline-flex items-center gap-1 whitespace-nowrap shrink-0"
              >
                <FileDown className="w-3.5 h-3.5" /> Paper PDF
              </button>
              {selectedPaper.markingSchemeContent && (
                <button
                  type="button"
                  onClick={() => handlePrint('ms')}
                  className="px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold inline-flex items-center gap-1 whitespace-nowrap shrink-0"
                >
                  <Printer className="w-3.5 h-3.5" /> MS PDF
                </button>
              )}
              <button
                type="button"
                onClick={() => setFullScreen((f) => !f)}
                aria-label="Toggle full screen reader"
                className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 shrink-0"
              >
                {fullScreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
              </button>
              <button
                type="button"
                onClick={() => {
                  setSelectedPaper(null);
                  setFullScreen(false);
                }}
                aria-label="Close paper reader"
                className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:text-rose-600 shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div
            ref={readerScrollRef}
            className={`p-3 sm:p-5 lg:p-6 overflow-y-auto print-surface scroll-smooth ${fullScreen ? 'flex-1' : 'max-h-[75vh]'}`}
          >
            <div className="mx-auto max-w-[1060px] rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm p-4 sm:p-7 print-surface">
              <div
                className={
                  readerTab === 'split' && selectedPaper.markingSchemeContent
                    ? 'grid grid-cols-1 lg:grid-cols-2 gap-6 divide-y lg:divide-y-0 lg:divide-x divide-slate-200 dark:divide-slate-800'
                    : 'space-y-8'
                }
              >
                <div ref={paperTopRef} className={`min-w-0 scroll-mt-4 ${printTarget === 'ms' ? 'no-print' : ''}`}>
                  <MathContent content={selectedPaper.paperContent} className="boardmate-paper" />
                </div>

                {selectedPaper.markingSchemeContent && (readerTab === 'ms' || readerTab === 'split') && (
                  <div
                    ref={msSectionRef}
                    className={`min-w-0 scroll-mt-4 ${
                      readerTab === 'split' ? 'pt-6 lg:pt-0 lg:pl-6' : 'pt-6 border-t-2 border-emerald-600/40'
                    } ${printTarget === 'paper' ? 'no-print' : ''} ${
                      readerTab === 'split' && printTarget === 'both' ? 'print-page-break' : ''
                    }`}
                  >
                    <div className="no-print mb-3 flex items-center justify-between gap-2">
                      <div className="text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                        Step-Wise Marking Scheme &amp; Answer Key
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
                      Step-Wise Marking Scheme &amp; Answer Key
                    </div>
                    <MathContent content={selectedPaper.markingSchemeContent} className="boardmate-paper" />
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Saved Papers Card Grid */}
      {filteredPapers.length === 0 ? (
        <div className="no-print rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-10 sm:p-14 text-center space-y-3">
          <div className="mx-auto w-12 h-12 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-400 flex items-center justify-center">
            <FileText className="w-6 h-6" />
          </div>
          <div className="text-sm font-bold text-slate-800 dark:text-slate-100">
            {savedPapers.length === 0 ? 'No saved papers yet' : 'No papers match your search or filter'}
          </div>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            {savedPapers.length === 0
              ? 'Generate any CBSE practice paper or chapter drill in AI Paper Studio. It generates in the background and auto-saves here with its Marking Scheme.'
              : 'Try clearing your search or switching subject/mode filters.'}
          </p>
          {savedPapers.length === 0 && (
            <button
              type="button"
              onClick={onOpenGenerator}
              className="min-h-[42px] px-4 py-2 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <Sparkles className="w-3.5 h-3.5" /> Open AI Paper Studio
            </button>
          )}
        </div>
      ) : (
        <div className="no-print grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredPapers.map((sp) => {
            const spTheme = getSubjectTheme(sp.subject);
            const hasMs = Boolean(sp.markingSchemeContent && sp.markingSchemeContent.trim().length > 0);
            const isSelected = selectedPaper?.id === sp.id;
            return (
              <div
                key={sp.id}
                className={`rounded-2xl border bg-white dark:bg-slate-900 overflow-hidden shadow-sm flex flex-col justify-between transition-all min-w-0 ${
                  isSelected
                    ? `${spTheme.borderClass} ring-2 ${spTheme.ringClass}`
                    : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                <div>
                  <div className={`h-1.5 w-full ${spTheme.stripClass}`} />
                  <div className="p-4 space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="text-[11px] font-mono-num text-slate-500 dark:text-slate-400">
                          {sp.subject} · {sp.setLabel} · {sp.totalMarks}M ({sp.durationMinutes}m)
                        </div>
                        <h3 className="text-sm font-bold text-slate-900 dark:text-white mt-0.5 leading-snug line-clamp-2">
                          {sp.title}
                        </h3>
                      </div>

                      {confirmDeleteId === sp.id ? (
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleDeleteConfirmed(sp.id)}
                            className="px-2 py-1 rounded-lg bg-rose-600 text-white text-[10px] font-semibold"
                          >
                            Delete
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="px-1.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 text-[10px]"
                          >
                            No
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(sp.id)}
                          aria-label="Delete saved paper"
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 shrink-0"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-500 dark:text-slate-400">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3 h-3" /> {formatDate(sp.createdAtMs)}
                      </span>
                      {hasMs && (
                        <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400 font-semibold">
                          <CheckCircle2 className="w-3 h-3" /> MS Saved
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="px-4 pb-4 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleOpenPaper(sp, 'paper')}
                    className="flex-1 min-h-[38px] px-3 py-1.5 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
                  >
                    <Eye className="w-3.5 h-3.5" /> Paper
                  </button>
                  {hasMs && (
                    <button
                      type="button"
                      onClick={() => handleOpenPaper(sp, 'ms')}
                      className="flex-1 min-h-[38px] px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" /> MS
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      handleOpenPaper(sp, hasMs ? 'split' : 'paper');
                      window.setTimeout(() => handlePrint('both'), 200);
                    }}
                    title="Print Paper"
                    className="min-h-[38px] px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold inline-flex items-center justify-center gap-1 shrink-0 hover:bg-slate-50 dark:hover:bg-slate-800"
                  >
                    <Printer className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
