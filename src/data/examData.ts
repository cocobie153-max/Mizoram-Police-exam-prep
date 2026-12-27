import { ExamDataset, FlattenedQuestion, SubjectId } from '../types';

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
    {
      id: 'gk_history',
      name: 'General Knowledge & History',
      weightage_qs: 25,
      weightage_marks: 75,
      notes: [
        {
          chapter: 'Modern Mizoram History (Key Dates)',
          content:
            '• 1891: Lushai Hills annexed by the British.\n• 1954: Lushai Hills District changed to Mizo District.\n• 21st Jan 1972: Mizoram became a Union Territory (UT).\n• 30th June 1986: Historic Mizoram Peace Accord signed between Govt. of India and MNF.\n• 20th Feb 1987: Mizoram became the 23rd State of India (53rd Amendment Act, 1986).',
        },
        {
          chapter: 'Indian Constitution & Polity Basics',
          content:
            '• Adopted on: 26th Nov 1949 | Came into force: 26th Jan 1950.\n• Father of Indian Constitution: Dr. B.R. Ambedkar.\n• Fundamental Rights: Part III (Articles 12 to 35).\n• Minimum age for President/Governor: 35 years | Lok Sabha MP: 25 years.',
        },
      ],
      questions: [
        {
          q: 'On which date did Mizoram become the 23rd State of India?',
          options: [
            '21st January 1972',
            '30th June 1986',
            '20th February 1987',
            '15th August 1987',
          ],
          answer: '20th February 1987',
          explanation:
            'Mizoram attained full statehood on 20th February 1987 following the 53rd Amendment of the Indian Constitution, after the signing of the Mizoram Peace Accord on 30th June 1986.',
        },
        {
          q: 'Who was the first Chief Minister of Mizoram when it became a Union Territory in 1972?',
          options: ['Laldenga', 'Ch. Chhunga', 'Brig. T. Sailo', 'Lal Thanhawla'],
          answer: 'Ch. Chhunga',
          explanation:
            'Ch. Chhunga (Mizo Union) became the first Chief Minister of Mizoram on 3rd May 1972 after Mizoram became a Union Territory.',
        },
        {
          q: 'Which river is the longest in Mizoram?',
          options: ['Tlawng', 'Tuirial', 'Chhimtuipui', 'Khawthlangtuipui'],
          answer: 'Tlawng',
          explanation:
            'Tlawng is the longest river in Mizoram (approx. 185.15 km), originating from Zopui Hill near Lunglei and flowing northwards into Assam.',
        },
      ],
    },
    {
      id: 'mathematics',
      name: 'Mathematics',
      weightage_qs: 25,
      weightage_marks: 75,
      formulas: [
        {
          topic: 'Profit & Loss',
          formula_list: [
            'Profit = Selling Price (SP) - Cost Price (CP)',
            'Profit % = (Profit / CP) × 100',
            'Loss % = (Loss / CP) × 100',
            'SP = CP × (100 + Profit%) / 100',
          ],
        },
        {
          topic: 'Simple & Compound Interest',
          formula_list: [
            'Simple Interest (SI) = (P × R × T) / 100',
            'Amount (A) = P + SI',
            'Compound Interest Amount (A) = P × (1 + R/100)^T',
          ],
        },
        {
          topic: 'Time, Speed & Distance',
          formula_list: [
            'Speed = Distance / Time',
            'Convert km/hr to m/s: Multiply by 5/18',
            'Convert m/s to km/hr: Multiply by 18/5',
          ],
        },
      ],
      questions: [
        {
          q: 'A shopkeeper buys a watch for ₹800 and sells it for ₹1,000. Find his profit percentage.',
          options: ['20%', '25%', '15%', '30%'],
          answer: '25%',
          explanation:
            'Step 1: Identify Cost Price (CP) = ₹800 and Selling Price (SP) = ₹1,000.\nStep 2: Calculate Profit = SP - CP = 1000 - 800 = ₹200.\nStep 3: Apply Formula: Profit % = (Profit / CP) × 100 = (200 / 800) × 100 = 25%.',
        },
        {
          q: 'A train 150 meters long is running at a speed of 54 km/hr. How much time will it take to cross an electric pole?',
          options: ['8 seconds', '10 seconds', '12 seconds', '15 seconds'],
          answer: '10 seconds',
          explanation:
            'Step 1: Convert speed from km/hr to m/s.\nSpeed = 54 × (5/18) = 15 m/s.\nStep 2: Distance covered to cross a pole = Length of the train = 150 m.\nStep 3: Time = Distance / Speed = 150 / 15 = 10 seconds.',
        },
      ],
    },
    {
      id: 'english',
      name: 'General English',
      weightage_qs: 25,
      weightage_marks: 75,
      notes: [
        {
          chapter: 'Important Preposition Rules',
          content:
            "• 'Since' is used for a point of time (e.g., since 2020, since Monday).\n• 'For' is used for a period of time (e.g., for 3 hours, for 5 years).\n• 'Between' is used for two persons/things; 'Among' is used for more than two.\n• 'Senior, Junior, Superior, Inferior, Prefer' are always followed by 'to' (not 'than').",
        },
      ],
      questions: [
        {
          q: 'Fill in the blank: He is senior ___ me by five years.',
          options: ['than', 'to', 'from', 'with'],
          answer: 'to',
          explanation:
            "Rule: Latin adjectives ending in '-ior' such as senior, junior, superior, inferior, and prior always take the preposition 'to' instead of 'than'.",
        },
        {
          q: "Choose the correct Synonym for the word 'ABUNDANT':",
          options: ['Scarce', 'Plentiful', 'Rare', 'Empty'],
          answer: 'Plentiful',
          explanation:
            "'Abundant' means existing or available in large quantities. Therefore, 'Plentiful' is the closest synonym, while 'Scarce' and 'Rare' are antonyms.",
        },
      ],
    },
    {
      id: 'reasoning',
      name: 'Reasoning & IQ',
      weightage_qs: 15,
      weightage_marks: 45,
      notes: [
        {
          chapter: 'Alphabet Position Trick (EJOTY)',
          content:
            '• Remember EJOTY for quick Coding-Decoding:\n  E = 5, J = 10, O = 15, T = 20, Y = 25.\n• Opposite Letters sum to 27 (e.g., A(1) + Z(26) = 27, B(2) + Y(25) = 27).',
        },
      ],
      questions: [
        {
          q: 'Find the next number in the series: 2, 6, 12, 20, 30, ?',
          options: ['40', '42', '44', '36'],
          answer: '42',
          explanation:
            'Step 1: Find the difference between consecutive terms:\n6 - 2 = 4\n12 - 6 = 6\n20 - 12 = 8\n30 - 20 = 10\nStep 2: The difference increases by +2 each time. So the next difference is 12.\nStep 3: 30 + 12 = 42.',
        },
      ],
    },
    {
      id: 'computer',
      name: 'Computer Knowledge',
      weightage_qs: 10,
      weightage_marks: 30,
      notes: [
        {
          chapter: 'Essential Keyboard Shortcuts & Memory',
          content:
            '• Ctrl + C: Copy | Ctrl + V: Paste | Ctrl + X: Cut | Ctrl + Z: Undo\n• Ctrl + A: Select All | Ctrl + S: Save | Ctrl + P: Print\n• RAM (Random Access Memory): Volatile (temporary) memory.\n• ROM (Read Only Memory): Non-volatile (permanent) memory.',
        },
      ],
      questions: [
        {
          q: 'Which of the following is a volatile memory?',
          options: ['ROM', 'Hard Disk', 'RAM', 'Pen Drive'],
          answer: 'RAM',
          explanation:
            'RAM (Random Access Memory) is volatile memory because it loses all stored data as soon as the power supply is turned off. ROM and Hard Disk are non-volatile.',
        },
        {
          q: "What is the shortcut key to 'Undo' the last action in MS Word?",
          options: ['Ctrl + Y', 'Ctrl + Z', 'Ctrl + U', 'Ctrl + X'],
          answer: 'Ctrl + Z',
          explanation:
            "'Ctrl + Z' is used to Undo the last action, while 'Ctrl + Y' is used to Redo.",
        },
      ],
    },
  ],
};

