export type StudyHistoryCategory =
  | 'writing'
  | 'grammar'
  | 'science-diagram'
  | 'science-equation'
  | 'maths-solver'
  | 'ncert-quiz'
  | 'sst-quiz'
  | 'sst-map'
  | 'literature';

export interface StudyHistoryItem {
  id: string;
  category: StudyHistoryCategory;
  subject: string;
  title: string;
  scoreLabel?: string;
  scorePct?: number;
  summary: string;
  detailText?: string;
  extraText?: string;
  createdAtMs: number;
}

const HISTORY_STORAGE_KEY = 'boardmate10_study_history_v1';
const MAX_HISTORY_ITEMS = 180;
export const STUDY_HISTORY_EVENT = 'boardmate10:history-updated';

export function getStudyHistory(): StudyHistoryItem[] {
  try {
    const raw = localStorage.getItem(HISTORY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is StudyHistoryItem =>
        Boolean(item) &&
        typeof item.id === 'string' &&
        typeof item.title === 'string' &&
        typeof item.createdAtMs === 'number'
    );
  } catch {
    return [];
  }
}

function writeHistory(items: StudyHistoryItem[]): void {
  try {
    localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(items.slice(0, MAX_HISTORY_ITEMS)));
    window.dispatchEvent(new CustomEvent(STUDY_HISTORY_EVENT));
  } catch {
    // Ignore quota errors gracefully
  }
}

export function addStudyHistoryItem(
  entry: Omit<StudyHistoryItem, 'id' | 'createdAtMs'>
): StudyHistoryItem {
  const item: StudyHistoryItem = {
    ...entry,
    id: `hist_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    createdAtMs: Date.now(),
  };
  const current = getStudyHistory();
  writeHistory([item, ...current].slice(0, MAX_HISTORY_ITEMS));
  return item;
}

export function deleteStudyHistoryItem(id: string): StudyHistoryItem[] {
  const next = getStudyHistory().filter((item) => item.id !== id);
  writeHistory(next);
  return next;
}

export function clearStudyHistory(category?: StudyHistoryCategory): StudyHistoryItem[] {
  const next = category
    ? getStudyHistory().filter((item) => item.category !== category)
    : [];
  writeHistory(next);
  return next;
}

export const HISTORY_CATEGORY_META: Record<
  StudyHistoryCategory,
  { label: string; colorClass: string; badgeClass: string }
> = {
  writing: {
    label: 'English Writing',
    colorClass: 'text-indigo-700 dark:text-indigo-300',
    badgeClass: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-300 border-indigo-200 dark:border-indigo-800',
  },
  grammar: {
    label: 'English Grammar',
    colorClass: 'text-violet-700 dark:text-violet-300',
    badgeClass: 'bg-violet-100 text-violet-800 dark:bg-violet-950/60 dark:text-violet-300 border-violet-200 dark:border-violet-800',
  },
  literature: {
    label: 'English Literature',
    colorClass: 'text-purple-700 dark:text-purple-300',
    badgeClass: 'bg-purple-100 text-purple-800 dark:bg-purple-950/60 dark:text-purple-300 border-purple-200 dark:border-purple-800',
  },
  'science-diagram': {
    label: 'Science Diagrams',
    colorClass: 'text-emerald-700 dark:text-emerald-300',
    badgeClass: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800',
  },
  'science-equation': {
    label: 'Chemical Equations',
    colorClass: 'text-teal-700 dark:text-teal-300',
    badgeClass: 'bg-teal-100 text-teal-800 dark:bg-teal-950/60 dark:text-teal-300 border-teal-200 dark:border-teal-800',
  },
  'maths-solver': {
    label: 'Maths Solutions',
    colorClass: 'text-blue-700 dark:text-blue-300',
    badgeClass: 'bg-blue-100 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300 border-blue-200 dark:border-blue-800',
  },
  'ncert-quiz': {
    label: 'NCERT Revision',
    colorClass: 'text-cyan-700 dark:text-cyan-300',
    badgeClass: 'bg-cyan-100 text-cyan-800 dark:bg-cyan-950/60 dark:text-cyan-300 border-cyan-200 dark:border-cyan-800',
  },
  'sst-quiz': {
    label: 'SST Practice',
    colorClass: 'text-amber-700 dark:text-amber-300',
    badgeClass: 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300 border-amber-200 dark:border-amber-800',
  },
  'sst-map': {
    label: 'SST Map Test',
    colorClass: 'text-orange-700 dark:text-orange-300',
    badgeClass: 'bg-orange-100 text-orange-800 dark:bg-orange-950/60 dark:text-orange-300 border-orange-200 dark:border-orange-800',
  },
};
