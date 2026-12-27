import { useCallback, useEffect, useState } from 'react';
import {
  BookmarkItem,
  FormulaGroup,
  MockTestResult,
  QuizQuestion,
  StudyNote,
  SubjectId,
} from '../types';

const STORAGE_KEYS = {
  theme: 'mpub_theme_v1',
  bookmarks: 'mpub_bookmarks_v1',
  readNotes: 'mpub_read_notes_v1',
  reviewedFormulas: 'mpub_reviewed_formulas_v1',
  practicedQuestions: 'mpub_practiced_questions_v1',
  mockHistory: 'mpub_mock_history_v1',
  customNotes: 'mpub_custom_notes_v1',
  customFormulas: 'mpub_custom_formulas_v1',
  customQuestions: 'mpub_custom_questions_v1',
};

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or private browsing errors
  }
}

export type PracticedRecord = Record<
  string,
  {
    selected: string;
    isCorrect: boolean;
    subjectId: SubjectId;
    answeredAt: string;
  }
>;

export type CustomNotesMap = Partial<Record<SubjectId, StudyNote[]>>;
export type CustomFormulasMap = Partial<Record<SubjectId, FormulaGroup[]>>;
export type CustomQuestionsMap = Partial<Record<SubjectId, QuizQuestion[]>>;

