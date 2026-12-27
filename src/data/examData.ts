import {
  ExamDataset,
  FlattenedQuestion,
  FormulaGroup,
  QuizQuestion,
  StudyNote,
  SubjectData,
  SubjectId,
} from '../types';
import { GK_HISTORY_SUBJECT } from './subjects/gkHistory';
import { MATHEMATICS_SUBJECT } from './subjects/mathematics';
import { ENGLISH_SUBJECT } from './subjects/english';
import { REASONING_SUBJECT } from './subjects/reasoning';
import { COMPUTER_SUBJECT } from './subjects/computer';
import { CustomFormulasMap, CustomNotesMap, CustomQuestionsMap } from '../hooks/useStudyStore';

export const HERO_IMAGE_PATH = '/src/assets/images/mizoram_hills_dawn_1798360432074.jpg';

export const EXAM_DATA: ExamDataset = {
  exam_info: {
    title: 'Mizoram Police Constable (UB) Written Exam',
    total_questions: 100,
    total_marks: 300,
    duration_minutes: 180,
    qualifying_marks: 120,
    negative_marking: 'None',
  },
  subjects: [
    GK_HISTORY_SUBJECT,
    MATHEMATICS_SUBJECT,
    ENGLISH_SUBJECT,
    REASONING_SUBJECT,
    COMPUTER_SUBJECT,
  ],
};

export const SUBJECT_SUMMARIES: Record<SubjectId, { shortName: string; focus: string }> = {
  gk_history: {
    shortName: 'GK & History',
    focus: 'Mizoram history, geography, culture, Indian polity, BNS/BNSS/BSA & general science',
  },
  mathematics: {
    shortName: 'Mathematics',
    focus: 'Number system, %, profit-loss, SI/CI, ratio, ages, time-work, trains & mensuration',
  },
  english: {
    shortName: 'General English',
    focus: 'Tenses, prepositions, articles, voice, narration, agreement & vocabulary',
  },
  reasoning: {
    shortName: 'Reasoning & IQ',
    focus: 'EJOTY coding, series, blood relations, direction sense, analogy, clocks & calendars',
  },
  computer: {
    shortName: 'Computer',
    focus: 'CPU & memory basics, MS Office shortcuts, Excel, OS, networking & cyber safety',
  },
};

export const OFFICIAL_SYLLABUS_BREAKDOWN: Array<{
  subjectId: SubjectId;
  name: string;
  questions: number;
  marks: number;
  topics: string[];
}> = [
  {
    subjectId: 'gk_history',
    name: 'General Knowledge & History',
    questions: 25,
    marks: 75,
    topics: [
      'Mizoram History (Lal Chiefs, 1891 Annexation, 1972 UT, 1986 Accord, 1987 Statehood)',
      'Mizoram Geography (11 Districts, Phawngpui, Tlawng, Palak Dil, Parks & Sanctuaries)',
      'First in Mizoram, Mizo Festivals (Chapchar Kut, Mim Kut, Pawl Kut) & Cheraw',
      'Indian History & Freedom Struggle (Indus Valley to 1947 Independence)',
      'Indian Constitution, Polity & New Criminal Laws (BNS, BNSS, BSA)',
      'Indian Geography, General Science, Vitamins, National Symbols & Sports Trophies',
    ],
  },
  {
    subjectId: 'mathematics',
    name: 'Mathematics (HSLC Level)',
    questions: 25,
    marks: 75,
    topics: [
      'Number System, Divisibility Rules, HCF & LCM',
      'Percentage & Successive Percentage Change',
      'Profit, Loss & Discount',
      'Simple Interest & Compound Interest',
      'Ratio, Proportion & Partnership',
      'Average & Age Problems',
      'Time & Work, Pipes & Cisterns',
      'Time, Speed & Distance, Trains & Boats',
      'Mensuration 2D & 3D (Area, Perimeter, Volume, Surface Area)',
    ],
  },
  {
    subjectId: 'english',
    name: 'General English',
    questions: 25,
    marks: 75,
    topics: [
      'Tenses & Sequence of Tenses (all 12 structures)',
      'Prepositions & Phrasal Verbs',
      'Articles (A, An, The & Zero Article)',
      'Active & Passive Voice',
      'Direct & Indirect Speech (Narration)',
      'Subject-Verb Agreement',
      'Synonyms, Antonyms, Idioms, One-Word Substitutions & Spelling',
    ],
  },
  {
    subjectId: 'reasoning',
    name: 'Reasoning & IQ',
    questions: 15,
    marks: 45,
    topics: [
      'Number Series, Alphabet Position (EJOTY) & Coding-Decoding',
      'Blood Relations & Direction Sense (including Shadow Rules)',
      'Analogy, Odd One Out, Syllogisms & Ranking',
      'Clocks, Calendars, Leap Year & Mirror/Water Images',
    ],
  },
  {
    subjectId: 'computer',
    name: 'Computer Knowledge',
    questions: 10,
    marks: 30,
    topics: [
      'CPU, ALU, CU, RAM/ROM, Cache, Input/Output & Storage Units',
      'MS Word, Excel Formulas, PowerPoint & Keyboard Shortcuts',
      'Operating Systems, LAN/MAN/WAN, HTTP/HTTPS, Email & Cyber Safety',
    ],
  },
];