export const SUBJECT_SUMMARIES: Record<SubjectId, { shortName: string; focus: string }> = {
  gk_history: {
    shortName: 'GK & History',
    focus: 'Mizoram statehood, rivers, Indian Constitution, and polity basics',
  },
  mathematics: {
    shortName: 'Mathematics',
    focus: 'HSLC arithmetic formulas, profit & loss, interest, and speed-distance',
  },
  english: {
    shortName: 'General English',
    focus: 'Preposition rules, grammar accuracy, synonyms, and comprehension',
  },
  reasoning: {
    shortName: 'Reasoning & IQ',
    focus: 'Number series patterns, EJOTY coding-decoding, and opposite letters',
  },
  computer: {
    shortName: 'Computer',
    focus: 'MS Word shortcuts, volatile vs non-volatile memory fundamentals',
  },
};

export function getAllQuestions(): FlattenedQuestion[] {
  const result: FlattenedQuestion[] = [];
  for (const subject of EXAM_DATA.subjects) {
    subject.questions.forEach((question, idx) => {
      result.push({
        ...question,
        uid: `${subject.id}__q_${idx}`,
        subjectId: subject.id,
        subjectName: subject.name,
        indexInSubject: idx,
      });
    });
  }
  return result;
}

export function getTotalStudyItems(): {
  notesCount: number;
  formulasCount: number;
  questionsCount: number;
  total: number;
} {
  let notesCount = 0;
  let formulasCount = 0;
  let questionsCount = 0;
  for (const s of EXAM_DATA.subjects) {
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

export function formatTimeHMS(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(hrs)}:${pad(mins)}:${pad(secs)}`;
}
