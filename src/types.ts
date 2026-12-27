export type SubjectId =
  | 'gk_history'
  | 'mathematics'
  | 'english'
  | 'reasoning'
  | 'computer';

export interface StudyNote {
  chapter: string;
  content: string;
  customId?: string;
  isCustom?: boolean;
}

export interface FormulaGroup {
  topic: string;
  formula_list: string[];
  shortcuts?: string[];
  customId?: string;
  isCustom?: boolean;
}

export interface QuizQuestion {
  q: string;
  options: string[];
  answer: string;
  explanation: string;
  customId?: string;
  isCustom?: boolean;
}

export interface SubjectData {
  id: SubjectId;
  name: string;
  weightage_qs: number;
  weightage_marks: number;
  notes?: StudyNote[];
  formulas?: FormulaGroup[];
  questions: QuizQuestion[];
}

export interface ExamInfo {
  title: string;
  total_questions: number;
  total_marks: number;
  duration_minutes: number;
  qualifying_marks: number;
  negative_marking: string;
}

export interface ExamDataset {
  exam_info: ExamInfo;
  subjects: SubjectData[];
}

export type AppView = 'home' | 'subjects' | 'subject-detail' | 'mock' | 'bookmarks';

export type BookmarkKind = 'question' | 'note' | 'formula';

export interface BookmarkItem {
  id: string;
  kind: BookmarkKind;
  subjectId: SubjectId;
  subjectName: string;
  title: string;
  subtitle?: string;
  content: string;
  options?: string[];
  answer?: string;
  explanation?: string;
  formulas?: string[];
  savedAt: string;
}

export interface MockTestResult {
  id: string;
  completedAt: string;
  totalQuestions: number;
  attemptedCount: number;
  correctCount: number;
  incorrectCount: number;
  unansweredCount: number;
  rawMarks: number;
  maxRawMarks: number;
  scaledMarks: number;
  passed: boolean;
  timeUsedSeconds: number;
  autoSubmitted: boolean;
  subjectBreakdown: {
    subjectId: SubjectId;
    subjectName: string;
    correct: number;
    total: number;
  }[];
}

export interface FlattenedQuestion extends QuizQuestion {
  uid: string;
  subjectId: SubjectId;
  subjectName: string;
  indexInSubject: number;
}