export const SELECTION_STAGES = [
  {
    stage: 'Physical Efficiency Test (PET)',
    marks: 'Qualifying',
    details:
      'Mandatory endurance & agility events (e.g., 1000m / 1500m run, High Jump, Long Jump — refer to your official Mizoram Police recruitment notice for exact category timings and distances).',
  },
  {
    stage: 'Written Examination (HSLC Level)',
    marks: '300 Marks',
    details:
      '100 Objective MCQs · 3 Marks each · 180 Minutes (3 Hours) · No Negative Marking · Qualifying threshold: 40% (120 / 300 Marks).',
  },
  {
    stage: 'Personal Interview / Viva Voce',
    marks: '50 Marks',
    details:
      'Tests general awareness, communication, Mizoram local knowledge, discipline, personality, and suitability for Unarmed Branch (UB) police service.',
  },
];

export function getNoteId(subjectId: SubjectId, note: StudyNote, index: number): string {
  return note.customId ? `${subjectId}__${note.customId}` : `${subjectId}__note_${index}`;
}

export function getFormulaId(subjectId: SubjectId, formula: FormulaGroup, index: number): string {
  return formula.customId ? `${subjectId}__${formula.customId}` : `${subjectId}__formula_${index}`;
}

export function getQuestionId(subjectId: SubjectId, q: QuizQuestion, index: number): string {
  return q.customId ? `${subjectId}__${q.customId}` : `${subjectId}__q_${index}`;
}

export function getMergedSubjects(
  customNotes: CustomNotesMap,
  customFormulas: CustomFormulasMap,
  customQuestions: CustomQuestionsMap
): SubjectData[] {
  return EXAM_DATA.subjects.map((base) => {
    const extraNotes = customNotes[base.id] ?? [];
    const extraFormulas = customFormulas[base.id] ?? [];
    const extraQuestions = customQuestions[base.id] ?? [];
    return {
      ...base,
      notes: base.notes ? [...base.notes, ...extraNotes] : extraNotes.length ? extraNotes : undefined,
      formulas: base.formulas
        ? [...base.formulas, ...extraFormulas]
        : extraFormulas.length
        ? extraFormulas
        : undefined,
      questions: [...base.questions, ...extraQuestions],
    };
  });
}

export function getAllMergedQuestions(subjects: SubjectData[]): FlattenedQuestion[] {
  const result: FlattenedQuestion[] = [];
  for (const subject of subjects) {
    subject.questions.forEach((question, idx) => {
      result.push({
        ...question,
        uid: getQuestionId(subject.id, question, idx),
        subjectId: subject.id,
        subjectName: subject.name,
        indexInSubject: idx,
      });
    });
  }
  return result;
}

export function getMergedTotalStudyItems(subjects: SubjectData[]): {
  notesCount: number;
  formulasCount: number;
  questionsCount: number;
  total: number;
} {
  let notesCount = 0;
  let formulasCount = 0;
  let questionsCount = 0;
  for (const s of subjects) {
    notesCount += s.notes?.length ?? 0;
    formulasCount += s.formulas?.length ?? 0;
    questionsCount += s.questions.length;
  }
  return {
    notesCount,
    formulasCount,
    questionsCount,
    total: notesCount + formulasCount + questionsCount,
  };
}

export function getSubjectCompletedCount(
  subject: SubjectData,
  readNotes: string[],
  reviewedFormulas: string[],
  practicedQuestions: Record<string, unknown>
): { done: number; total: number } {
  const notes = subject.notes ?? [];
  const formulas = subject.formulas ?? [];
  const noteDone = notes.filter((n, i) => readNotes.includes(getNoteId(subject.id, n, i))).length;
  const formulaDone = formulas.filter((f, i) =>
    reviewedFormulas.includes(getFormulaId(subject.id, f, i))
  ).length;
  const qDone = subject.questions.filter((q, i) =>
    Boolean(practicedQuestions[getQuestionId(subject.id, q, i)])
  ).length;

  return {
    done: noteDone + formulaDone + qDone,
    total: notes.length + formulas.length + subject.questions.length,
  };
}

export function formatTimeHMS(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(hrs)}:${pad(mins)}:${pad(secs)}`;
}
