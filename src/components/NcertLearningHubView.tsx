import { useEffect, useMemo, useState } from 'react';
import {
  Bookmark,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Circle,
  Loader2,
  MessageSquare,
  Plus,
  Printer,
  RefreshCw,
  Search,
  Sparkles,
  StickyNote,
} from 'lucide-react';
import { NCERT_CHAPTERS } from '../data/ncertCurriculum';
import { SUBJECT_CONFIGS, SUBJECT_MAP } from '../data/subjectsAndDatesheet';
import { addStudyHistoryItem } from '../services/studyHistoryService';
import { getSubjectTheme } from '../utils/subjectTheme';
import { MathContent } from './MathContent';
import type { PersonalNote, StudentProfile, SubjectId } from '../types/boardmate';

interface ChapterMcqItem {
  id: string;
  question: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanation: string;
  isAiFresh?: boolean;
}

const NCERT_SEEN_KEY = 'boardmate10_ncert_seen_mcqs_v1';

function readSeenNcert(): Record<string, string[]> {
  try {
    const raw = localStorage.getItem(NCERT_SEEN_KEY);
    return raw ? (JSON.parse(raw) as Record<string, string[]>) : {};
  } catch {
    return {};
  }
}

function writeSeenNcert(map: Record<string, string[]>) {
  try {
    localStorage.setItem(NCERT_SEEN_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage error
  }
}

interface NcertLearningHubViewProps {
  profile: StudentProfile;
  initialHint?: { subjectId: SubjectId; chapterId: string } | null;
  personalNotes: PersonalNote[];
  onSavePersonalNote: (note: Omit<PersonalNote, 'id' | 'uid' | 'createdAtMs'>) => void;
  onToggleBookmarkChapter: (chapterId: string) => void;
  onToggleChapterComplete: (chapterId: string) => void;
  onAskTutorTopic: (subject: string, topicPrompt: string) => void;
  onRecordQuizAttempt: (correct: number, total: number) => void;
}

export function NcertLearningHubView({
  profile,
  initialHint,
  personalNotes,
  onSavePersonalNote,
  onToggleBookmarkChapter,
  onToggleChapterComplete,
  onAskTutorTopic,
  onRecordQuizAttempt,
}: NcertLearningHubViewProps) {
  const [subjectId, setSubjectId] = useState<SubjectId>(
    initialHint?.subjectId ?? profile.selectedSubjects[0] ?? 'maths-std'
  );
  const [selectedChapterId, setSelectedChapterId] = useState<string>(initialHint?.chapterId ?? '');
  const [mode, setMode] = useState<'quick' | 'detailed'>('quick');
  const [showHindi, setShowHindi] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [bookmarkFilter, setBookmarkFilter] = useState<'all' | 'bookmarked'>('all');
  const [mcqChoice, setMcqChoice] = useState<Record<string, number>>({});
  const [mcqChecked, setMcqChecked] = useState<Record<string, boolean>>({});
  const [freshMcqsByCh, setFreshMcqsByCh] = useState<Record<string, ChapterMcqItem[]>>({});
  const [replaceBaseByCh, setReplaceBaseByCh] = useState<Record<string, boolean>>({});
  const [loadingFreshMcqs, setLoadingFreshMcqs] = useState(false);
  const [freshMcqError, setFreshMcqError] = useState('');

  // Chapter quick note composer
  const [noteTitle, setNoteTitle] = useState('');
  const [noteContent, setNoteContent] = useState('');

  useEffect(() => {
    if (initialHint) {
      setSubjectId(initialHint.subjectId);
      setSelectedChapterId(initialHint.chapterId);
    }
  }, [initialHint]);

  const bookmarkedSet = useMemo(
    () => new Set(profile.bookmarkedChapters ?? []),
    [profile.bookmarkedChapters]
  );

  const allSubjectChapters = useMemo(
    () => NCERT_CHAPTERS.filter((c) => c.subjectId === subjectId),
    [subjectId]
  );

  const chapters = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return allSubjectChapters.filter((c) => {
      if (bookmarkFilter === 'bookmarked' && !bookmarkedSet.has(c.id)) return false;
      if (q && !c.title.toLowerCase().includes(q) && !c.unit.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [allSubjectChapters, searchTerm, bookmarkFilter, bookmarkedSet]);

  const activeChapter = useMemo(() => {
    return chapters.find((c) => c.id === selectedChapterId) ?? chapters[0];
  }, [chapters, selectedChapterId]);

  const activeChapterIdx = useMemo(() => {
    if (!activeChapter) return -1;
    return chapters.findIndex((c) => c.id === activeChapter.id);
  }, [chapters, activeChapter]);

  const prevChapter = activeChapterIdx > 0 ? chapters[activeChapterIdx - 1] : null;
  const nextChapter = activeChapterIdx >= 0 && activeChapterIdx < chapters.length - 1 ? chapters[activeChapterIdx + 1] : null;

  const subjectCfg = SUBJECT_MAP[subjectId] ?? SUBJECT_CONFIGS[0];
  const theme = getSubjectTheme(subjectId);

  const completedInSubject = useMemo(
    () => allSubjectChapters.filter((c) => profile.completedChapters.includes(c.id)).length,
    [allSubjectChapters, profile.completedChapters]
  );
  const masteryPct = allSubjectChapters.length > 0 ? Math.round((completedInSubject / allSubjectChapters.length) * 100) : 0;

  const chapterNotes = useMemo(() => {
    if (!activeChapter) return [];
    const targetTitle = activeChapter.title.toLowerCase();
    return personalNotes.filter(
      (n) =>
        n.chapter.toLowerCase() === targetTitle ||
        n.chapter.toLowerCase().includes(targetTitle) ||
        targetTitle.includes(n.chapter.toLowerCase())
    );
  }, [personalNotes, activeChapter]);

  const isBookmarked = activeChapter ? bookmarkedSet.has(activeChapter.id) : false;

  const handleSaveQuickNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeChapter || !noteTitle.trim() || !noteContent.trim()) return;
    onSavePersonalNote({
      subject: subjectCfg.shortName,
      chapter: activeChapter.title,
      title: noteTitle.trim(),
      content: noteContent.trim(),
      intervalDays: 1,
    });
    setNoteTitle('');
    setNoteContent('');
  };

  const activeRevisionMcqs: ChapterMcqItem[] = useMemo(() => {
    if (!activeChapter) return [];
    const fresh = freshMcqsByCh[activeChapter.id] ?? [];
    if (replaceBaseByCh[activeChapter.id]) return fresh;
    return [...activeChapter.mcqs, ...fresh];
  }, [activeChapter, freshMcqsByCh, replaceBaseByCh]);

  const handleLoadFreshChapterMcqs = async (replaceAll: boolean) => {
    if (!activeChapter) return;
    setFreshMcqError('');
    setLoadingFreshMcqs(true);
    const seenMap = readSeenNcert();
    const exclude = Array.from(
      new Set([
        ...(seenMap[activeChapter.id] ?? []),
        ...activeRevisionMcqs.map((m) => m.question),
      ])
    ).slice(-28);

    try {
      const res = await fetch('/api/ai/chapter-mcqs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subject: subjectCfg.name,
          chapterTitle: `${activeChapter.number}: ${activeChapter.title}`,
          keyTopics: activeChapter.quickRevisionBullets.slice(0, 5).join(' | '),
          count: 5,
          excludeQuestions: exclude,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setFreshMcqError(data.message || 'Could not generate new revision questions.');
        return;
      }
      const incoming: ChapterMcqItem[] = (data.mcqs ?? []).map((m: ChapterMcqItem) => ({
        ...m,
        isAiFresh: true,
      }));
      if (incoming.length === 0) {
        setFreshMcqError('No new questions returned. Please try again.');
        return;
      }
      setFreshMcqsByCh((prev) => ({
        ...prev,
        [activeChapter.id]: replaceAll ? incoming : [...(prev[activeChapter.id] ?? []), ...incoming],
      }));
      if (replaceAll) {
        setReplaceBaseByCh((prev) => ({ ...prev, [activeChapter.id]: true }));
      }
      seenMap[activeChapter.id] = Array.from(
        new Set([...(seenMap[activeChapter.id] ?? []), ...incoming.map((m) => m.question)])
      ).slice(-45);
      writeSeenNcert(seenMap);
    } catch {
      setFreshMcqError('Network error generating fresh revision questions. Please retry.');
    } finally {
      setLoadingFreshMcqs(false);
    }
  };

  return (
    <div className="space-y-5 animate-panel-in min-w-0 max-w-full">
      {/* Subject-Colored Header + Mastery Bar */}
      <div className={`no-print rounded-2xl bg-gradient-to-r ${theme.heroAccentClass} text-white p-4 sm:p-6 shadow-sm space-y-4 min-w-0 overflow-hidden`}>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-white/80">
              Rationalised NCERT 2026–27 · {subjectCfg.code}
            </div>
            <h1 className="text-xl md:text-2xl font-bold">
              NCERT Learning Hub
            </h1>
            <p className="text-xs md:text-sm text-white/85">
              Book-style chapter summaries, key formulas, bookmarks, and quick concept checks.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex p-1 rounded-xl bg-white/15 backdrop-blur-sm">
              <button
                type="button"
                onClick={() => setMode('quick')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap ${
                  mode === 'quick' ? 'bg-white text-slate-900 shadow-sm' : 'text-white/90'
                }`}
              >
                Quick Revision
              </button>
              <button
                type="button"
                onClick={() => setMode('detailed')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap ${
                  mode === 'detailed' ? 'bg-white text-slate-900 shadow-sm' : 'text-white/90'
                }`}
              >
                Detailed
              </button>
            </div>

            <button
              type="button"
              onClick={() => setShowHindi((h) => !h)}
              className={`px-3 py-2 rounded-xl border text-xs font-semibold whitespace-nowrap ${
                showHindi
                  ? 'border-white bg-white text-slate-900'
                  : 'border-white/30 bg-white/10 text-white hover:bg-white/20'
              }`}
            >
              {showHindi ? 'Hindi: ON' : 'Hindi Support'}
            </button>
          </div>
        </div>

        {/* Live Subject Chapter Mastery */}
        <div className="space-y-1.5 max-w-md">
          <div className="flex items-center justify-between text-xs text-white/90 font-mono-num">
            <span>{subjectCfg.shortName} Mastery</span>
            <span>{completedInSubject}/{allSubjectChapters.length} chapters ({masteryPct}%)</span>
          </div>
          <div className="h-2 rounded-full bg-white/20 overflow-hidden">
            <div
              className="h-full rounded-full bg-white transition-all duration-300"
              style={{ width: `${masteryPct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Horizontal Scrollable Subject Selector */}
      <div className="no-print flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        {SUBJECT_CONFIGS.map((sub) => {
          const active = sub.id === subjectId;
          const sTheme = getSubjectTheme(sub.id);
          return (
            <button
              key={sub.id}
              type="button"
              onClick={() => {
                setSubjectId(sub.id);
                setSelectedChapterId('');
                setSearchTerm('');
              }}
              className={`min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 ${
                active
                  ? `${sTheme.stripClass} text-white border-transparent shadow-sm`
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-slate-300'
              }`}
            >
              {sub.shortName.includes(`(${sub.code})`) ? sub.shortName : `${sub.shortName} (${sub.code})`}
            </button>
          );
        })}
      </div>

      {/* Mobile Compact Chapter Picker (< lg) so reading workspace appears right away */}
      <div className="no-print lg:hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3 space-y-2 shadow-sm">
        <div className="flex items-center gap-2">
          <select
            value={activeChapter?.id ?? ''}
            onChange={(e) => setSelectedChapterId(e.target.value)}
            aria-label="Select NCERT chapter"
            className="flex-1 min-h-[44px] px-3 py-2 text-xs font-semibold rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
          >
            {chapters.map((ch) => (
              <option key={ch.id} value={ch.id}>
                {profile.completedChapters.includes(ch.id) ? '✓ ' : ''}{ch.number}: {ch.title} ({ch.weightage})
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => setBookmarkFilter((f) => (f === 'all' ? 'bookmarked' : 'all'))}
            aria-label="Toggle bookmarked chapters"
            className={`min-h-[44px] px-3 rounded-xl border text-xs font-semibold inline-flex items-center gap-1 shrink-0 ${
              bookmarkFilter === 'bookmarked'
                ? `${theme.softBgClass} ${theme.borderClass} ${theme.textClass}`
                : 'border-slate-200 dark:border-slate-700'
            }`}
          >
            <Bookmark className={`w-4 h-4 ${bookmarkFilter === 'bookmarked' ? 'fill-current' : ''}`} />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start min-w-0">
        {/* Desktop Book-Style Chapter Rail — expands fully to show all chapters */}
        <div className="no-print hidden lg:block lg:col-span-4 min-w-0 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-sm">
          <div className={`h-1 w-full ${theme.stripClass}`} />
          <div className="p-4 space-y-3">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder={`Search ${subjectCfg.shortName} chapters...`}
                className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
              />
            </div>

            <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-slate-800 text-[11px] font-semibold">
              <button
                type="button"
                onClick={() => setBookmarkFilter('all')}
                className={`py-1.5 rounded-lg ${
                  bookmarkFilter === 'all'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                All ({allSubjectChapters.length})
              </button>
              <button
                type="button"
                onClick={() => setBookmarkFilter('bookmarked')}
                className={`py-1.5 rounded-lg inline-flex items-center justify-center gap-1 ${
                  bookmarkFilter === 'bookmarked'
                    ? `bg-white dark:bg-slate-900 ${theme.textClass} shadow-sm`
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                <Bookmark className="w-3 h-3" /> Saved
              </button>
            </div>

            {chapters.length === 0 ? (
              <div className="py-8 text-center text-xs text-slate-500">
                {bookmarkFilter === 'bookmarked'
                  ? 'No bookmarked chapters in this subject yet.'
                  : 'No matching chapters found.'}
              </div>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {chapters.map((ch) => {
                  const done = profile.completedChapters.includes(ch.id);
                  const chBookmarked = bookmarkedSet.has(ch.id);
                  const active = activeChapter?.id === ch.id;
                  return (
                    <div
                      key={ch.id}
                      className={`py-2.5 px-2.5 rounded-xl flex items-start justify-between gap-2 cursor-pointer transition-colors ${
                        active ? theme.softBgClass : 'hover:bg-slate-50 dark:hover:bg-slate-800/50'
                      }`}
                      onClick={() => setSelectedChapterId(ch.id)}
                    >
                      <div className="min-w-0">
                        <div className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                          <span>
                            {ch.number} · {ch.weightage}
                          </span>
                          {chBookmarked && <Bookmark className={`w-3 h-3 ${theme.textClass} fill-current`} />}
                        </div>
                        <div className={`text-xs font-semibold leading-snug ${active ? theme.textClass : 'text-slate-900 dark:text-white'}`}>
                          {ch.title}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleChapterComplete(ch.id);
                        }}
                        title={done ? 'Mark incomplete' : 'Mark chapter completed'}
                        className="p-1 shrink-0"
                      >
                        {done ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                        ) : (
                          <Circle className="w-4 h-4 text-slate-300 dark:text-slate-600" />
                        )}
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Reading Workspace */}
        {activeChapter && (
          <div className="lg:col-span-8 min-w-0 space-y-5">
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-sm print-surface min-w-0">
              <div className={`h-1 w-full ${theme.stripClass}`} />
              <div className="p-4 sm:p-6 space-y-6 min-w-0">
                <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
                  <div>
                    <div className={`text-xs font-semibold ${theme.textClass}`}>
                      {subjectCfg.name} ({subjectCfg.code}) · {activeChapter.unit} · {activeChapter.weightage}
                    </div>
                    <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white mt-1">
                      {activeChapter.number}: {activeChapter.title}
                    </h2>
                    <p className="text-[11px] text-slate-500 mt-1">
                      Source: NCERT Class X Rationalised Textbook Summary + Curated Board Notes
                    </p>
                  </div>

                  <div className="no-print flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onToggleBookmarkChapter(activeChapter.id)}
                      className={`min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-semibold border inline-flex items-center gap-1.5 whitespace-nowrap ${
                        isBookmarked
                          ? `${theme.softBgClass} ${theme.borderClass} ${theme.textClass}`
                          : 'border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      <Bookmark className={`w-3.5 h-3.5 ${isBookmarked ? 'fill-current' : ''}`} />
                      {isBookmarked ? 'Saved' : 'Save'}
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggleChapterComplete(activeChapter.id)}
                      className={`min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-semibold border inline-flex items-center gap-1.5 whitespace-nowrap ${
                        profile.completedChapters.includes(activeChapter.id)
                          ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-400 text-emerald-800 dark:text-emerald-200'
                          : 'border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      {profile.completedChapters.includes(activeChapter.id) ? 'Completed' : 'Mark Done'}
                    </button>
                    <button
                      type="button"
                      onClick={() => window.print()}
                      className="min-h-[38px] px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
                    >
                      <Printer className="w-3.5 h-3.5" /> Print
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onAskTutorTopic(
                          subjectCfg.name,
                          `Explain the high-yield board concepts and give a 5-question CBSE quiz for ${activeChapter.title} (${subjectCfg.name}).`
                        )
                      }
                      className="min-h-[38px] px-3 py-1.5 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
                    >
                      <MessageSquare className="w-3.5 h-3.5" /> Ask AI Tutor
                    </button>
                  </div>
                </div>

                {showHindi && (
                  <div className="rounded-xl bg-amber-50/75 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/50 p-4 text-sm text-slate-800 dark:text-slate-200">
                    <div className="text-xs font-bold text-amber-800 dark:text-amber-300 mb-1">
                      हिंदी सारांश (Hindi Concept Support)
                    </div>
                    <p>
                      {activeChapter.hindiSummary ||
                        `इस अध्याय (${activeChapter.title}) के मुख्य सूत्र, NCERT परिभाषाएँ और बोर्ड परीक्षा के महत्वपूर्ण बिंदु नीचे दिए गए हैं। विस्तृत हिंदी व्याख्या के लिए 'Ask AI Tutor' बटन दबाएँ।`}
                    </p>
                  </div>
                )}

                {/* Quick vs Detailed Content */}
                <div className="space-y-5">
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-3 flex items-center gap-1.5">
                      <BookOpen className={`w-4 h-4 ${theme.textClass}`} />
                      {mode === 'quick' ? 'Quick Revision Points' : 'Detailed Concept Explanation'}
                    </h3>
                    {mode === 'quick' ? (
                      <ol className="space-y-2.5 text-sm text-slate-700 dark:text-slate-300">
                        {activeChapter.quickRevisionBullets.map((b, i) => (
                          <li key={i} className="flex items-start gap-3">
                            <span className={`mt-0.5 w-6 h-6 rounded-lg ${theme.softBgClass} ${theme.textClass} text-[11px] font-mono-num font-bold flex items-center justify-center shrink-0`}>
                              {String(i + 1).padStart(2, '0')}
                            </span>
                            <div className="min-w-0 flex-1 pt-0.5">
                              <MathContent content={b} />
                            </div>
                          </li>
                        ))}
                      </ol>
                    ) : (
                      <div className="space-y-3">
                        <MathContent content={activeChapter.detailedNotes} />
                        <div className="pt-2">
                          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                            Important NCERT Definitions
                          </h4>
                          <ul className="space-y-2">
                            {activeChapter.keyDefinitions.map((d, i) => (
                              <li key={i} className="bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700/60 rounded-xl px-3.5 py-2.5 text-xs">
                                <MathContent content={d} />
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Formulas / Dates */}
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-2.5">
                      Key Formulas, Equations &amp; Dates
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 min-w-0">
                      {activeChapter.keyFormulasOrDates.map((f, i) => (
                        <div
                          key={i}
                          className={`rounded-xl border ${theme.borderClass} ${theme.softBgClass} px-3.5 py-2.5 text-xs min-w-0 overflow-x-auto`}
                        >
                          <MathContent content={f} />
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Common Mistakes */}
                  <div className="rounded-xl border border-rose-200 dark:border-rose-900/50 bg-rose-50/60 dark:bg-rose-950/25 p-4 space-y-1.5">
                    <h3 className="text-xs font-bold text-rose-800 dark:text-rose-300">
                      Common Board Exam Mistakes to Avoid
                    </h3>
                    {activeChapter.commonMistakes.map((m, i) => (
                      <MathContent key={i} content={m} className="text-xs text-rose-900 dark:text-rose-200" />
                    ))}
                  </div>

                  {/* NCERT Textbook Exercise Highlights */}
                  <div className="space-y-2.5">
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                      NCERT Exercise Key Questions
                    </h3>
                    {activeChapter.ncertExerciseHighlights.map((ex, i) => (
                      <div
                        key={i}
                        className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 p-3.5 space-y-1.5 text-xs"
                      >
                        <div className="font-semibold text-slate-900 dark:text-white">
                          <MathContent content={`Q: ${ex.q}`} />
                        </div>
                        <div className="text-slate-600 dark:text-slate-300">
                          <MathContent content={`Ans: ${ex.a}`} />
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Chapter Quick MCQ Check (with Fresh AI Questions) */}
                  <div className="no-print space-y-3 pt-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                          Quick Revision MCQs ({activeRevisionMcqs.length})
                        </h3>
                        <p className="text-[11px] text-slate-500">
                          Fresh questions never repeat previously seen MCQs for this chapter.
                        </p>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          disabled={loadingFreshMcqs}
                          onClick={() => void handleLoadFreshChapterMcqs(false)}
                          className="min-h-[34px] px-3 py-1.5 rounded-xl bg-[#2563EB] hover:bg-blue-700 disabled:opacity-60 text-white text-[11px] font-semibold inline-flex items-center gap-1.5"
                        >
                          {loadingFreshMcqs ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                          Load More (+5 New)
                        </button>
                        <button
                          type="button"
                          disabled={loadingFreshMcqs}
                          onClick={() => void handleLoadFreshChapterMcqs(true)}
                          className="min-h-[34px] px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-[11px] font-semibold inline-flex items-center gap-1 hover:bg-slate-50 dark:hover:bg-slate-800"
                        >
                          <RefreshCw className="w-3.5 h-3.5" /> New Revision Set
                        </button>
                      </div>
                    </div>

                    {freshMcqError && (
                      <div className="rounded-xl border border-rose-200 bg-rose-50 dark:bg-rose-950/40 p-2.5 text-xs text-rose-700 dark:text-rose-200">
                        {freshMcqError}
                      </div>
                    )}

                    {activeRevisionMcqs.map((q, qIdx) => {
                      const chosen = mcqChoice[q.id];
                      const checked = mcqChecked[q.id];
                      return (
                        <div key={q.id} className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-3">
                          <div className="flex items-center justify-between gap-2">
                            <div className={`text-xs font-bold ${theme.textClass}`}>
                              Concept Check Q{qIdx + 1}
                            </div>
                            {q.isAiFresh && (
                              <span className="text-[9px] font-bold uppercase px-1.5 py-0.5 rounded bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                                Fresh Question
                              </span>
                            )}
                          </div>
                          <MathContent content={q.question} className="font-medium" />
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            {q.options.map((opt, idx) => {
                              const isRight = idx === q.correctIndex;
                              let cls = 'border-slate-200 dark:border-slate-700';
                              if (checked) {
                                if (isRight) cls = 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40';
                                else if (chosen === idx) cls = 'border-rose-500 bg-rose-50 dark:bg-rose-950/40';
                              } else if (chosen === idx) {
                                cls = `${theme.borderClass} ${theme.softBgClass}`;
                              }
                              return (
                                <button
                                  key={idx}
                                  type="button"
                                  onClick={() => {
                                    const nextChoice = { ...mcqChoice, [q.id]: idx };
                                    const nextChecked = { ...mcqChecked, [q.id]: true };
                                    setMcqChoice(nextChoice);
                                    if (!checked) {
                                      setMcqChecked(nextChecked);
                                      onRecordQuizAttempt(idx === q.correctIndex ? 1 : 0, 1);
                                      const allDone = activeRevisionMcqs.every((m) => nextChecked[m.id]);
                                      if (allDone && activeRevisionMcqs.length > 0) {
                                        const right = activeRevisionMcqs.filter((m) => nextChoice[m.id] === m.correctIndex).length;
                                        addStudyHistoryItem({
                                          category: 'ncert-quiz',
                                          subject: subjectCfg.shortName,
                                          title: `${activeChapter.number}: ${activeChapter.title}`,
                                          scoreLabel: `${right}/${activeRevisionMcqs.length}`,
                                          scorePct: Math.round((right / activeRevisionMcqs.length) * 100),
                                          summary: `Completed NCERT Quick Revision MCQ set (${activeRevisionMcqs.length} questions).`,
                                        });
                                      }
                                    }
                                  }}
                                  className={`min-h-[44px] text-left px-3 py-2 rounded-xl border text-xs transition-colors ${cls}`}
                                >
                                  <MathContent content={opt} />
                                </button>
                              );
                            })}
                          </div>
                          {checked && (
                            <div className="text-xs text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-800/60 p-3 rounded-lg">
                              <MathContent content={q.explanation} />
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Prev / Next Chapter Navigation */}
                {(prevChapter || nextChapter) && (
                  <div className="no-print flex items-center justify-between gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
                    {prevChapter ? (
                      <button
                        type="button"
                        onClick={() => setSelectedChapterId(prevChapter.id)}
                        className="min-h-[42px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold inline-flex items-center gap-1.5 max-w-[48%] truncate hover:bg-slate-50 dark:hover:bg-slate-800"
                      >
                        <ChevronLeft className="w-4 h-4 shrink-0" />
                        <span className="truncate">{prevChapter.title}</span>
                      </button>
                    ) : <span />}
                    {nextChapter && (
                      <button
                        type="button"
                        onClick={() => setSelectedChapterId(nextChapter.id)}
                        className={`min-h-[42px] px-3 py-2 rounded-xl ${theme.stripClass} text-white text-xs font-semibold inline-flex items-center gap-1.5 max-w-[48%] truncate`}
                      >
                        <span className="truncate">{nextChapter.title}</span>
                        <ChevronRight className="w-4 h-4 shrink-0" />
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Chapter Personal Notes & Spaced Repetition Card */}
            <div className="no-print rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-6 space-y-4 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <StickyNote className={`w-4 h-4 ${theme.textClass}`} />
                  My Chapter Notes &amp; Spaced Repetition ({chapterNotes.length})
                </h3>
                <span className="text-[11px] text-slate-500">
                  Synced to Revision Planner
                </span>
              </div>

              {chapterNotes.length > 0 && (
                <div className="space-y-2">
                  {chapterNotes.map((n) => (
                    <div
                      key={n.id}
                      className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 p-3 text-xs space-y-1"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-slate-900 dark:text-white">{n.title}</span>
                        <span className="font-mono-num text-[11px] text-emerald-700 dark:text-emerald-400">
                          Review: {n.intervalDays}d cycle
                        </span>
                      </div>
                      <p className="text-slate-600 dark:text-slate-300 whitespace-pre-wrap">{n.content}</p>
                    </div>
                  ))}
                </div>
              )}

              <form onSubmit={handleSaveQuickNote} className="space-y-2.5 pt-2 border-t border-slate-100 dark:border-slate-800">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <input
                    type="text"
                    value={noteTitle}
                    onChange={(e) => setNoteTitle(e.target.value)}
                    placeholder={`Note title for ${activeChapter.title}...`}
                    className="sm:col-span-2 min-h-[42px] px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                  />
                  <button
                    type="submit"
                    disabled={!noteTitle.trim() || !noteContent.trim()}
                    className="min-h-[42px] px-3 py-2 rounded-xl bg-[#2563EB] hover:bg-blue-700 disabled:opacity-50 text-white text-xs font-semibold inline-flex items-center justify-center gap-1 whitespace-nowrap"
                  >
                    <Plus className="w-3.5 h-3.5" /> Save Note
                  </button>
                </div>
                <textarea
                  rows={2}
                  value={noteContent}
                  onChange={(e) => setNoteContent(e.target.value)}
                  placeholder="Write formula tricks, NCERT exception points, or self-reminder..."
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                />
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
