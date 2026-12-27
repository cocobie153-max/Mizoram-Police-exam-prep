import { SubjectId } from '../types';

export const AUTO_TOPICS: Record<SubjectId, string[]> = {
  gk_history: [
    'Mizo Chiefs & Pre-Colonial Lushai Hills',
    'Bharatiya Nyaya Sanhita (BNS) Key Sections for Police',
    'Mizoram Geography: Districts, Rivers & Highest Peaks',
    'Mizoram Culture, Festivals & Chapchar Kut',
    'Indian Freedom Movement (1857 to 1947)',
    'Fundamental Duties & Directive Principles of State Policy',
    'Indian Police Ranks, Structure & CRPC to BNSS Basics',
    'Major National Parks & Wildlife Sanctuaries of Mizoram',
  ],
  mathematics: [
    'Trigonometry Basics, Ratios & Standard Angles',
    'Percentage & Discount Shortcut Formulas',
    'Time, Work & Pipes-Cisterns',
    'Ratio, Proportion & Ages Problems',
    'LCM, HCF & Divisibility Rules',
    'Mensuration: Area, Perimeter & Volume',
    'Average & Mixture Shortcut Tricks',
    'Boats, Streams & Relative Speed',
  ],
  english: [
    'Active & Passive Voice Conversion Rules',
    'Direct & Indirect Speech (Narration)',
    'Tenses & Subject-Verb Agreement',
    'Articles (A, An, The) & Determiners',
    'High-Yield Idioms, Phrases & One-Word Substitutions',
    'Common Spotting Error Rules for Exams',
    'Antonyms, Synonyms & Confusing Word Pairs',
  ],
  reasoning: [
    'Blood Relations & Family Tree Shortcuts',
    'Direction Sense & Shadow Angle Rules',
    'Syllogisms & Venn Diagram Logic',
    'Number & Letter Analogy Tricks',
    'Clock Angle & Calendar Odd-Days Formulas',
    'Seating Arrangement (Linear & Circular)',
    'Mirror Image & Water Image Rules',
  ],
  computer: [
    'MS Excel Formulas, Functions & Shortcuts',
    'Computer Networking: LAN, MAN, WAN & Protocols',
    'Cyber Security, Malware, Viruses & Phishing',
    'Operating Systems, Windows Shortcuts & File Extensions',
    'CPU Architecture, ALU, CU & Cache Memory',
    'Internet Basics, HTTP/HTTPS, DNS & IP Addresses',
    'Input, Output & Storage Devices Classification',
  ],
};

export const TOPIC_PLACEHOLDERS: Record<SubjectId, string> = {
  gk_history: "e.g., 'Mizo Chiefs', 'BNS Laws', 'Mizoram Rivers'",
  mathematics: "e.g., 'Trigonometry', 'Time & Work', 'Mensuration'",
  english: "e.g., 'Active Voice', 'Tenses', 'Idioms & Phrases'",
  reasoning: "e.g., 'Blood Relations', 'Clock Tricks', 'Syllogism'",
  computer: "e.g., 'MS Excel', 'Cyber Security', 'Networking'",
};

export function pickNextAutoTopic(subjectId: SubjectId, existingTitles: string[]): string {
  const pool = AUTO_TOPICS[subjectId];
  const lowerExisting = existingTitles.map((t) => t.toLowerCase());

  for (const candidate of pool) {
    const keyTokens = candidate
      .toLowerCase()
      .split(/[\s,&:/()]+/)
      .filter((w) => w.length >= 4);
    const alreadyCovered = lowerExisting.some((title) =>
      keyTokens.slice(0, 2).every((token) => title.includes(token))
    );
    if (!alreadyCovered) return candidate;
  }

  // All presets explored: cycle cleanly with an advanced revision tag
  const cycleIndex = existingTitles.length % pool.length;
  return `${pool[cycleIndex]} (Advanced Revision ${Math.floor(existingTitles.length / pool.length) + 1})`;
}
