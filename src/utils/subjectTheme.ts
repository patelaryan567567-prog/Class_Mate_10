import type { SubjectId } from '../types/boardmate';

export interface SubjectThemeTokens {
  hex: string;
  barClass: string;
  textClass: string;
  softBgClass: string;
  borderClass: string;
  ringClass: string;
  heroAccentClass: string;
  stripClass: string;
  gradientClass: string;
  label: string;
}

const THEMES: Record<string, SubjectThemeTokens> = {
  maths: {
    hex: '#2563EB',
    barClass: 'bg-blue-600 dark:bg-blue-500',
    textClass: 'text-blue-700 dark:text-blue-300',
    softBgClass: 'bg-blue-50 dark:bg-blue-950/45',
    borderClass: 'border-blue-200 dark:border-blue-800/70',
    ringClass: 'ring-blue-500/30',
    heroAccentClass: 'from-blue-600 to-indigo-700',
    stripClass: 'bg-blue-600',
    gradientClass: 'from-blue-600/10 via-indigo-500/5 to-transparent',
    label: 'Mathematics',
  },
  science: {
    hex: '#059669',
    barClass: 'bg-emerald-600 dark:bg-emerald-500',
    textClass: 'text-emerald-700 dark:text-emerald-300',
    softBgClass: 'bg-emerald-50 dark:bg-emerald-950/45',
    borderClass: 'border-emerald-200 dark:border-emerald-800/70',
    ringClass: 'ring-emerald-500/30',
    heroAccentClass: 'from-emerald-600 to-teal-700',
    stripClass: 'bg-emerald-600',
    gradientClass: 'from-emerald-600/10 via-teal-500/5 to-transparent',
    label: 'Science',
  },
  sst: {
    hex: '#D97706',
    barClass: 'bg-amber-500 dark:bg-amber-400',
    textClass: 'text-amber-800 dark:text-amber-300',
    softBgClass: 'bg-amber-50 dark:bg-amber-950/45',
    borderClass: 'border-amber-200 dark:border-amber-800/70',
    ringClass: 'ring-amber-500/30',
    heroAccentClass: 'from-amber-600 to-orange-700',
    stripClass: 'bg-amber-500',
    gradientClass: 'from-amber-500/12 via-orange-500/5 to-transparent',
    label: 'Social Science',
  },
  english: {
    hex: '#4F46E5',
    barClass: 'bg-indigo-600 dark:bg-indigo-500',
    textClass: 'text-indigo-700 dark:text-indigo-300',
    softBgClass: 'bg-indigo-50 dark:bg-indigo-950/45',
    borderClass: 'border-indigo-200 dark:border-indigo-800/70',
    ringClass: 'ring-indigo-500/30',
    heroAccentClass: 'from-indigo-600 to-violet-700',
    stripClass: 'bg-indigo-600',
    gradientClass: 'from-indigo-600/10 via-violet-500/5 to-transparent',
    label: 'English',
  },
  hindi: {
    hex: '#E11D48',
    barClass: 'bg-rose-600 dark:bg-rose-500',
    textClass: 'text-rose-700 dark:text-rose-300',
    softBgClass: 'bg-rose-50 dark:bg-rose-950/45',
    borderClass: 'border-rose-200 dark:border-rose-800/70',
    ringClass: 'ring-rose-500/30',
    heroAccentClass: 'from-rose-600 to-pink-700',
    stripClass: 'bg-rose-600',
    gradientClass: 'from-rose-600/10 via-pink-500/5 to-transparent',
    label: 'Hindi',
  },
  skill: {
    hex: '#0891B2',
    barClass: 'bg-cyan-600 dark:bg-cyan-500',
    textClass: 'text-cyan-700 dark:text-cyan-300',
    softBgClass: 'bg-cyan-50 dark:bg-cyan-950/45',
    borderClass: 'border-cyan-200 dark:border-cyan-800/70',
    ringClass: 'ring-cyan-500/30',
    heroAccentClass: 'from-cyan-600 to-blue-700',
    stripClass: 'bg-cyan-600',
    gradientClass: 'from-cyan-600/10 via-blue-500/5 to-transparent',
    label: 'IT / AI',
  },
  sanskrit: {
    hex: '#9333EA',
    barClass: 'bg-purple-600 dark:bg-purple-500',
    textClass: 'text-purple-700 dark:text-purple-300',
    softBgClass: 'bg-purple-50 dark:bg-purple-950/45',
    borderClass: 'border-purple-200 dark:border-purple-800/70',
    ringClass: 'ring-purple-500/30',
    heroAccentClass: 'from-purple-600 to-fuchsia-700',
    stripClass: 'bg-purple-600',
    gradientClass: 'from-purple-600/10 via-fuchsia-500/5 to-transparent',
    label: 'Sanskrit',
  },
};