export function useStudyStore() {
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEYS.theme);
      if (saved === 'dark') return true;
      if (saved === 'light') return false;
      return window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false;
    } catch {
      return false;
    }
  });

  const [bookmarks, setBookmarks] = useState<BookmarkItem[]>(() =>
    readJson<BookmarkItem[]>(STORAGE_KEYS.bookmarks, [])
  );

  const [readNotes, setReadNotes] = useState<string[]>(() =>
    readJson<string[]>(STORAGE_KEYS.readNotes, [])
  );

  const [reviewedFormulas, setReviewedFormulas] = useState<string[]>(() =>
    readJson<string[]>(STORAGE_KEYS.reviewedFormulas, [])
  );

  const [practicedQuestions, setPracticedQuestions] = useState<PracticedRecord>(() =>
    readJson<PracticedRecord>(STORAGE_KEYS.practicedQuestions, {})
  );

  const [mockHistory, setMockHistory] = useState<MockTestResult[]>(() =>
    readJson<MockTestResult[]>(STORAGE_KEYS.mockHistory, [])
  );

  const [customNotes, setCustomNotes] = useState<CustomNotesMap>(() =>
    readJson<CustomNotesMap>(STORAGE_KEYS.customNotes, {})
  );

  const [customFormulas, setCustomFormulas] = useState<CustomFormulasMap>(() =>
    readJson<CustomFormulasMap>(STORAGE_KEYS.customFormulas, {})
  );

  const [customQuestions, setCustomQuestions] = useState<CustomQuestionsMap>(() =>
    readJson<CustomQuestionsMap>(STORAGE_KEYS.customQuestions, {})
  );

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      window.localStorage.setItem(STORAGE_KEYS.theme, darkMode ? 'dark' : 'light');
    } catch {
      // Ignore storage errors
    }
  }, [darkMode]);

  useEffect(() => {
    writeJson(STORAGE_KEYS.bookmarks, bookmarks);
  }, [bookmarks]);

  useEffect(() => {
    writeJson(STORAGE_KEYS.readNotes, readNotes);
  }, [readNotes]);

  useEffect(() => {
    writeJson(STORAGE_KEYS.reviewedFormulas, reviewedFormulas);
  }, [reviewedFormulas]);

  useEffect(() => {
    writeJson(STORAGE_KEYS.practicedQuestions, practicedQuestions);
  }, [practicedQuestions]);

  useEffect(() => {
    writeJson(STORAGE_KEYS.mockHistory, mockHistory);
  }, [mockHistory]);

  useEffect(() => {
    writeJson(STORAGE_KEYS.customNotes, customNotes);
  }, [customNotes]);

  useEffect(() => {
    writeJson(STORAGE_KEYS.customFormulas, customFormulas);
  }, [customFormulas]);

  useEffect(() => {
    writeJson(STORAGE_KEYS.customQuestions, customQuestions);
  }, [customQuestions]);

  const toggleDarkMode = useCallback(() => {
    setDarkMode((prev) => !prev);
  }, []);

  const isBookmarked = useCallback(
    (id: string) => bookmarks.some((item) => item.id === id),
    [bookmarks]
  );

  const toggleBookmark = useCallback((item: Omit<BookmarkItem, 'savedAt'>) => {
    setBookmarks((prev) => {
      const exists = prev.some((b) => b.id === item.id);
      if (exists) {
        return prev.filter((b) => b.id !== item.id);
      }
      return [{ ...item, savedAt: new Date().toISOString() }, ...prev];
    });
  }, []);

  const removeBookmark = useCallback((id: string) => {
    setBookmarks((prev) => prev.filter((b) => b.id !== id));
  }, []);

  const toggleNoteRead = useCallback((noteId: string) => {
    setReadNotes((prev) =>
      prev.includes(noteId) ? prev.filter((id) => id !== noteId) : [...prev, noteId]
    );
  }, []);

  const toggleFormulaReviewed = useCallback((formulaId: string) => {
    setReviewedFormulas((prev) =>
      prev.includes(formulaId) ? prev.filter((id) => id !== formulaId) : [...prev, formulaId]
    );
  }, []);

  const recordPracticeAnswer = useCallback(
    (uid: string, selected: string, isCorrect: boolean, subjectId: SubjectId) => {
      setPracticedQuestions((prev) => ({
        ...prev,
        [uid]: {
          selected,
          isCorrect,
          subjectId,
          answeredAt: new Date().toISOString(),
        },
      }));
    },
    []
  );

  const resetSubjectPractice = useCallback((subjectId: SubjectId) => {
    setPracticedQuestions((prev) => {
      const next: PracticedRecord = {};
      for (const [key, val] of Object.entries(prev)) {
        if (val.subjectId !== subjectId) {
          next[key] = val;
        }
      }
      return next;
    });
  }, []);

  const addMockResult = useCallback((result: MockTestResult) => {
    setMockHistory((prev) => [result, ...prev].slice(0, 12));
  }, []);

  const addCustomNote = useCallback((subjectId: SubjectId, note: StudyNote) => {
    setCustomNotes((prev) => ({
      ...prev,
      [subjectId]: [...(prev[subjectId] ?? []), note],
    }));
  }, []);

  const deleteCustomNote = useCallback((subjectId: SubjectId, customId: string) => {
    setCustomNotes((prev) => ({
      ...prev,
      [subjectId]: (prev[subjectId] ?? []).filter((n) => n.customId !== customId),
    }));
    const fullId = `${subjectId}__${customId}`;
    setReadNotes((prev) => prev.filter((id) => id !== fullId));
    setBookmarks((prev) => prev.filter((b) => b.id !== fullId));
  }, []);

  const addCustomFormula = useCallback((subjectId: SubjectId, formula: FormulaGroup) => {
    setCustomFormulas((prev) => ({
      ...prev,
      [subjectId]: [...(prev[subjectId] ?? []), formula],
    }));
  }, []);

  const deleteCustomFormula = useCallback((subjectId: SubjectId, customId: string) => {
    setCustomFormulas((prev) => ({
      ...prev,
      [subjectId]: (prev[subjectId] ?? []).filter((f) => f.customId !== customId),
    }));
    const fullId = `${subjectId}__${customId}`;
    setReviewedFormulas((prev) => prev.filter((id) => id !== fullId));
    setBookmarks((prev) => prev.filter((b) => b.id !== fullId));
  }, []);

  const addCustomQuestions = useCallback((subjectId: SubjectId, newQuestions: QuizQuestion[]) => {
    setCustomQuestions((prev) => ({
      ...prev,
      [subjectId]: [...(prev[subjectId] ?? []), ...newQuestions],
    }));
  }, []);

  const deleteCustomQuestion = useCallback((subjectId: SubjectId, customId: string) => {
    setCustomQuestions((prev) => ({
      ...prev,
      [subjectId]: (prev[subjectId] ?? []).filter((q) => q.customId !== customId),
    }));
    const fullId = `${subjectId}__${customId}`;
    setPracticedQuestions((prev) => {
      const next = { ...prev };
      delete next[fullId];
      return next;
    });
    setBookmarks((prev) => prev.filter((b) => b.id !== fullId));
  }, []);

  return {
    darkMode,
    toggleDarkMode,
    bookmarks,
    isBookmarked,
    toggleBookmark,
    removeBookmark,
    readNotes,
    toggleNoteRead,
    reviewedFormulas,
    toggleFormulaReviewed,
    practicedQuestions,
    recordPracticeAnswer,
    resetSubjectPractice,
    mockHistory,
    addMockResult,
    customNotes,
    customFormulas,
    customQuestions,
    addCustomNote,
    deleteCustomNote,
    addCustomFormula,
    deleteCustomFormula,
    addCustomQuestions,
    deleteCustomQuestion,
  };
}
