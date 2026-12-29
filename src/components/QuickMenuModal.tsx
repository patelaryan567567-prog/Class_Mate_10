import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Atom,
  BarChart3,
  BookMarked,
  BookOpen,
  Calculator,
  CalendarDays,
  ChevronRight,
  ClipboardCheck,
  Clock,
  FileArchive,
  FileText,
  FolderOpen,
  Globe2,
  History,
  LayoutDashboard,
  LogIn,
  LogOut,
  MessageSquare,
  Moon,
  PenTool,
  Search,
  Sun,
  Timer,
  X,
} from 'lucide-react';
import { NCERT_CHAPTERS } from '../data/ncertCurriculum';
import { SUBJECT_MAP } from '../data/subjectsAndDatesheet';
import { getSubjectTheme } from '../utils/subjectTheme';
import type { NavTabId, SubjectId } from '../types/boardmate';

interface MenuEntry {
  id: NavTabId;
  label: string;
  desc: string;
  category: 'Study' | 'Subject Labs' | 'Papers & Exams' | 'Track & Tools';
  icon: React.ComponentType<{ className?: string }>;
  accentClass: string;
  softBgClass: string;
}

const MENU_ENTRIES: MenuEntry[] = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    desc: 'Countdown, daily targets & mastery',
    category: 'Study',
    icon: LayoutDashboard,
    accentClass: 'text-blue-600 dark:text-blue-400',
    softBgClass: 'bg-blue-50 dark:bg-blue-950/50',
  },
  {
    id: 'ncert-hub',
    label: 'NCERT Hub',
    desc: 'Rationalised 2026–27 notes & quizzes',
    category: 'Study',
    icon: BookOpen,
    accentClass: 'text-emerald-600 dark:text-emerald-400',
    softBgClass: 'bg-emerald-50 dark:bg-emerald-950/50',
  },
  {
    id: 'revision-planner',
    label: '45-Day Planner',
    desc: 'Flashcards, sprints & daily 5-MCQ',
    category: 'Study',
    icon: CalendarDays,
    accentClass: 'text-amber-600 dark:text-amber-400',
    softBgClass: 'bg-amber-50 dark:bg-amber-950/50',
  },
  {
    id: 'ai-tutor',
    label: 'AI Doubt Solver',
    desc: 'Step-by-step CBSE explanations',
    category: 'Study',
    icon: MessageSquare,
    accentClass: 'text-indigo-600 dark:text-indigo-400',
    softBgClass: 'bg-indigo-50 dark:bg-indigo-950/50',
  },
  {
    id: 'maths-centre',
    label: 'Maths Centre',
    desc: 'Parabola lab, proofs & formulas',
    category: 'Subject Labs',
    icon: Calculator,
    accentClass: 'text-blue-600 dark:text-blue-400',
    softBgClass: 'bg-blue-50 dark:bg-blue-950/50',
  },
  {
    id: 'science-centre',
    label: 'Science Centre',
    desc: 'Ray diagrams, balancing & nephron',
    category: 'Subject Labs',
    icon: Atom,
    accentClass: 'text-emerald-600 dark:text-emerald-400',
    softBgClass: 'bg-emerald-50 dark:bg-emerald-950/50',
  },
  {
    id: 'sst-centre',
    label: 'SST & Map Lab',
    desc: 'Survey of India map & 27 pins',
    category: 'Subject Labs',
    icon: Globe2,
    accentClass: 'text-amber-600 dark:text-amber-400',
    softBgClass: 'bg-amber-50 dark:bg-amber-950/50',
  },
  {
    id: 'english-centre',
    label: 'English Centre',
    desc: 'Writing gauges & grammar drills',
    category: 'Subject Labs',
    icon: PenTool,
    accentClass: 'text-indigo-600 dark:text-indigo-400',
    softBgClass: 'bg-indigo-50 dark:bg-indigo-950/50',
  },
  {
    id: 'ai-sqp',
    label: 'AI Paper Gen',
    desc: 'Full 80M CBSE papers & PDF export',
    category: 'Papers & Exams',
    icon: FileText,
    accentClass: 'text-blue-600 dark:text-blue-400',
    softBgClass: 'bg-blue-50 dark:bg-blue-950/50',
  },
  {
    id: 'saved-papers',
    label: 'Saved Papers',
    desc: 'Auto-saved papers with Marking Schemes',
    category: 'Papers & Exams',
    icon: FileArchive,
    accentClass: 'text-fuchsia-600 dark:text-fuchsia-400',
    softBgClass: 'bg-fuchsia-50 dark:bg-fuchsia-950/50',
  },
  {
    id: 'pyq-sqp',
    label: 'PYQs & SQPs',
    desc: 'Official 2026–27 PDFs & PYQ bank',
    category: 'Papers & Exams',
    icon: FileArchive,
    accentClass: 'text-rose-600 dark:text-rose-400',
    softBgClass: 'bg-rose-50 dark:bg-rose-950/50',
  },
  {
    id: 'mock-tests',
    label: 'Mock Tests',
    desc: 'Timed exam simulator & palette',
    category: 'Papers & Exams',
    icon: ClipboardCheck,
    accentClass: 'text-cyan-600 dark:text-cyan-400',
    softBgClass: 'bg-cyan-50 dark:bg-cyan-950/50',
  },
  {
    id: 'mistake-book',
    label: 'Mistake Book',
    desc: 'Error log & revision flash mode',
    category: 'Track & Tools',
    icon: BookMarked,
    accentClass: 'text-rose-600 dark:text-rose-400',
    softBgClass: 'bg-rose-50 dark:bg-rose-950/50',
  },
  {
    id: 'analytics',
    label: 'Analytics',
    desc: 'Charts & CBSE Grade Predictor',
    category: 'Track & Tools',
    icon: BarChart3,
    accentClass: 'text-emerald-600 dark:text-emerald-400',
    softBgClass: 'bg-emerald-50 dark:bg-emerald-950/50',
  },
  {
    id: 'history',
    label: 'Study History',
    desc: 'Saved drafts, solutions & lab scores',
    category: 'Track & Tools',
    icon: History,
    accentClass: 'text-indigo-600 dark:text-indigo-400',
    softBgClass: 'bg-indigo-50 dark:bg-indigo-950/50',
  },
  {
    id: 'pdf-centre',
    label: 'PDF & Sources',
    desc: 'Print kits, downloads & official links',
    category: 'Track & Tools',
    icon: FolderOpen,
    accentClass: 'text-slate-700 dark:text-slate-300',
    softBgClass: 'bg-slate-100 dark:bg-slate-800',
  },
];

