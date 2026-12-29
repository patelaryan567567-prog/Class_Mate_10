export type SubjectId =
  | 'maths-std'
  | 'maths-basic'
  | 'science'
  | 'sst'
  | 'english'
  | 'hindi-a'
  | 'hindi-b'
  | 'sanskrit'
  | 'it'
  | 'ai';

export type NavTabId =
  | 'dashboard'
  | 'ai-sqp'
  | 'saved-papers'
  | 'ncert-hub'
  | 'maths-centre'
  | 'science-centre'
  | 'sst-centre'
  | 'english-centre'
  | 'pyq-sqp'
  | 'mock-tests'
  | 'mistake-book'
  | 'revision-planner'
  | 'analytics'
  | 'ai-tutor'
  | 'history'
  | 'pdf-centre';

export type MathTrack = 'standard' | 'basic';

export type StudyPhase = 'Phase 1' | 'Phase 2' | 'Phase 3' | 'Phase 4';

export type MistakeCategory =
  | 'Conceptual mistake'
  | 'Calculation mistake'
  | 'Incorrect formula'
  | 'Misreading the question'
  | 'Incomplete answer'
  | 'Incorrect map location'
  | 'Grammar or presentation mistake';

export interface SubjectConfig {
  id: SubjectId;
  code: string;
  name: string;
  shortName: string;
  examDateIso: string; // e.g. '2027-02-17T10:30:00+05:30'
  examDateLabel: string;
  totalMarks: number;
  durationMinutes: number;
  academicSource: string;
  officialUrl: string;
}

export interface ChapterItem {
  id: string;
  subjectId: SubjectId;
  unit: string;
  subDiscipline?: 'Physics' | 'Chemistry' | 'Biology' | 'History' | 'Geography' | 'Political Science' | 'Economics' | 'Literature' | 'Grammar & Writing';
  number: string;
  title: string;
  weightage: string;
  keyDefinitions: string[];
  keyFormulasOrDates: string[];
  quickRevisionBullets: string[];
  detailedNotes: string;
  hindiSummary?: string;
  commonMistakes: string[];
  ncertExerciseHighlights: { q: string; a: string }[];
  mcqs: {
    id: string;
    question: string;
    options: [string, string, string, string];
    correctIndex: number;
    explanation: string;
  }[];
}

export interface PyqQuestion {
  id: string;
  subjectId: SubjectId;
  chapter: string;
  topic: string;
  year: number;
  source: string;
  marks: 1 | 2 | 3 | 4 | 5 | 6;
  difficulty: 'Easy' | 'Moderate' | 'Hard';
  qType: 'MCQ' | 'Assertion-Reason' | 'VSA' | 'SA' | 'LA' | 'Case-Based' | 'Map';
  isCompetency: boolean;
  question: string;
  markingSchemePoints: string[];
  solution: string;
}

export interface EmbeddedSqpDoc {
  id: string;
  subjectId: SubjectId;
  subjectLabel: string;
  code: string;
  session: string;
  timeAllowed: string;
  maxMarks: number;
  sourceTitle: string;
  sourceUrl: string;
  officialPaperPdfUrl?: string;
  officialMsPdfUrl?: string;
  aiBenchmarkPdfUrl?: string;
  aiBenchmarkTitle?: string;
  competencyBreakdown?: string;
  blueprintSections?: { label: string; marks: number; questions: string }[];
  verificationStatus: 'Verified 2026-27 Official SQP & MS';
  paperHtml: string;
  markingSchemeHtml: string;
}

export interface AiBenchmarkPaper {
  id: string;
  subjectId: SubjectId;
  subjectLabel: string;
  code: string;
  title: string;
  setTag: string;
  setNumber?: '01' | '02' | '03';
  pages: number;
  maxMarks: number;
  timeAllowed: string;
  competencyBreakdown: string;
  pdfUrl: string;
  highlights: string[];
}

export interface MapLocationPin {
  id: string;
  name: string;
  category: 'History' | 'Geography';
  subType: string;
  state: string;
  yearOrRiver: string;
  marksWeightage: string;
  examNote: string;
  x: number; // 0-800 SVG coordinate
  y: number; // 0-880 SVG coordinate
  labelDx?: number;
  labelDy?: number;
  labelAnchor?: 'start' | 'end';
}

export interface StudentProfile {
  uid: string;
  displayName: string;
  mathTrack: MathTrack;
  selectedSubjects: SubjectId[];
  completedChapters: string[];
  bookmarkedChapters?: string[];
  targetPercentage: number;
  dailyStudyHours: number;
  sprintDays: number;
  selectedExamId: SubjectId;
  questionsAttempted: number;
  questionsCorrect: number;
  studyMinutesTotal: number;
}

export interface StudyTarget {
  id: string;
  uid: string;
  text: string;
  subject: string;
  phase: StudyPhase;
  completed: boolean;
  createdAtMs: number;
}

export interface SavedPaper {
  id: string;
  uid: string;
  title: string;
  subject: string;
  mode: 'Board Simulator' | 'Practice Paper' | 'Challenge Paper';
  setLabel: 'Set A' | 'Set B' | 'Set C';
  scope: string;
  difficulty: string;
  totalMarks: number;
  durationMinutes: number;
  paperContent: string;
  markingSchemeContent: string;
  createdAtMs: number;
}

export interface MockAttempt {
  id: string;
  uid: string;
  title: string;
  subject: string;
  score: number;
  maxScore: number;
  accuracy: number;
  timeSpentSeconds: number;
  correctCount: number;
  incorrectCount: number;
  unattemptedCount: number;
  weakChapters: string[];
  createdAtMs: number;
}

export interface MistakeEntry {
  id: string;
  uid: string;
  subject: string;
  chapter: string;
  question: string;
  attemptedAnswer: string;
  correctAnswer: string;
  category: MistakeCategory;
  explanation: string;
  mastered: boolean;
  createdAtMs: number;
}

export interface PersonalNote {
  id: string;
  uid: string;
  subject: string;
  chapter: string;
  title: string;
  content: string;
  intervalDays: number;
  createdAtMs: number;
}

export interface ToastMessage {
  id: string;
  title: string;
  tone: 'success' | 'info' | 'warning' | 'error';
}
