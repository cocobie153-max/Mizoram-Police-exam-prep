import { SubjectData } from '../../types';

export const REASONING_SUBJECT: SubjectData = {
  id: 'reasoning',
  name: 'Reasoning & IQ',
  weightage_qs: 15,
  weightage_marks: 45,
  notes: [
    {
      chapter: 'Chapter 1: Alphabet Position (EJOTY) & Coding-Decoding',
      content:
        '• EJOTY Anchor Rule: E = 5, J = 10, O = 15, T = 20, Y = 25 — use these 5 positions to find any letter’s index instantly.\n• Opposite Letter Pairs: Sum of positions is always 27 (e.g., A(1)+Z(26)=27, B(2)+Y(25)=27, C(3)+X(24)=27, M(13)+N(14)=27).\n• Number Series Patterns: Check constant difference, increasing difference (+2, +4, +6…), squares (1, 4, 9, 16…), cubes (1, 8, 27, 64…), or alternating terms.\n• Common Coding Tricks: Forward shift (+1/+2/+3), reverse spelling, opposite letters, or vowel/consonant digit substitution.',
    },
    {
      chapter: 'Chapter 2: Blood Relations & Direction Sense',
      content:
        '• Blood Relation Strategy: Break phrases backwards from "my" (e.g., "my father’s only son" = myself or my brother).\n• Key Terms: Paternal = father’s side | Maternal = mother’s side | Sibling = brother/sister | Spouse = husband/wife.\n• Cardinal Directions: North (top), South (bottom), East (right), West (left).\n• Right/Left Turns: Facing North → Right is East, Left is West; Facing South → Right is West, Left is East.\n• Shortest Distance: Use Pythagoras Theorem — Distance = √(Horizontal² + Vertical²).\n• Shadow Rule: Morning sun is in the East (shadows fall West); Evening sun is in the West (shadows fall East).',
    },
    {
      chapter: 'Chapter 3: Analogy, Odd One Out & Syllogisms',
      content:
        '• Analogy Relationship Types: Country–Capital, State–Capital, Worker–Tool, Cause–Effect, Synonym–Antonym, and n : n² or n³.\n• Odd One Out: Group 3 options sharing a common trait (prime numbers, capitals, mammals, rivers) and eliminate the mismatch.\n• Syllogism Basics: Use quick Venn diagrams — "All A are B" means circle A sits inside circle B; "No A is B" means separate circles; "Some A are B" means overlapping circles.\n• Order & Ranking: Total people in a row = (Rank from Left + Rank from Right) − 1.',
    },
    {
      chapter: 'Chapter 4: Clocks, Calendars & Mirror Images',
      content:
        '• Clock Angle Formula: Angle θ = |30H − 5.5M| (where H = hour, M = minutes). Always choose the smaller angle if > 180°.\n• Mirror Image of Time: Subtract the given time from 11:60 (or 23:60 for 12 o’clock hours).\n• Leap Year Rule: Ordinary year divisible by 4; century year must be divisible by 400 (2000 is leap, 1900 is not).\n• Odd Days: Ordinary year (365 days) = 1 odd day | Leap year (366 days) = 2 odd days.\n• Mirror vs Water Image: Mirror flips Left ↔ Right; Water image flips Top ↕ Bottom.',
    },
  ],
  questions: [
    {
      q: 'Find the next number in the series: 2, 6, 12, 20, 30, ?',
      options: ['40', '42', '44', '36'],
      answer: '42',
      explanation:
        'Step 1: Find the difference between consecutive terms:\n6 − 2 = 4, 12 − 6 = 6, 20 − 12 = 8, 30 − 20 = 10.\nStep 2: The difference increases by +2 each time. So the next difference is 12.\nStep 3: 30 + 12 = 42.',
    },
    {
      q: 'Find the next number in the series: 1, 4, 9, 16, 25, ?',
      options: ['30', '32', '36', '49'],
      answer: '36',
      explanation:
        'Step 1: Identify the pattern: 1² = 1, 2² = 4, 3² = 9, 4² = 16, 5² = 25.\nStep 2: Next term is 6².\nStep 3: 6 × 6 = 36.',
    },
    {
      q: 'If in a code language, "POLICE" is written as "QPMJDF", how is "MIZO" written?',
      options: ['NJAP', 'MJAP', 'NKAP', 'NIZP'],
      answer: 'NJAP',
      explanation:
        'Step 1: Notice each letter shifts forward by +1 (P→Q, O→P, L→M, I→J, C→D, E→F).\nStep 2: Apply +1 to MIZO: M→N, I→J, Z→A, O→P.\nStep 3: The coded word is NJAP.',
    },
    {
      q: 'Using EJOTY positions, what is the sum of the letter positions of "CAT"?',
      options: ['22', '24', '26', '28'],
      answer: '24',
      explanation:
        'Step 1: Find letter positions: C = 3, A = 1, T = 20.\nStep 2: Add the positions: 3 + 1 + 20 = 24.\nStep 3: Final sum is 24.',
    },
    {
      q: 'Which letter is directly opposite to "D" in the English alphabet (pair sum = 27)?',
      options: ['U', 'V', 'W', 'X'],
      answer: 'W',
      explanation:
        'Step 1: Position of D = 4.\nStep 2: Opposite letter position = 27 − 4 = 23.\nStep 3: The 23rd letter (2 before Y=25) is W.',
    },
    {
      q: 'Pointing to a photograph, Ravi said, "He is the only son of my father’s father." How is the man related to Ravi?',
      options: ['Uncle', 'Brother', 'Father', 'Grandfather'],
      answer: 'Father',
      explanation:
        'Step 1: "My father’s father" = Ravi’s grandfather.\nStep 2: "Only son" of Ravi’s grandfather = Ravi’s father.\nStep 3: Therefore, the man is Ravi’s Father.',
    },
    {
      q: 'A man walks 3 km North, then turns right and walks 4 km East. How far is he from the starting point?',
      options: ['5 km', '6 km', '7 km', '8 km'],
      answer: '5 km',
      explanation:
        'Step 1: Draw a right triangle with sides 3 km (North) and 4 km (East).\nStep 2: Use Pythagoras: Distance = √(3² + 4²) = √(9 + 16) = √25.\nStep 3: Shortest distance = 5 km.',
    },
    {
      q: 'Facing South, if you turn 90 degrees to your LEFT, which direction are you facing?',
      options: ['North', 'East', 'West', 'South-West'],
      answer: 'East',
      explanation:
        'Step 1: When facing South, your right hand points West and your left hand points East.\nStep 2: Turning 90° left rotates you to face East.\nStep 3: Answer is East.',
    },
    {
      q: 'Find the odd one out: Aizawl, Shillong, Imphal, Tlawng',
      options: ['Aizawl', 'Shillong', 'Imphal', 'Tlawng'],
      answer: 'Tlawng',
      explanation:
        'Step 1: Aizawl (Mizoram), Shillong (Meghalaya), and Imphal (Manipur) are state capitals.\nStep 2: Tlawng is a river in Mizoram, not a capital.\nStep 3: Tlawng is the odd one out.',
    },
    {
      q: 'Complete the analogy: Doctor : Hospital :: Teacher : ?',
      options: ['Office', 'Court', 'School', 'Factory'],
      answer: 'School',
      explanation:
        'Step 1: Relationship is Professional : Workplace.\nStep 2: A Doctor works in a Hospital.\nStep 3: A Teacher works in a School.',
    },
    {
      q: 'Complete the number analogy: 5 : 25 :: 7 : ?',
      options: ['35', '42', '49', '56'],
      answer: '49',
      explanation:
        'Step 1: Pattern is n : n² (5² = 25).\nStep 2: Apply to 7: 7² = 7 × 7 = 49.\nStep 3: Missing number is 49.',
    },
    {
      q: 'In a line of students, Lalmuana is 8th from the left and 12th from the right. How many total students are in the line?',
      options: ['18', '19', '20', '21'],
      answer: '19',
      explanation:
        'Step 1: Formula: Total = (Left + Right) − 1.\nStep 2: Substitute values: (8 + 12) − 1 = 20 − 1.\nStep 3: Total students = 19.',
    },
    {
      q: 'What is the angle between the hour and minute hands of a clock at 3:00?',
      options: ['60°', '75°', '90°', '120°'],
      answer: '90°',
      explanation:
        'Step 1: Formula: Angle = |30H − 5.5M|.\nStep 2: Substitute H = 3, M = 0: |30 × 3 − 0| = 90°.\nStep 3: The angle is 90°.',
    },
    {
      q: 'If a clock shows 4:20 in reality, what time will it appear in a plane mirror?',
      options: ['7:40', '8:40', '7:20', '8:20'],
      answer: '7:40',
      explanation:
        'Step 1: Mirror image formula: Subtract given time from 11:60.\nStep 2: 11:60 − 4:20 = 7:40.\nStep 3: The mirror time is 7:40.',
    },
    {
      q: 'Which of the following years is a Leap Year?',
      options: ['1900', '2022', '2024', '2026'],
      answer: '2024',
      explanation:
        'Step 1: Check non-century years for divisibility by 4: 2024 ÷ 4 = 506 (exact).\nStep 2: Century year 1900 is NOT a leap year because it is not divisible by 400.\nStep 3: 2024 is a Leap Year.',
    },
  ],
};