const CATEGORIES: MenuEntry['category'][] = ['Study', 'Subject Labs', 'Papers & Exams', 'Track & Tools'];

interface QuickMenuModalProps {
  open: boolean;
  activeTab: NavTabId;
  darkMode: boolean;
  countdownBadge: string;
  userDisplayName: string | null;
  studyMinutesTotal: number;
  onClose: () => void;
  onNavigate: (tab: NavTabId) => void;
  onOpenChapter: (subjectId: SubjectId, chapterId: string) => void;
  onToggleDarkMode: () => void;
  onOpenFocusTimer: () => void;
  onSignIn: () => void;
  onSignOut: () => void;
}

export function QuickMenuModal({
  open,
  activeTab,
  darkMode,
  countdownBadge,
  userDisplayName,
  studyMinutesTotal,
  onClose,
  onNavigate,
  onOpenChapter,
  onToggleDarkMode,
  onOpenFocusTimer,
  onSignIn,
  onSignOut,
}: QuickMenuModalProps) {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) {
      setQuery('');
      return;
    }
    const timer = window.setTimeout(() => inputRef.current?.focus(), 40);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  const trimmed = query.trim().toLowerCase();

  const filteredModules = useMemo(() => {
    if (!trimmed) return MENU_ENTRIES;
    return MENU_ENTRIES.filter(
      (m) =>
        m.label.toLowerCase().includes(trimmed) ||
        m.desc.toLowerCase().includes(trimmed) ||
        m.category.toLowerCase().includes(trimmed)
    );
  }, [trimmed]);

  const matchedChapters = useMemo(() => {
    if (trimmed.length < 2) return [];
    return NCERT_CHAPTERS.filter(
      (ch) =>
        ch.title.toLowerCase().includes(trimmed) ||
        ch.unit.toLowerCase().includes(trimmed) ||
        SUBJECT_MAP[ch.subjectId]?.name.toLowerCase().includes(trimmed)
    ).slice(0, 6);
  }, [trimmed]);

  if (!open) return null;

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/65 backdrop-blur-xs p-0 sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="All-Access Menu"
    >
      <div
        className="animate-panel-in w-full sm:max-w-3xl max-h-[90dvh] sm:max-h-[85vh] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-t-2xl sm:rounded-2xl shadow-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Bar */}
        <div className="px-4 sm:px-5 py-3.5 bg-[#0B1324] text-white flex items-center justify-between gap-3">
          <div className="min-w-0">
            <h2 className="text-base font-extrabold tracking-tight flex items-center gap-2">
              BoardMate <span className="text-blue-400">10</span>
              <span className="text-xs font-medium text-slate-400">All-Access Menu</span>
            </h2>
            <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-300 mt-0.5 font-mono-num">
              <span className="inline-flex items-center gap-1 text-blue-300">
                <Clock className="w-3 h-3" /> {countdownBadge}
              </span>
              <span>·</span>
              <span>{Math.round(studyMinutesTotal / 60 * 10) / 10} hrs focused</span>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close menu"
            className="min-w-[40px] min-h-[40px] rounded-xl bg-white/10 hover:bg-white/20 text-white inline-flex items-center justify-center transition-colors shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Search + Quick Actions */}
        <div className="px-4 sm:px-5 py-3 border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/40 space-y-2.5">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Jump to any section, tool, or NCERT chapter..."
              className="w-full pl-10 pr-16 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
            />
            {query ? (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="absolute right-2.5 top-2 px-2 py-1 rounded-md text-[11px] font-medium text-slate-500 hover:text-slate-900 dark:hover:text-white"
              >
                Clear
              </button>
            ) : (
              <kbd className="hidden sm:inline-flex absolute right-3 top-2.5 px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-[10px] font-mono-num text-slate-500 border border-slate-200 dark:border-slate-700">
                ESC
              </kbd>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenFocusTimer();
              }}
              className="min-h-[38px] px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors"
            >
              <Timer className="w-3.5 h-3.5" /> Focus Timer
            </button>
            <button
              type="button"
              onClick={onToggleDarkMode}
              className="min-h-[38px] px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors"
            >
              {darkMode ? <Sun className="w-3.5 h-3.5 text-amber-400" /> : <Moon className="w-3.5 h-3.5 text-indigo-600" />}
              {darkMode ? 'Light Mode' : 'Dark Mode'}
            </button>
            {userDisplayName ? (
              <button
                type="button"
                onClick={() => {
                  onSignOut();
                  onClose();
                }}
                className="min-h-[38px] px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-rose-400 text-slate-700 dark:text-slate-200 hover:text-rose-600 text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 ml-auto transition-colors"
              >
                <LogOut className="w-3.5 h-3.5" /> Sign Out ({userDisplayName.split(' ')[0]})
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  onSignIn();
                  onClose();
                }}
                className="min-h-[38px] px-3 py-1.5 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 ml-auto transition-colors"
              >
                <LogIn className="w-3.5 h-3.5" /> Cloud Sync Sign In
              </button>
            )}
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-4 sm:px-5 py-4 space-y-5">
          {matchedChapters.length > 0 && (
            <div className="space-y-2">
              <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Matching NCERT Chapters
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {matchedChapters.map((ch) => {
                  const theme = getSubjectTheme(ch.subjectId);
                  return (
                    <button
                      key={ch.id}
                      type="button"
                      onClick={() => {
                        onOpenChapter(ch.subjectId, ch.id);
                        onClose();
                      }}
                      className="flex items-center justify-between gap-3 p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-[#2563EB] bg-slate-50/70 dark:bg-slate-800/40 text-left transition-colors"
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
                          {ch.number}: {ch.title}
                        </div>
                        <div className={`text-[11px] font-medium ${theme.textClass}`}>
                          {SUBJECT_MAP[ch.subjectId]?.shortName} · {ch.weightage}
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {filteredModules.length === 0 ? (
            <div className="py-10 text-center text-sm text-slate-500">
              No menu items match &ldquo;{query}&rdquo;. Try searching for &ldquo;Maps&rdquo;, &ldquo;Mock&rdquo;, or &ldquo;Science&rdquo;.
            </div>
          ) : (
            CATEGORIES.map((cat) => {
              const items = filteredModules.filter((m) => m.category === cat);
              if (items.length === 0) return null;
              return (
                <div key={cat} className="space-y-2">
                  <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    {cat}
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                    {items.map((item) => {
                      const Icon = item.icon;
                      const active = activeTab === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => {
                            onNavigate(item.id);
                            onClose();
                          }}
                          className={`group flex items-start gap-3 p-3 rounded-xl border text-left transition-all ${
                            active
                              ? 'border-[#2563EB] bg-blue-50/70 dark:bg-blue-950/35 ring-1 ring-blue-500/30'
                              : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800/60'
                          }`}
                        >
                          <div className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${item.softBgClass}`}>
                            <Icon className={`w-4 h-4 ${item.accentClass}`} />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="text-xs font-bold text-slate-900 dark:text-white flex items-center justify-between gap-1">
                              <span className="truncate">{item.label}</span>
                              {active && <span className="text-[10px] text-[#2563EB] dark:text-blue-400 shrink-0">Active</span>}
                            </div>
                            <div className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-1 mt-0.5">
                              {item.desc}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
