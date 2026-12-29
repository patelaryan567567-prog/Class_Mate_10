import { useCallback, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import {
  Atom,
  BarChart3,
  BookMarked,
  BookOpen,
  Calculator,
  CalendarDays,
  ClipboardCheck,
  FileArchive,
  FileText,
  FolderOpen,
  Globe2,
  LayoutDashboard,
  LayoutGrid,
  LogIn,
  LogOut,
  Menu,
  MessageSquare,
  Moon,
  PenTool,
  Search,
  Sun,
  Timer,
  X,
} from 'lucide-react';
import { auth, googleProvider, testFirestoreConnection } from './firebase';
import {
  createMistakeDoc,
  createPersonalNoteDoc,
  createTarget,
  deleteMistakeDoc,
  deletePersonalNoteDoc,
  deleteSavedPaperDoc,
  deleteTargetDoc,
  ensureStudentProfile,
  fetchMistakes,
  fetchMockAttempts,
  fetchPersonalNotes,
  fetchSavedPapers,
  fetchTargets,
  saveGeneratedPaper,
  saveMockAttemptDoc,
  toggleMistakeMasteredDoc,
  toggleTargetDoc,
  updateCompletedChapters,
  updateNoteIntervalDoc,
  updateProfilePreferences,
  updateStudyStats,
} from './services/firestoreService';
import { NCERT_CHAPTERS } from './data/ncertCurriculum';
import { SUBJECT_MAP } from './data/subjectsAndDatesheet';
import { ErrorBoundary } from './components/ErrorBoundary';
import { DashboardView } from './components/DashboardView';
import { AiSqpGeneratorView } from './components/AiSqpGeneratorView';
import { NcertLearningHubView } from './components/NcertLearningHubView';
import { SubjectCentresView } from './components/SubjectCentresView';
import { SstMasterLabView } from './components/SstMasterLabView';
import { PyqSqpLibraryView } from './components/PyqSqpLibraryView';
import { MockTestCentreView } from './components/MockTestCentreView';
import { MistakeBookView } from './components/MistakeBookView';
import { RevisionPlannerView } from './components/RevisionPlannerView';
import { AnalyticsView, PdfDocumentCentreView } from './components/AnalyticsAndPdfCentreView';
import { AiDoubtSolverView } from './components/AiDoubtSolverView';
import { QuickMenuModal } from './components/QuickMenuModal';
import { FocusTimerWidget } from './components/FocusTimerWidget';
import type {
  MistakeCategory,
  MistakeEntry,
  MockAttempt,
  NavTabId,
  PersonalNote,
  PyqQuestion,
  SavedPaper,
  StudentProfile,
  StudyPhase,
  StudyTarget,
  SubjectId,
  ToastMessage,
} from './types/boardmate';

const LOCAL_STORAGE_KEY = 'boardmate10_state_v1';

const DEFAULT_PROFILE: StudentProfile = {
  uid: 'guest',
  displayName: 'Class 10 Scholar',
  mathTrack: 'standard',
  selectedSubjects: ['maths-std', 'science', 'sst', 'english', 'hindi-a'],
  completedChapters: [],
  targetPercentage: 95,
  dailyStudyHours: 5,
  sprintDays: 45,
  selectedExamId: 'maths-std',
  questionsAttempted: 0,
  questionsCorrect: 0,
  studyMinutesTotal: 0,
};

const DEFAULT_TARGETS: StudyTarget[] = [
  {
    id: 'tgt-init-1',
    uid: 'guest',
    text: 'Revise Triangles BPT Theorem & solve 10 Maths PYQs',
    subject: 'Maths (Std)',
    phase: 'Phase 2',
    completed: false,
    createdAtMs: Date.now(),
  },
  {
    id: 'tgt-init-2',
    uid: 'guest',
    text: 'Practise all 8 History + 19 Geography pins in SST Map Lab',
    subject: 'Social Science',
    phase: 'Phase 4',
    completed: false,
    createdAtMs: Date.now() - 1000,
  },
];

const NAV_GROUPS: {
  label: string;
  labelClass: string;
  items: {
    id: NavTabId;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    iconClass: string;
    iconBgClass: string;
    activeClass: string;
    activeGlow: string;
    dotClass: string;
  }[];
}[] = [
  {
    label: 'Study & Plan',
    labelClass: 'text-cyan-400/80',
    items: [
      {
        id: 'dashboard',
        label: 'Dashboard',
        icon: LayoutDashboard,
        iconClass: 'text-blue-400',
        iconBgClass: 'bg-blue-500/15 border-blue-500/25',
        activeClass: 'bg-gradient-to-r from-blue-600/35 to-cyan-500/15 border-blue-400/60 text-white',
        activeGlow: '0 0 20px -4px rgba(59, 130, 246, 0.72), inset 0 0 12px rgba(59, 130, 246, 0.16)',
        dotClass: 'bg-cyan-300 shadow-[0_0_8px_#67e8f9]',
      },
      {
        id: 'ncert-hub',
        label: 'NCERT Hub',
        icon: BookOpen,
        iconClass: 'text-emerald-400',
        iconBgClass: 'bg-emerald-500/15 border-emerald-500/25',
        activeClass: 'bg-gradient-to-r from-emerald-600/35 to-teal-500/15 border-emerald-400/60 text-white',
        activeGlow: '0 0 20px -4px rgba(16, 185, 129, 0.7), inset 0 0 12px rgba(16, 185, 129, 0.16)',
        dotClass: 'bg-emerald-300 shadow-[0_0_8px_#6ee7b7]',
      },
      {
        id: 'revision-planner',
        label: '45-Day Planner',
        icon: CalendarDays,
        iconClass: 'text-amber-400',
        iconBgClass: 'bg-amber-500/15 border-amber-500/25',
        activeClass: 'bg-gradient-to-r from-amber-500/35 to-orange-500/15 border-amber-400/60 text-white',
        activeGlow: '0 0 20px -4px rgba(245, 158, 11, 0.7), inset 0 0 12px rgba(245, 158, 11, 0.16)',
        dotClass: 'bg-amber-300 shadow-[0_0_8px_#fcd34d]',
      },
      {
        id: 'ai-tutor',
        label: 'AI Doubt Solver',
        icon: MessageSquare,
        iconClass: 'text-violet-400',
        iconBgClass: 'bg-violet-500/15 border-violet-500/25',
        activeClass: 'bg-gradient-to-r from-violet-600/35 to-fuchsia-500/15 border-violet-400/60 text-white',
        activeGlow: '0 0 20px -4px rgba(139, 92, 246, 0.75), inset 0 0 12px rgba(139, 92, 246, 0.18)',
        dotClass: 'bg-violet-300 shadow-[0_0_8px_#c4b5fd]',
      },
    ],
  },
  {
    label: 'Subject Labs',
    labelClass: 'text-emerald-400/80',
    items: [
      {
        id: 'maths-centre',
        label: 'Maths Centre',
        icon: Calculator,
        iconClass: 'text-cyan-400',
        iconBgClass: 'bg-cyan-500/15 border-cyan-500/25',
        activeClass: 'bg-gradient-to-r from-cyan-500/35 to-blue-600/15 border-cyan-400/60 text-white',
        activeGlow: '0 0 20px -4px rgba(6, 182, 212, 0.72), inset 0 0 12px rgba(6, 182, 212, 0.16)',
        dotClass: 'bg-cyan-300 shadow-[0_0_8px_#67e8f9]',
      },
      {
        id: 'science-centre',
        label: 'Science Centre',
        icon: Atom,
        iconClass: 'text-teal-400',
        iconBgClass: 'bg-teal-500/15 border-teal-500/25',
        activeClass: 'bg-gradient-to-r from-teal-500/35 to-emerald-600/15 border-teal-400/60 text-white',
        activeGlow: '0 0 20px -4px rgba(20, 184, 166, 0.72), inset 0 0 12px rgba(20, 184, 166, 0.16)',
        dotClass: 'bg-teal-300 shadow-[0_0_8px_#5eead4]',
      },
      {
        id: 'sst-centre',
        label: 'SST & Map Lab',
        icon: Globe2,
        iconClass: 'text-orange-400',
        iconBgClass: 'bg-orange-500/15 border-orange-500/25',
        activeClass: 'bg-gradient-to-r from-orange-500/35 to-amber-500/15 border-orange-400/60 text-white',
        activeGlow: '0 0 20px -4px rgba(249, 115, 22, 0.72), inset 0 0 12px rgba(249, 115, 22, 0.16)',
        dotClass: 'bg-orange-300 shadow-[0_0_8px_#fdba74]',
      },
      {
        id: 'english-centre',
        label: 'English Centre',
        icon: PenTool,
        iconClass: 'text-indigo-400',
        iconBgClass: 'bg-indigo-500/15 border-indigo-500/25',
        activeClass: 'bg-gradient-to-r from-indigo-500/35 to-violet-500/15 border-indigo-400/60 text-white',
        activeGlow: '0 0 20px -4px rgba(99, 102, 241, 0.75), inset 0 0 12px rgba(99, 102, 241, 0.16)',
        dotClass: 'bg-indigo-300 shadow-[0_0_8px_#a5b4fc]',
      },
    ],
  },
  {
    label: 'Papers & Exams',
    labelClass: 'text-fuchsia-400/80',
    items: [
      {
        id: 'ai-sqp',
        label: 'AI Paper Gen',
        icon: FileText,
        iconClass: 'text-fuchsia-400',
        iconBgClass: 'bg-fuchsia-500/15 border-fuchsia-500/25',
        activeClass: 'bg-gradient-to-r from-fuchsia-600/35 to-blue-600/15 border-fuchsia-400/60 text-white',
        activeGlow: '0 0 20px -4px rgba(217, 70, 239, 0.72), inset 0 0 12px rgba(217, 70, 239, 0.18)',
        dotClass: 'bg-fuchsia-300 shadow-[0_0_8px_#f0abfc]',
      },
      {
        id: 'pyq-sqp',
        label: 'PYQs & SQPs',
        icon: FileArchive,
        iconClass: 'text-rose-400',
        iconBgClass: 'bg-rose-500/15 border-rose-500/25',
        activeClass: 'bg-gradient-to-r from-rose-600/35 to-pink-500/15 border-rose-400/60 text-white',
        activeGlow: '0 0 20px -4px rgba(244, 63, 94, 0.72), inset 0 0 12px rgba(244, 63, 94, 0.16)',
        dotClass: 'bg-rose-300 shadow-[0_0_8px_#fda4af]',
      },
      {
        id: 'mock-tests',
        label: 'Mock Tests',
        icon: ClipboardCheck,
        iconClass: 'text-cyan-300',
        iconBgClass: 'bg-cyan-400/15 border-cyan-400/25',
        activeClass: 'bg-gradient-to-r from-cyan-600/35 to-indigo-500/15 border-cyan-300/60 text-white',
        activeGlow: '0 0 20px -4px rgba(34, 211, 238, 0.72), inset 0 0 12px rgba(34, 211, 238, 0.16)',
        dotClass: 'bg-cyan-200 shadow-[0_0_8px_#a5f3fc]',
      },
    ],
  },
  {
    label: 'Track & Tools',
    labelClass: 'text-rose-400/80',
    items: [
      {
        id: 'mistake-book',
        label: 'Mistake Book',
        icon: BookMarked,
        iconClass: 'text-pink-400',
        iconBgClass: 'bg-pink-500/15 border-pink-500/25',
        activeClass: 'bg-gradient-to-r from-pink-600/35 to-rose-500/15 border-pink-400/60 text-white',
        activeGlow: '0 0 20px -4px rgba(236, 72, 153, 0.72), inset 0 0 12px rgba(236, 72, 153, 0.16)',
        dotClass: 'bg-pink-300 shadow-[0_0_8px_#f9a8d4]',
      },
      {
        id: 'analytics',
        label: 'Analytics',
        icon: BarChart3,
        iconClass: 'text-lime-400',
        iconBgClass: 'bg-lime-500/15 border-lime-500/25',
        activeClass: 'bg-gradient-to-r from-emerald-600/35 to-lime-500/15 border-lime-400/60 text-white',
        activeGlow: '0 0 20px -4px rgba(132, 204, 22, 0.65), inset 0 0 12px rgba(132, 204, 22, 0.16)',
        dotClass: 'bg-lime-300 shadow-[0_0_8px_#bef264]',
      },
      {
        id: 'pdf-centre',
        label: 'PDF & Sources',
        icon: FolderOpen,
        iconClass: 'text-purple-400',
        iconBgClass: 'bg-purple-500/15 border-purple-500/25',
        activeClass: 'bg-gradient-to-r from-purple-600/35 to-indigo-500/15 border-purple-400/60 text-white',
        activeGlow: '0 0 20px -4px rgba(168, 85, 247, 0.72), inset 0 0 12px rgba(168, 85, 247, 0.16)',
        dotClass: 'bg-purple-300 shadow-[0_0_8px_#d8b4fe]',
      },
    ],
  },
];

const NAV_ITEMS = NAV_GROUPS.flatMap((g) => g.items);

function computeBoardCountdownBadge() {
  const diffMs = Math.max(0, new Date('2027-02-17T10:30:00+05:30').getTime() - Date.now());
  const days = Math.floor(diffMs / 86400000);
  const hours = Math.floor((diffMs % 86400000) / 3600000);
  return `${days}d ${hours}h to 17 Feb`;
}

const CHAPTER_BOOKMARKS_KEY = 'boardmate10_bookmarked_chapters_v1';

export default function App() {
  const [activeTab, setActiveTab] = useState<NavTabId>('dashboard');
  const [sqpSubjectHint, setSqpSubjectHint] = useState<SubjectId | undefined>(undefined);
  const [ncertChapterHint, setNcertChapterHint] = useState<{ subjectId: SubjectId; chapterId: string } | null>(null);
  const [tutorInitialPrompt, setTutorInitialPrompt] = useState<{ subject: string; text: string } | null>(null);
  const [darkMode, setDarkMode] = useState<boolean>(() => localStorage.getItem('boardmate_theme') === 'dark');
  const [globalSearch, setGlobalSearch] = useState('');
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [countdownBadge, setCountdownBadge] = useState(computeBoardCountdownBadge);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [quickMenuOpen, setQuickMenuOpen] = useState(false);
  const [focusTimerOpen, setFocusTimerOpen] = useState(false);

  // Auth state
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);

  // App Data
  const [profile, setProfile] = useState<StudentProfile>(DEFAULT_PROFILE);
  const [targets, setTargets] = useState<StudyTarget[]>(DEFAULT_TARGETS);
  const [savedPapers, setSavedPapers] = useState<SavedPaper[]>([]);
  const [mockAttempts, setMockAttempts] = useState<MockAttempt[]>([]);
  const [mistakes, setMistakes] = useState<MistakeEntry[]>([]);
  const [personalNotes, setPersonalNotes] = useState<PersonalNote[]>([]);
  const [bookmarkedIds, setBookmarkedIds] = useState<string[]>([]);
  const [bookmarkedChapters, setBookmarkedChapters] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(CHAPTER_BOOKMARKS_KEY);
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  });

  const pushToast = useCallback((title: string, tone: ToastMessage['tone'] = 'info') => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-3), { id, title, tone }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  }, []);

  // Theme sync
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('boardmate_theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('boardmate_theme', 'light');
    }
  }, [darkMode]);

  // Countdown header badge tick
  useEffect(() => {
    const t = window.setInterval(() => setCountdownBadge(computeBoardCountdownBadge()), 60000);
    return () => window.clearInterval(t);
  }, []);

  // Global Ctrl+K / Cmd+K shortcut to open All-Access Menu
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setQuickMenuOpen((v) => !v);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Boot Firestore connection check & Auth listener
  useEffect(() => {
    testFirestoreConnection();
    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      setUser(fbUser);
      setAuthReady(true);
      if (fbUser && fbUser.emailVerified) {
        try {
          const loadedProfile = await ensureStudentProfile(
            fbUser.uid,
            fbUser.displayName || 'CBSE Scholar',
            {
              mathTrack: DEFAULT_PROFILE.mathTrack,
              selectedSubjects: DEFAULT_PROFILE.selectedSubjects,
              completedChapters: [],
              targetPercentage: DEFAULT_PROFILE.targetPercentage,
              dailyStudyHours: DEFAULT_PROFILE.dailyStudyHours,
              sprintDays: DEFAULT_PROFILE.sprintDays,
              selectedExamId: DEFAULT_PROFILE.selectedExamId,
              questionsAttempted: 0,
              questionsCorrect: 0,
              studyMinutesTotal: 0,
            }
          );
          setProfile(loadedProfile);
          const [tList, pList, mList, errList, nList] = await Promise.all([
            fetchTargets(fbUser.uid),
            fetchSavedPapers(fbUser.uid),
            fetchMockAttempts(fbUser.uid),
            fetchMistakes(fbUser.uid),
            fetchPersonalNotes(fbUser.uid),
          ]);
          setTargets(tList);
          setSavedPapers(pList);
          setMockAttempts(mList);
          setMistakes(errList);
          setPersonalNotes(nList);
        } catch (err) {
          pushToast('Signed in, but cloud sync encountered a permissions error.', 'error');
          console.error(err);
        }
      } else {
        // Load guest localStorage state
        try {
          const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
          if (raw) {
            const parsed = JSON.parse(raw);
            if (parsed.profile) setProfile(parsed.profile);
            if (Array.isArray(parsed.targets)) setTargets(parsed.targets);
            if (Array.isArray(parsed.savedPapers)) setSavedPapers(parsed.savedPapers);
            if (Array.isArray(parsed.mockAttempts)) setMockAttempts(parsed.mockAttempts);
            if (Array.isArray(parsed.mistakes)) setMistakes(parsed.mistakes);
            if (Array.isArray(parsed.personalNotes)) setPersonalNotes(parsed.personalNotes);
            if (Array.isArray(parsed.bookmarkedIds)) setBookmarkedIds(parsed.bookmarkedIds);
          }
        } catch {
          // Ignore malformed local state
        }
      }
    });
    return unsub;
  }, [pushToast]);

  // Persist guest mode to localStorage automatically
  useEffect(() => {
    if (!authReady || user) return;
    try {
      localStorage.setItem(
        LOCAL_STORAGE_KEY,
        JSON.stringify({
          profile,
          targets,
          savedPapers,
          mockAttempts,
          mistakes,
          personalNotes,
          bookmarkedIds,
        })
      );
    } catch {
      // Storage quota fallback
    }
  }, [authReady, user, profile, targets, savedPapers, mockAttempts, mistakes, personalNotes, bookmarkedIds]);

  const handleSignIn = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
      pushToast('Signed in! Your BoardMate 10 progress is now synced to the cloud.', 'success');
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Google Sign-In was cancelled.', 'warning');
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
    setProfile(DEFAULT_PROFILE);
    setTargets(DEFAULT_TARGETS);
    pushToast('Signed out. Switched to local browser storage.', 'info');
  };

  const handleUpdateProfile = async (patch: Partial<StudentProfile>) => {
    const next = { ...profile, ...patch };
    setProfile(next);
    if (user?.emailVerified) {
      try {
        await updateProfilePreferences(user.uid, {
          displayName: next.displayName,
          mathTrack: next.mathTrack,
          selectedSubjects: next.selectedSubjects,
          targetPercentage: next.targetPercentage,
          dailyStudyHours: next.dailyStudyHours,
          sprintDays: next.sprintDays,
          selectedExamId: next.selectedExamId,
        });
      } catch (err) {
        console.error(err);
      }
    }
  };

  const handleToggleChapterComplete = async (chapterId: string) => {
    const exists = profile.completedChapters.includes(chapterId);
    const nextChapters = exists
      ? profile.completedChapters.filter((id) => id !== chapterId)
      : [...profile.completedChapters, chapterId];
    setProfile((prev) => ({ ...prev, completedChapters: nextChapters }));
    if (user?.emailVerified) {
      try {
        await updateCompletedChapters(user.uid, nextChapters);
      } catch (err) {
        console.error(err);
      }
    }
  };

  const handleRecordQuizAttempt = async (correct: number, total: number) => {
    const nextAttempted = profile.questionsAttempted + total;
    const nextCorrect = profile.questionsCorrect + correct;
    setProfile((prev) => ({
      ...prev,
      questionsAttempted: nextAttempted,
      questionsCorrect: nextCorrect,
    }));
    if (user?.emailVerified) {
      try {
        await updateStudyStats(user.uid, {
          questionsAttempted: nextAttempted,
          questionsCorrect: nextCorrect,
          studyMinutesTotal: profile.studyMinutesTotal,
        });
      } catch (err) {
        console.error(err);
      }
    }
  };

  const handleLogStudyMinutes = useCallback(
    async (minutes: number) => {
      const nextMinutes = profile.studyMinutesTotal + Math.max(1, minutes);
      setProfile((prev) => ({
        ...prev,
        studyMinutesTotal: prev.studyMinutesTotal + Math.max(1, minutes),
      }));
      if (user?.emailVerified) {
        try {
          await updateStudyStats(user.uid, {
            questionsAttempted: profile.questionsAttempted,
            questionsCorrect: profile.questionsCorrect,
            studyMinutesTotal: nextMinutes,
          });
        } catch (err) {
          console.error(err);
        }
      }
    },
    [profile.questionsAttempted, profile.questionsCorrect, profile.studyMinutesTotal, user]
  );

  const handleAddTarget = async (text: string, subject: string, phase: StudyPhase) => {
    const item: StudyTarget = {
      id: `tgt_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      uid: user?.uid || 'guest',
      text,
      subject,
      phase,
      completed: false,
      createdAtMs: Date.now(),
    };
    setTargets((prev) => [item, ...prev]);
    if (user?.emailVerified) {
      try {
        await createTarget(user.uid, item);
      } catch (err) {
        console.error(err);
      }
    }
  };

  const handleToggleTarget = async (id: string, completed: boolean) => {
    setTargets((prev) => prev.map((t) => (t.id === id ? { ...t, completed } : t)));
    if (user?.emailVerified) {
      try {
        await toggleTargetDoc(user.uid, id, completed);
      } catch (err) {
        console.error(err);
      }
    }
  };

  const handleDeleteTarget = async (id: string) => {
    setTargets((prev) => prev.filter((t) => t.id !== id));
    if (user?.emailVerified) {
      try {
        await deleteTargetDoc(user.uid, id);
      } catch (err) {
        console.error(err);
      }
    }
  };

  const handleSavePaper = async (paper: Omit<SavedPaper, 'id' | 'uid' | 'createdAtMs'>) => {
    const item: SavedPaper = {
      ...paper,
      id: `paper_${Date.now()}`,
      uid: user?.uid || 'guest',
      createdAtMs: Date.now(),
    };
    setSavedPapers((prev) => [item, ...prev]);
    if (user?.emailVerified) {
      try {
        await saveGeneratedPaper(user.uid, item);
      } catch (err) {
        console.error(err);
      }
    }
  };

  const handleDeletePaper = async (id: string) => {
    setSavedPapers((prev) => prev.filter((p) => p.id !== id));
    if (user?.emailVerified) {
      try {
        await deleteSavedPaperDoc(user.uid, id);
      } catch (err) {
        console.error(err);
      }
    }
  };

  const handleSaveMockAttempt = async (attempt: Omit<MockAttempt, 'id' | 'uid' | 'createdAtMs'>) => {
    const item: MockAttempt = {
      ...attempt,
      id: `mock_${Date.now()}`,
      uid: user?.uid || 'guest',
      createdAtMs: Date.now(),
    };
    setMockAttempts((prev) => [item, ...prev]);
    handleRecordQuizAttempt(attempt.correctCount, attempt.correctCount + attempt.incorrectCount);
    if (user?.emailVerified) {
      try {
        await saveMockAttemptDoc(user.uid, item);
      } catch (err) {
        console.error(err);
      }
    }
  };

  const handleAddMistake = async (m: {
    subject: string;
    chapter: string;
    question: string;
    attemptedAnswer: string;
    correctAnswer: string;
    category: MistakeCategory;
    explanation: string;
  }) => {
    const item: MistakeEntry = {
      ...m,
      id: `err_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      uid: user?.uid || 'guest',
      mastered: false,
      createdAtMs: Date.now(),
    };
    setMistakes((prev) => [item, ...prev]);
    if (user?.emailVerified) {
      try {
        await createMistakeDoc(user.uid, item);
      } catch (err) {
        console.error(err);
      }
    }
  };

  const handleToggleMistakeMastered = async (id: string, mastered: boolean) => {
    setMistakes((prev) => prev.map((m) => (m.id === id ? { ...m, mastered } : m)));
    if (user?.emailVerified) {
      try {
        await toggleMistakeMasteredDoc(user.uid, id, mastered);
      } catch (err) {
        console.error(err);
      }
    }
  };

  const handleDeleteMistake = async (id: string) => {
    setMistakes((prev) => prev.filter((m) => m.id !== id));
    if (user?.emailVerified) {
      try {
        await deleteMistakeDoc(user.uid, id);
      } catch (err) {
        console.error(err);
      }
    }
  };

  const handleSavePersonalNote = async (note: Omit<PersonalNote, 'id' | 'uid' | 'createdAtMs'>) => {
    const item: PersonalNote = {
      ...note,
      id: `note_${Date.now()}`,
      uid: user?.uid || 'guest',
      createdAtMs: Date.now(),
    };
    setPersonalNotes((prev) => [item, ...prev]);
    pushToast('Personal note saved!', 'success');
    if (user?.emailVerified) {
      try {
        await createPersonalNoteDoc(user.uid, item);
      } catch (err) {
        console.error(err);
      }
    }
  };

  const handleUpdateNoteInterval = async (id: string, intervalDays: number) => {
    setPersonalNotes((prev) => prev.map((n) => (n.id === id ? { ...n, intervalDays } : n)));
    if (user?.emailVerified) {
      try {
        await updateNoteIntervalDoc(user.uid, id, intervalDays);
      } catch (err) {
        console.error(err);
      }
    }
  };

  const handleDeletePersonalNote = async (id: string) => {
    setPersonalNotes((prev) => prev.filter((n) => n.id !== id));
    if (user?.emailVerified) {
      try {
        await deletePersonalNoteDoc(user.uid, id);
      } catch (err) {
        console.error(err);
      }
    }
  };

  const handleToggleBookmark = (pyq: PyqQuestion) => {
    setBookmarkedIds((prev) =>
      prev.includes(pyq.id) ? prev.filter((id) => id !== pyq.id) : [...prev, pyq.id]
    );
  };

  const handleToggleBookmarkChapter = (chapterId: string) => {
    setBookmarkedChapters((prev) => {
      const next = prev.includes(chapterId)
        ? prev.filter((id) => id !== chapterId)
        : [...prev, chapterId];
      try {
        localStorage.setItem(CHAPTER_BOOKMARKS_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage error
      }
      return next;
    });
  };

  const searchResults = useMemo(() => {
    const q = globalSearch.trim().toLowerCase();
    if (!q || q.length < 2) return [];
    return NCERT_CHAPTERS.filter(
      (c) =>
        c.title.toLowerCase().includes(q) ||
        c.unit.toLowerCase().includes(q) ||
        SUBJECT_MAP[c.subjectId]?.name.toLowerCase().includes(q)
    ).slice(0, 6);
  }, [globalSearch]);

  const navigateTo = (tab: NavTabId, subjectHint?: SubjectId) => {
    if (subjectHint) setSqpSubjectHint(subjectHint);
    setActiveTab(tab);
  };

  return (
    <ErrorBoundary>
      <div className="min-h-screen flex flex-col lg:flex-row app-neon-canvas text-slate-900 dark:text-slate-100">
        {/* Desktop Sidebar (Neon-Accented BoardMate 10 Shell) */}
        <aside className="no-print hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 border-r border-blue-500/20 sidebar-neon-shell text-slate-100 z-30">
          <div className="px-5 py-4 border-b border-slate-800/80 flex items-center justify-between gap-2 relative overflow-hidden">
            <div className="absolute -top-6 -left-6 w-24 h-24 rounded-full bg-blue-500/20 blur-2xl pointer-events-none" />
            <div className="relative">
              <div className="text-lg font-extrabold tracking-tight text-white flex items-center gap-1.5">
                BoardMate <span className="neon-brand-text">10</span>
              </div>
              <div className="text-[11px] text-cyan-300/75 font-medium">
                CBSE Class 10 · Session 2026–27
              </div>
            </div>
          </div>

          <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-4">
            {NAV_GROUPS.map((group) => (
              <div key={group.label} className="space-y-1">
                <div className={`px-3 text-[10px] font-bold uppercase tracking-widest ${group.labelClass}`}>
                  {group.label}
                </div>
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const active = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setActiveTab(item.id)}
                      style={active ? { boxShadow: item.activeGlow } : undefined}
                      className={`group w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-xs font-semibold border transition-all duration-150 whitespace-nowrap ${
                        active
                          ? item.activeClass
                          : 'border-transparent text-slate-300 hover:bg-white/[0.06] hover:border-white/10 hover:text-white'
                      }`}
                    >
                      <span
                        className={`w-7 h-7 rounded-lg border flex items-center justify-center shrink-0 transition-transform duration-150 group-hover:scale-105 ${item.iconBgClass} ${item.iconClass}`}
                      >
                        <Icon className="w-3.5 h-3.5" />
                      </span>
                      <span className="truncate flex-1 text-left">{item.label}</span>
                      {active && <span className={`w-2 h-2 rounded-full shrink-0 ${item.dotClass}`} />}
                    </button>
                  );
                })}
              </div>
            ))}
          </nav>

          <div className="p-3 border-t border-slate-800/80 text-xs bg-[#050914]/80">
            {user ? (
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="font-semibold text-white truncate">{user.displayName || 'Student'}</div>
                  <div className="text-[11px] text-emerald-400">Cloud Sync Active</div>
                </div>
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="p-2 rounded-lg border border-slate-700 text-slate-300 hover:text-rose-400 hover:border-rose-500/50 transition-colors"
                  title="Sign out"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={handleSignIn}
                className="neon-cta-btn w-full py-2.5 px-3 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-cyan-500 hover:brightness-110 text-white font-semibold inline-flex items-center justify-center gap-2 transition-all"
              >
                <LogIn className="w-3.5 h-3.5" /> Sign In to Cloud Sync
              </button>
            )}
          </div>
        </aside>

        {/* Main Column */}
        <div className="flex-1 lg:pl-64 flex flex-col min-h-screen">
          {/* Top Bar */}
          <header className="no-print neon-header-line sticky top-0 z-20 bg-white/90 dark:bg-[#080e1d]/90 backdrop-blur-md px-3 sm:px-6 lg:px-8 h-14 flex items-center justify-between gap-2 sm:gap-4">
            <div className="flex items-center gap-2 lg:hidden shrink-0">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Open navigation drawer"
                className="min-w-[40px] min-h-[40px] rounded-lg border border-blue-200 dark:border-blue-500/30 text-slate-700 dark:text-cyan-300 hover:bg-blue-50 dark:hover:bg-blue-950/50 inline-flex items-center justify-center"
              >
                <Menu className="w-4 h-4" />
              </button>
              <span className="text-sm sm:text-base font-extrabold text-[#0F2942] dark:text-white whitespace-nowrap">
                BoardMate <span className="neon-brand-text">10</span>
              </span>
            </div>

            <div className="relative flex-1 max-w-md hidden sm:block">
              <Search className="w-4 h-4 text-slate-400 dark:text-cyan-400/70 absolute left-3 top-2.5" />
              <input
                type="text"
                value={globalSearch}
                onChange={(e) => setGlobalSearch(e.target.value)}
                placeholder="Search NCERT chapter or subject..."
                className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 dark:border-blue-500/25 bg-slate-50/90 dark:bg-slate-900/80 text-xs focus:outline-none focus:ring-2 focus:ring-cyan-400/60"
              />
              {searchResults.length > 0 && (
                <div className="absolute left-0 right-0 mt-1 rounded-xl border border-slate-200 dark:border-blue-500/30 bg-white dark:bg-slate-900 shadow-lg overflow-hidden z-40">
                  {searchResults.map((ch) => (
                    <button
                      key={ch.id}
                      type="button"
                      onClick={() => {
                        setGlobalSearch('');
                        setNcertChapterHint({ subjectId: ch.subjectId, chapterId: ch.id });
                        setActiveTab('ncert-hub');
                      }}
                      className="w-full text-left px-3.5 py-2.5 text-xs hover:bg-slate-50 dark:hover:bg-slate-800 border-b border-slate-100 dark:border-slate-800 last:border-none"
                    >
                      <div className="font-semibold text-slate-900 dark:text-white">
                        {ch.number}: {ch.title}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        {SUBJECT_MAP[ch.subjectId]?.name} · {ch.weightage}
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0 ml-auto">
              <span className="neon-countdown hidden md:inline-block text-xs font-mono-num font-bold text-[#2563EB] dark:text-cyan-300 whitespace-nowrap pr-1">
                {countdownBadge}
              </span>
              <button
                type="button"
                onClick={() => setFocusTimerOpen(true)}
                aria-label="Open Focus Timer"
                title="Focus Timer"
                className="min-w-[38px] min-h-[38px] rounded-xl border border-emerald-200 dark:border-emerald-500/35 bg-emerald-50/70 dark:bg-emerald-500/10 hover:shadow-[0_0_16px_-3px_rgba(16,185,129,0.6)] text-emerald-700 dark:text-emerald-300 inline-flex items-center justify-center shrink-0 transition-all"
              >
                <Timer className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setDarkMode((d) => !d)}
                aria-label="Toggle dark mode"
                className="min-w-[38px] min-h-[38px] rounded-xl border border-slate-200 dark:border-amber-400/35 bg-white dark:bg-amber-400/10 hover:shadow-[0_0_16px_-3px_rgba(251,191,36,0.5)] inline-flex items-center justify-center shrink-0 transition-all"
              >
                {darkMode ? <Sun className="w-4 h-4 text-amber-300" /> : <Moon className="w-4 h-4 text-indigo-600" />}
              </button>
            </div>
          </header>

          {/* Active Page Content */}
          <main className="flex-1 p-4 md:p-8 pb-24 lg:pb-10 max-w-7xl w-full mx-auto">
            {activeTab === 'dashboard' && (
              <DashboardView
                profile={profile}
                targets={targets}
                mockAttempts={mockAttempts}
                onNavigate={navigateTo}
                onUpdateProfile={handleUpdateProfile}
                onAddTarget={handleAddTarget}
                onToggleTarget={handleToggleTarget}
                onDeleteTarget={handleDeleteTarget}
                onOpenFocusTimer={() => setFocusTimerOpen(true)}
                onOpenQuickMenu={() => setQuickMenuOpen(true)}
              />
            )}
            {activeTab === 'ai-sqp' && (
              <AiSqpGeneratorView
                profile={profile}
                initialSubject={sqpSubjectHint}
                savedPapers={savedPapers}
                onSavePaper={handleSavePaper}
                onDeletePaper={handleDeletePaper}
                onToast={pushToast}
              />
            )}
            {activeTab === 'ncert-hub' && (
              <NcertLearningHubView
                profile={{ ...profile, bookmarkedChapters }}
                initialHint={ncertChapterHint}
                personalNotes={personalNotes}
                onSavePersonalNote={handleSavePersonalNote}
                onToggleBookmarkChapter={handleToggleBookmarkChapter}
                onToggleChapterComplete={handleToggleChapterComplete}
                onAskTutorTopic={(subject, text) => {
                  setTutorInitialPrompt({ subject, text });
                  setActiveTab('ai-tutor');
                }}
                onRecordQuizAttempt={handleRecordQuizAttempt}
              />
            )}
            {(activeTab === 'maths-centre' || activeTab === 'science-centre' || activeTab === 'english-centre') && (
              <SubjectCentresView centre={activeTab} profile={profile} onToast={pushToast} />
            )}
            {activeTab === 'sst-centre' && (
              <SstMasterLabView onAddMistake={handleAddMistake} onToast={pushToast} />
            )}
            {activeTab === 'pyq-sqp' && (
              <PyqSqpLibraryView
                bookmarkedIds={bookmarkedIds}
                onToggleBookmark={handleToggleBookmark}
                onAddMistake={handleAddMistake}
                onToast={pushToast}
              />
            )}
            {activeTab === 'mock-tests' && (
              <MockTestCentreView
                profile={profile}
                mockAttempts={mockAttempts}
                onSaveAttempt={handleSaveMockAttempt}
                onAddMistake={handleAddMistake}
                onToast={pushToast}
              />
            )}
            {activeTab === 'mistake-book' && (
              <MistakeBookView
                mistakes={mistakes}
                onAddMistake={handleAddMistake}
                onToggleMastered={handleToggleMistakeMastered}
                onDeleteMistake={handleDeleteMistake}
              />
            )}
            {activeTab === 'revision-planner' && (
              <RevisionPlannerView
                profile={profile}
                personalNotes={personalNotes}
                onSavePersonalNote={handleSavePersonalNote}
                onUpdateNoteInterval={handleUpdateNoteInterval}
                onDeletePersonalNote={handleDeletePersonalNote}
                onRecordQuizAttempt={handleRecordQuizAttempt}
              />
            )}
            {activeTab === 'analytics' && (
              <AnalyticsView
                profile={profile}
                mockAttempts={mockAttempts}
                mistakes={mistakes}
                onNavigate={navigateTo}
              />
            )}
            {activeTab === 'ai-tutor' && (
              <AiDoubtSolverView
                initialPrompt={tutorInitialPrompt}
                onClearInitialPrompt={() => setTutorInitialPrompt(null)}
                onToast={pushToast}
              />
            )}
            {activeTab === 'pdf-centre' && (
              <PdfDocumentCentreView
                profile={profile}
                savedPapers={savedPapers}
                targets={targets}
                mistakes={mistakes}
                personalNotes={personalNotes}
                mockAttempts={mockAttempts}
                onOpenPaper={() => setActiveTab('ai-sqp')}
                onOpenMaps={() => setActiveTab('sst-centre')}
                onOpenLibrary={() => setActiveTab('pyq-sqp')}
                onToast={pushToast}
              />
            )}
          </main>
        </div>

        {/* Mobile Slide-Over Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="no-print lg:hidden fixed inset-0 z-50 flex">
            <div
              className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
              onClick={() => setMobileMenuOpen(false)}
              aria-hidden="true"
            />
            <aside className="relative z-10 w-72 max-w-[82vw] h-full sidebar-neon-shell text-slate-100 border-r border-blue-500/20 flex flex-col shadow-2xl">
              <div className="px-5 py-4 border-b border-slate-800/80 flex items-center justify-between">
                <div>
                  <div className="text-lg font-extrabold tracking-tight text-white">
                    BoardMate <span className="neon-brand-text">10</span>
                  </div>
                  <div className="text-[11px] text-cyan-300/75">CBSE Class 10 · 2026–27</div>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close navigation menu"
                  className="p-2 rounded-lg border border-slate-700 text-slate-300 hover:bg-slate-800"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-4">
                {NAV_GROUPS.map((group) => (
                  <div key={group.label} className="space-y-1">
                    <div className={`px-3 text-[10px] font-bold uppercase tracking-widest ${group.labelClass}`}>
                      {group.label}
                    </div>
                    {group.items.map((item) => {
                      const Icon = item.icon;
                      const active = activeTab === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => {
                            setActiveTab(item.id);
                            setMobileMenuOpen(false);
                          }}
                          style={active ? { boxShadow: item.activeGlow } : undefined}
                          className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-xs font-semibold border transition-all whitespace-nowrap ${
                            active
                              ? item.activeClass
                              : 'border-transparent text-slate-300 hover:bg-white/[0.06] hover:text-white'
                          }`}
                        >
                          <span className={`w-7 h-7 rounded-lg border flex items-center justify-center shrink-0 ${item.iconBgClass} ${item.iconClass}`}>
                            <Icon className="w-3.5 h-3.5" />
                          </span>
                          <span className="truncate flex-1 text-left">{item.label}</span>
                          {active && <span className={`w-2 h-2 rounded-full shrink-0 ${item.dotClass}`} />}
                        </button>
                      );
                    })}
                  </div>
                ))}
              </nav>

              <div className="p-3 border-t border-slate-800/80 text-xs bg-[#050914]/80">
                {user ? (
                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="font-semibold text-white truncate">{user.displayName || 'Student'}</div>
                      <div className="text-[11px] text-emerald-400">Cloud Sync Active</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        handleSignOut();
                        setMobileMenuOpen(false);
                      }}
                      className="p-2 rounded-lg border border-slate-700 text-slate-300 hover:text-rose-400"
                      title="Sign out"
                    >
                      <LogOut className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      handleSignIn();
                      setMobileMenuOpen(false);
                    }}
                    className="neon-cta-btn w-full py-2.5 px-3 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-cyan-500 text-white font-semibold inline-flex items-center justify-center gap-2"
                  >
                    <LogIn className="w-3.5 h-3.5" /> Sign In to Cloud Sync
                  </button>
                )}
              </div>
            </aside>
          </div>
        )}

        {/* Mobile Bottom Navigation */}
        <nav className="no-print lg:hidden fixed bottom-0 inset-x-0 bg-white/95 dark:bg-slate-900/95 backdrop-blur border-t border-slate-200 dark:border-slate-800 px-1 py-1 pb-safe flex items-center justify-around z-30">
          {[
            { id: 'dashboard' as NavTabId, label: 'Home', icon: LayoutDashboard },
            { id: 'ai-sqp' as NavTabId, label: 'Papers', icon: FileText },
            { id: 'ncert-hub' as NavTabId, label: 'NCERT', icon: BookOpen },
            { id: 'sst-centre' as NavTabId, label: 'Maps', icon: Globe2 },
          ].map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`min-h-[44px] flex-1 flex flex-col items-center justify-center gap-0.5 px-1 rounded-lg text-[10px] font-semibold transition-colors ${
                  active ? 'text-[#2563EB] dark:text-blue-400 bg-blue-50/70 dark:bg-blue-950/40' : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{item.label}</span>
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => setQuickMenuOpen(true)}
            className={`min-h-[44px] flex-1 flex flex-col items-center justify-center gap-0.5 px-1 rounded-lg text-[10px] font-semibold transition-colors ${
              quickMenuOpen ? 'text-[#2563EB] dark:text-blue-400 bg-blue-50/70 dark:bg-blue-950/40' : 'text-slate-700 dark:text-slate-200'
            }`}
          >
            <LayoutGrid className="w-4 h-4" />
            <span>Menu</span>
          </button>
        </nav>

        {/* All-Access Command Menu */}
        <QuickMenuModal
          open={quickMenuOpen}
          activeTab={activeTab}
          darkMode={darkMode}
          countdownBadge={countdownBadge}
          userDisplayName={user?.displayName || (user ? 'Student' : null)}
          studyMinutesTotal={profile.studyMinutesTotal}
          onClose={() => setQuickMenuOpen(false)}
          onNavigate={(tab) => setActiveTab(tab)}
          onOpenChapter={(subjectId, chapterId) => {
            setNcertChapterHint({ subjectId, chapterId });
            setActiveTab('ncert-hub');
          }}
          onToggleDarkMode={() => setDarkMode((d) => !d)}
          onOpenFocusTimer={() => setFocusTimerOpen(true)}
          onSignIn={handleSignIn}
          onSignOut={handleSignOut}
        />

        {/* Focus Timer Widget */}
        <FocusTimerWidget
          open={focusTimerOpen}
          totalMinutesLogged={profile.studyMinutesTotal}
          onClose={() => setFocusTimerOpen(false)}
          onLogMinutes={handleLogStudyMinutes}
          onToast={pushToast}
        />

        {/* Global Toast Stack */}
        <div className="no-print fixed bottom-20 lg:bottom-5 right-4 z-50 space-y-2 max-w-sm">
          {toasts.map((t) => (
            <div
              key={t.id}
              className={`px-4 py-3 rounded-lg shadow-lg border text-xs font-medium ${
                t.tone === 'error'
                  ? 'bg-rose-950 border-rose-800 text-rose-100'
                  : t.tone === 'warning'
                    ? 'bg-amber-950 border-amber-800 text-amber-100'
                    : t.tone === 'success'
                      ? 'bg-emerald-950 border-emerald-800 text-emerald-100'
                      : 'bg-slate-900 border-slate-700 text-white'
              }`}
            >
              {t.title}
            </div>
          ))}
        </div>
      </div>
    </ErrorBoundary>
  );
}
