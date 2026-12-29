import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import type {
  MistakeEntry,
  MockAttempt,
  PersonalNote,
  SavedPaper,
  StudentProfile,
  StudyTarget,
  SubjectId,
} from '../types/boardmate';

function toMillis(val: unknown): number {
  if (val instanceof Timestamp) return val.toMillis();
  if (typeof val === 'number') return val;
  return Date.now();
}

export async function ensureStudentProfile(
  uid: string,
  displayName: string,
  defaults: Omit<StudentProfile, 'uid' | 'displayName'>
): Promise<StudentProfile> {
  const path = `users/${uid}`;
  try {
    const ref = doc(db, 'users', uid);
    const snap = await getDoc(ref);
    if (snap.exists()) {
      const data = snap.data();
      return {
        uid,
        displayName: String(data.displayName || displayName).slice(0, 80),
        mathTrack: data.mathTrack === 'basic' ? 'basic' : 'standard',
        selectedSubjects: Array.isArray(data.selectedSubjects)
          ? data.selectedSubjects.slice(0, 10)
          : defaults.selectedSubjects,
        completedChapters: Array.isArray(data.completedChapters)
          ? data.completedChapters.slice(0, 150)
          : [],
        targetPercentage: Number(data.targetPercentage ?? defaults.targetPercentage),
        dailyStudyHours: Number(data.dailyStudyHours ?? defaults.dailyStudyHours),
        sprintDays: Number(data.sprintDays ?? defaults.sprintDays),
        selectedExamId: String(data.selectedExamId || defaults.selectedExamId) as SubjectId,
        questionsAttempted: Number(data.questionsAttempted ?? 0),
        questionsCorrect: Number(data.questionsCorrect ?? 0),
        studyMinutesTotal: Number(data.studyMinutesTotal ?? 0),
      };
    }

    const cleanProfile = {
      uid,
      displayName: (displayName || 'CBSE Student').slice(0, 80),
      mathTrack: defaults.mathTrack,
      selectedSubjects: defaults.selectedSubjects.slice(0, 10),
      completedChapters: defaults.completedChapters.slice(0, 150),
      targetPercentage: defaults.targetPercentage,
      dailyStudyHours: defaults.dailyStudyHours,
      sprintDays: defaults.sprintDays,
      selectedExamId: defaults.selectedExamId,
      questionsAttempted: defaults.questionsAttempted,
      questionsCorrect: defaults.questionsCorrect,
      studyMinutesTotal: defaults.studyMinutesTotal,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    await setDoc(ref, cleanProfile);
    return {
      uid,
      displayName: cleanProfile.displayName,
      ...defaults,
    };
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function updateProfilePreferences(
  uid: string,
  patch: Pick<
    StudentProfile,
    'displayName' | 'mathTrack' | 'selectedSubjects' | 'targetPercentage' | 'dailyStudyHours' | 'sprintDays' | 'selectedExamId'
  >
) {
  const path = `users/${uid}`;
  try {
    await updateDoc(doc(db, 'users', uid), {
      displayName: patch.displayName.slice(0, 80),
      mathTrack: patch.mathTrack,
      selectedSubjects: patch.selectedSubjects.slice(0, 10),
      targetPercentage: Math.min(100, Math.max(33, patch.targetPercentage)),
      dailyStudyHours: Math.min(16, Math.max(1, patch.dailyStudyHours)),
      sprintDays: Math.min(180, Math.max(1, patch.sprintDays)),
      selectedExamId: patch.selectedExamId.slice(0, 64),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function updateCompletedChapters(uid: string, completedChapters: string[]) {
  const path = `users/${uid}`;
  try {
    await updateDoc(doc(db, 'users', uid), {
      completedChapters: completedChapters.slice(0, 150),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function updateStudyStats(
  uid: string,
  stats: Pick<StudentProfile, 'questionsAttempted' | 'questionsCorrect' | 'studyMinutesTotal'>
) {
  const path = `users/${uid}`;
  try {
    await updateDoc(doc(db, 'users', uid), {
      questionsAttempted: Math.min(100000, Math.max(0, stats.questionsAttempted)),
      questionsCorrect: Math.min(100000, Math.max(0, stats.questionsCorrect)),
      studyMinutesTotal: Math.min(1000000, Math.max(0, stats.studyMinutesTotal)),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function fetchTargets(uid: string): Promise<StudyTarget[]> {
  const path = `users/${uid}/targets`;
  try {
    const q = query(
      collection(db, 'users', uid, 'targets'),
      where('uid', '==', uid),
      orderBy('createdAt', 'desc'),
      limit(60)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        uid: String(data.uid),
        text: String(data.text),
        subject: String(data.subject),
        phase: data.phase,
        completed: Boolean(data.completed),
        createdAtMs: toMillis(data.createdAt),
      };
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function createTarget(uid: string, target: Omit<StudyTarget, 'createdAtMs'>) {
  const path = `users/${uid}/targets/${target.id}`;
  try {
    await setDoc(doc(db, 'users', uid, 'targets', target.id), {
      uid,
      text: target.text.slice(0, 240),
      subject: target.subject.slice(0, 64),
      phase: target.phase,
      completed: target.completed,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function toggleTargetDoc(uid: string, targetId: string, completed: boolean) {
  const path = `users/${uid}/targets/${targetId}`;
  try {
    await updateDoc(doc(db, 'users', uid, 'targets', targetId), {
      completed,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function deleteTargetDoc(uid: string, targetId: string) {
  const path = `users/${uid}/targets/${targetId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'targets', targetId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export async function fetchSavedPapers(uid: string): Promise<SavedPaper[]> {
  const path = `users/${uid}/savedPapers`;
  try {
    const q = query(
      collection(db, 'users', uid, 'savedPapers'),
      where('uid', '==', uid),
      orderBy('createdAt', 'desc'),
      limit(30)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        uid: String(data.uid),
        title: String(data.title),
        subject: String(data.subject),
        mode: data.mode,
        setLabel: data.setLabel,
        scope: String(data.scope),
        difficulty: String(data.difficulty),
        totalMarks: Number(data.totalMarks),
        durationMinutes: Number(data.durationMinutes),
        paperContent: String(data.paperContent),
        markingSchemeContent: String(data.markingSchemeContent || ''),
        createdAtMs: toMillis(data.createdAt),
      };
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function saveGeneratedPaper(uid: string, paper: Omit<SavedPaper, 'createdAtMs'>) {
  const path = `users/${uid}/savedPapers/${paper.id}`;
  try {
    await setDoc(doc(db, 'users', uid, 'savedPapers', paper.id), {
      uid,
      title: paper.title.slice(0, 180),
      subject: paper.subject.slice(0, 64),
      mode: paper.mode,
      setLabel: paper.setLabel,
      scope: paper.scope.slice(0, 80),
      difficulty: paper.difficulty.slice(0, 64),
      totalMarks: paper.totalMarks,
      durationMinutes: paper.durationMinutes,
      paperContent: paper.paperContent.slice(0, 180000),
      markingSchemeContent: paper.markingSchemeContent.slice(0, 120000),
      createdAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function deleteSavedPaperDoc(uid: string, paperId: string) {
  const path = `users/${uid}/savedPapers/${paperId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'savedPapers', paperId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export async function fetchMockAttempts(uid: string): Promise<MockAttempt[]> {
  const path = `users/${uid}/mockAttempts`;
  try {
    const q = query(
      collection(db, 'users', uid, 'mockAttempts'),
      where('uid', '==', uid),
      orderBy('createdAt', 'desc'),
      limit(40)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        uid: String(data.uid),
        title: String(data.title),
        subject: String(data.subject),
        score: Number(data.score),
        maxScore: Number(data.maxScore),
        accuracy: Number(data.accuracy),
        timeSpentSeconds: Number(data.timeSpentSeconds),
        correctCount: Number(data.correctCount),
        incorrectCount: Number(data.incorrectCount),
        unattemptedCount: Number(data.unattemptedCount),
        weakChapters: Array.isArray(data.weakChapters) ? data.weakChapters : [],
        createdAtMs: toMillis(data.createdAt),
      };
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function saveMockAttemptDoc(uid: string, attempt: Omit<MockAttempt, 'createdAtMs'>) {
  const path = `users/${uid}/mockAttempts/${attempt.id}`;
  try {
    await setDoc(doc(db, 'users', uid, 'mockAttempts', attempt.id), {
      uid,
      title: attempt.title.slice(0, 160),
      subject: attempt.subject.slice(0, 64),
      score: attempt.score,
      maxScore: attempt.maxScore,
      accuracy: attempt.accuracy,
      timeSpentSeconds: attempt.timeSpentSeconds,
      correctCount: attempt.correctCount,
      incorrectCount: attempt.incorrectCount,
      unattemptedCount: attempt.unattemptedCount,
      weakChapters: attempt.weakChapters.slice(0, 25),
      createdAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function fetchMistakes(uid: string): Promise<MistakeEntry[]> {
  const path = `users/${uid}/mistakes`;
  try {
    const q = query(
      collection(db, 'users', uid, 'mistakes'),
      where('uid', '==', uid),
      orderBy('createdAt', 'desc'),
      limit(80)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        uid: String(data.uid),
        subject: String(data.subject),
        chapter: String(data.chapter),
        question: String(data.question),
        attemptedAnswer: String(data.attemptedAnswer || ''),
        correctAnswer: String(data.correctAnswer),
        category: data.category,
        explanation: String(data.explanation || ''),
        mastered: Boolean(data.mastered),
        createdAtMs: toMillis(data.createdAt),
      };
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function createMistakeDoc(uid: string, entry: Omit<MistakeEntry, 'createdAtMs'>) {
  const path = `users/${uid}/mistakes/${entry.id}`;
  try {
    await setDoc(doc(db, 'users', uid, 'mistakes', entry.id), {
      uid,
      subject: entry.subject.slice(0, 64),
      chapter: entry.chapter.slice(0, 140),
      question: entry.question.slice(0, 2000),
      attemptedAnswer: entry.attemptedAnswer.slice(0, 1000),
      correctAnswer: entry.correctAnswer.slice(0, 2000),
      category: entry.category,
      explanation: entry.explanation.slice(0, 2500),
      mastered: entry.mastered,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function toggleMistakeMasteredDoc(uid: string, mistakeId: string, mastered: boolean) {
  const path = `users/${uid}/mistakes/${mistakeId}`;
  try {
    await updateDoc(doc(db, 'users', uid, 'mistakes', mistakeId), {
      mastered,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function deleteMistakeDoc(uid: string, mistakeId: string) {
  const path = `users/${uid}/mistakes/${mistakeId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'mistakes', mistakeId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export async function fetchPersonalNotes(uid: string): Promise<PersonalNote[]> {
  const path = `users/${uid}/notes`;
  try {
    const q = query(
      collection(db, 'users', uid, 'notes'),
      where('uid', '==', uid),
      orderBy('createdAt', 'desc'),
      limit(60)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        uid: String(data.uid),
        subject: String(data.subject),
        chapter: String(data.chapter),
        title: String(data.title),
        content: String(data.content),
        intervalDays: Number(data.intervalDays || 1),
        createdAtMs: toMillis(data.createdAt),
      };
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function createPersonalNoteDoc(uid: string, note: Omit<PersonalNote, 'createdAtMs'>) {
  const path = `users/${uid}/notes/${note.id}`;
  try {
    await setDoc(doc(db, 'users', uid, 'notes', note.id), {
      uid,
      subject: note.subject.slice(0, 64),
      chapter: note.chapter.slice(0, 140),
      title: note.title.slice(0, 160),
      content: note.content.slice(0, 15000),
      intervalDays: Math.min(180, Math.max(1, note.intervalDays)),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function updateNoteIntervalDoc(uid: string, noteId: string, intervalDays: number) {
  const path = `users/${uid}/notes/${noteId}`;
  try {
    await updateDoc(doc(db, 'users', uid, 'notes', noteId), {
      intervalDays: Math.min(180, Math.max(1, intervalDays)),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function deletePersonalNoteDoc(uid: string, noteId: string) {
  const path = `users/${uid}/notes/${noteId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'notes', noteId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}