export function getSubjectTheme(subjectOrId?: SubjectId | string | null): SubjectThemeTokens {
  if (!subjectOrId) return THEMES.maths;
  const s = subjectOrId.toLowerCase();
  if (s.includes('math') || s === '041' || s === '241') return THEMES.maths;
  if (s.includes('sci') && !s.includes('social')) return THEMES.science;
  if (s.includes('sst') || s.includes('social') || s.includes('hist') || s.includes('geo') || s.includes('econ') || s.includes('pol')) {
    return THEMES.sst;
  }
  if (s.includes('eng')) return THEMES.english;
  if (s.includes('hin')) return THEMES.hindi;
  if (s.includes('sans')) return THEMES.sanskrit;
  if (s === 'it' || s === 'ai' || s.includes('info') || s.includes('artificial') || s.includes('402') || s.includes('417')) {
    return THEMES.skill;
  }
  return THEMES.maths;
}

export function daysUntilExam(iso: string): number {
  const diff = new Date(iso).getTime() - Date.now();
  return Math.max(0, Math.ceil(diff / 86400000));
}

export interface CbseGradeInfo {
  grade: string;
  remark: string;
  textClass: string;
  bgClass: string;
}

export function computeCbseGrade(pct: number): CbseGradeInfo {
  if (pct >= 91) {
    return {
      grade: 'A1',
      remark: 'Distinction Track',
      textClass: 'text-emerald-700 dark:text-emerald-300',
      bgClass: 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200 dark:border-emerald-800',
    };
  }
  if (pct >= 81) {
    return {
      grade: 'A2',
      remark: 'Strong Board Band',
      textClass: 'text-blue-700 dark:text-blue-300',
      bgClass: 'bg-blue-50 dark:bg-blue-950/50 border-blue-200 dark:border-blue-800',
    };
  }
  if (pct >= 71) {
    return {
      grade: 'B1',
      remark: 'Above Average',
      textClass: 'text-indigo-700 dark:text-indigo-300',
      bgClass: 'bg-indigo-50 dark:bg-indigo-950/50 border-indigo-200 dark:border-indigo-800',
    };
  }
  if (pct >= 61) {
    return {
      grade: 'B2',
      remark: 'Solid Foundation',
      textClass: 'text-amber-700 dark:text-amber-300',
      bgClass: 'bg-amber-50 dark:bg-amber-950/50 border-amber-200 dark:border-amber-800',
    };
  }
  if (pct >= 51) {
    return {
      grade: 'C1',
      remark: 'Focus & Revise',
      textClass: 'text-orange-700 dark:text-orange-300',
      bgClass: 'bg-orange-50 dark:bg-orange-950/50 border-orange-200 dark:border-orange-800',
    };
  }
  if (pct >= 33) {
    return {
      grade: 'D',
      remark: 'Needs Intensive Sprint',
      textClass: 'text-rose-700 dark:text-rose-300',
      bgClass: 'bg-rose-50 dark:bg-rose-950/50 border-rose-200 dark:border-rose-800',
    };
  }
  return {
    grade: 'E',
    remark: 'Below Passing (33%)',
    textClass: 'text-rose-800 dark:text-rose-300',
    bgClass: 'bg-rose-100 dark:bg-rose-950/60 border-rose-300 dark:border-rose-800',
  };
}
