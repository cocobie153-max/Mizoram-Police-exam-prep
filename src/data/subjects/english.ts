import { SubjectData } from '../../types';

export const ENGLISH_SUBJECT: SubjectData = {
  id: 'english',
  name: 'General English',
  weightage_qs: 25,
  weightage_marks: 75,
  notes: [
    {
      chapter: 'Chapter 1: Tenses & Sequence of Tenses',
      content:
        '• Simple Present (S + V1/s,es): Habits, universal truths (e.g., The sun rises in the east). Signals: always, daily, usually.\n• Present Continuous (S + is/am/are + V-ing): Ongoing action right now. Signals: now, at present.\n• Present Perfect (S + has/have + V3): Completed action with present link. Signals: just, already, yet, ever.\n• Present Perfect Continuous (S + has/have been + V-ing): Started in past, still continuing (use since/for).\n• Simple Past (S + V2): Finished past action with definite time. Signals: yesterday, ago, last year.\n• Past Continuous (S + was/were + V-ing): Ongoing action at a past moment (often with while/when).\n• Past Perfect (S + had + V3): Earlier of two past actions (e.g., The train had left before we reached).\n• Simple Future (S + will/shall + V1): Upcoming action or promise.\n• Sequence Rule: If the principal clause is in Past Tense, the subordinate clause usually takes a Past Tense (except universal truths).',
    },
    {
      chapter: 'Chapter 2: Prepositions & Phrasal Verbs',
      content:
        '• Since vs For: "Since" marks a point of time (since 2020, since Monday); "For" marks a duration (for 3 hours, for 5 years).\n• Between vs Among: "Between" is used for two; "Among" is used for more than two.\n• Beside vs Besides: "Beside" means next to; "Besides" means in addition to.\n• In / On / At (Time): "At" for exact time (at 6 AM), "On" for days/dates (on Monday, on 20th Feb), "In" for months/years (in 1987, in March).\n• Fixed Prepositions: Senior/Junior/Superior/Inferior/Prefer + to (never "than").\n• More Fixed Pairs: Afraid of, Fond of, Proud of, Good at, Interested in, Married to, Rely on, Comply with.\n• Key Phrasal Verbs: Look after (take care of), Give up (quit), Call off (cancel), Put off (postpone), Run out of (finish supply).',
    },
    {
      chapter: 'Chapter 3: Articles (A, An, The)',
      content:
        '• "A" (Indefinite): Used before singular countable nouns starting with a consonant SOUND (a book, a university, a one-rupee note).\n• "An" (Indefinite): Used before singular countable nouns starting with a vowel SOUND (an apple, an honest man, an FIR, an MP).\n• "The" (Definite): Used before unique objects (the sun, the earth), superlatives (the tallest), rivers/mountains/holy books (the Tlawng, the Bible), and previously mentioned nouns.\n• Zero Article (No Article): Generally omitted before proper nouns (Mizoram, Lala), languages (Mizo, English), meals (lunch, dinner), and uncountable nouns used generally (Honesty is the best policy).',
    },
    {
      chapter: 'Chapter 4: Active & Passive Voice',
      content:
        '• Core Formula: Object becomes Subject + helping verb (be form) + V3 (past participle) + by + original Subject.\n• Simple Present: writes → is/am/are written.\n• Present Continuous: is writing → is/am/are being written.\n• Present Perfect: has written → has/have been written.\n• Simple Past: wrote → was/were written.\n• Past Continuous: was writing → was/were being written.\n• Simple Future / Modals: will write / can solve → will be written / can be solved.\n• Imperative Sentences: "Close the door" → "Let the door be closed." | "Please help me" → "You are requested to help me."',
    },
    {
      chapter: 'Chapter 5: Direct & Indirect Speech (Narration)',
      content:
        '• Tense Backshift (when reporting verb is past, e.g. "said"): Simple Present → Simple Past; Present Continuous → Past Continuous; Present Perfect → Past Perfect; Simple Past → Past Perfect.\n• Modal Changes: will → would, can → could, may → might, shall → should.\n• Time/Place Word Changes: now → then, today → that day, yesterday → the previous day, tomorrow → the next day, here → there, this → that.\n• Universal Truth Exception: Do NOT change the tense if the reported statement is a universal truth or scientific fact.\n• Questions: Use "if/whether" for yes/no questions; keep the wh-word for wh-questions, and change order to Statement (Subject + Verb).',
    },
    {
      chapter: 'Chapter 6: Subject-Verb Agreement',
      content:
        '• Singular Subject = Singular Verb (is, was, has, goes); Plural Subject = Plural Verb (are, were, have, go).\n• "Each / Every / Everyone / Everybody / Nobody / Someone": Always take a SINGULAR verb (e.g., Each of the boys is present).\n• "Either...or / Neither...nor": Verb agrees with the NEARER subject (e.g., Neither the teacher nor the students are here).\n• "As well as / Along with / Together with": Verb agrees with the FIRST subject (e.g., The captain, along with the players, was rewarded).\n• Collective Nouns (committee, team, jury): Singular when acting as one unit; plural when divided.\n• Distance / Time / Money as a single unit: "Ten kilometers is a long walk."',
    },
    {
      chapter: 'Chapter 7: Synonyms, Antonyms, Idioms & One-Word Substitutions',
      content:
        '• High-Yield Synonyms: Abundant (Plentiful), Brave (Courageous), Candid (Frank/Honest), Diligent (Hardworking), Brief (Concise), Vacant (Empty), Assist (Help).\n• High-Yield Antonyms: Ancient × Modern, Generous × Stingy, Guilty × Innocent, Transparent × Opaque, Expand × Contract, Permanent × Temporary.\n• Common Idioms: "Once in a blue moon" (very rarely), "Break the ice" (start conversation), "A piece of cake" (very easy), "Call it a day" (stop working), "Bite the bullet" (face difficulty bravely).\n• One-Word Substitutions: Autobiography (life written by oneself), Biography (life written by another), Anonymous (without a name), Optician (specialist in spectacles), Omnipresent (present everywhere), Teetotaller (one who abstains from alcohol).',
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
    {
      q: 'Fill in the blank: She has been living in Aizawl ___ 2018.',
      options: ['for', 'from', 'since', 'by'],
      answer: 'since',
      explanation:
        "Rule: Use 'since' for a definite starting point in time (2018, Monday, morning) and 'for' for a duration/period of time (for 5 years).",
    },
    {
      q: 'Choose the correct article: He filed ___ FIR at the local police station.',
      options: ['a', 'an', 'the', 'no article'],
      answer: 'an',
      explanation:
        "Rule: Article selection depends on sound, not spelling. 'FIR' begins with the vowel sound 'ef', so 'an' is correct.",
    },
    {
      q: 'Fill in the blank: The prize was divided ___ the two winners.',
      options: ['among', 'between', 'with', 'in'],
      answer: 'between',
      explanation:
        "Rule: 'Between' is used for two persons or things; 'among' is used when referring to more than two.",
    },
    {
      q: 'Choose the correct article: He is ___ university student in Shillong.',
      options: ['a', 'an', 'the', 'no article'],
      answer: 'a',
      explanation:
        "Rule: 'University' begins with the consonant sound 'yu' (/j/), so the indefinite article 'a' is used.",
    },
    {
      q: 'Choose the correct tense: The train ___ before we reached the station.',
      options: ['leaves', 'has left', 'had left', 'will leave'],
      answer: 'had left',
      explanation:
        "Rule: When two past actions occur, the earlier action uses Past Perfect (had + V3) and the later action uses Simple Past (reached).",
    },
    {
      q: 'Fill in the blank: Neither the captain nor the players ___ ready for the march.',
      options: ['is', 'was', 'are', 'has'],
      answer: 'are',
      explanation:
        "Rule: With 'neither...nor', the verb agrees with the nearer subject. Since 'players' is plural, 'are' is correct.",
    },
    {
      q: 'Fill in the blank: Each of the candidates ___ submitted the form.',
      options: ['have', 'has', 'are', 'were'],
      answer: 'has',
      explanation:
        "Rule: 'Each', 'every', 'everyone', and 'someone' always take a singular verb. Therefore, 'has' is correct.",
    },
    {
      q: 'Change to Passive Voice: "The policeman caught the thief."',
      options: [
        'The thief is caught by the policeman.',
        'The thief was caught by the policeman.',
        'The thief has been caught by the policeman.',
        'The thief had caught by the policeman.',
      ],
      answer: 'The thief was caught by the policeman.',
      explanation:
        "Rule: Simple Past Active (S + V2 + O) becomes Passive (O + was/were + V3 + by + S).",
    },
    {
      q: 'Change to Passive Voice: "Open the gate."',
      options: [
        'The gate opened.',
        'Let the gate be opened.',
        'The gate is opened.',
        'Let the gate open.',
      ],
      answer: 'Let the gate be opened.',
      explanation:
        "Rule: Imperative commands follow the passive pattern 'Let + object + be + V3'.",
    },
    {
      q: 'Change to Indirect Speech: He said, "I am tired."',
      options: [
        'He said that I am tired.',
        'He said that he is tired.',
        'He said that he was tired.',
        'He said he has been tired.',
      ],
      answer: 'He said that he was tired.',
      explanation:
        "Rule: With a past reporting verb ('said'), 'am' shifts to 'was' and the pronoun 'I' changes to 'he'.",
    },
    {
      q: 'Change to Indirect Speech: The teacher said, "The sun rises in the east."',
      options: [
        'The teacher said that the sun rose in the east.',
        'The teacher said that the sun rises in the east.',
        'The teacher said that the sun had risen in the east.',
        'The teacher told the sun rises in the east.',
      ],
      answer: 'The teacher said that the sun rises in the east.',
      explanation:
        "Rule: Universal truths and scientific facts do NOT undergo tense backshifting in Indirect Speech.",
    },
    {
      q: 'Fill in the blank: The meeting was ___ due to heavy rain.',
      options: ['called off', 'put on', 'looked after', 'given in'],
      answer: 'called off',
      explanation:
        "Phrasal Verb: 'Call off' means to cancel. 'Look after' means to care for, and 'put on' means to wear.",
    },
    {
      q: "Choose the correct Antonym for the word 'ANCIENT':",
      options: ['Old', 'Modern', 'Historic', 'Past'],
      answer: 'Modern',
      explanation:
        "'Ancient' means belonging to the very distant past. Its exact opposite (antonym) is 'Modern'.",
    },
    {
      q: "Choose the correct Antonym for 'TRANSPARENT':",
      options: ['Clear', 'Glass', 'Opaque', 'Bright'],
      answer: 'Opaque',
      explanation:
        "'Transparent' means allowing light to pass through clearly; 'Opaque' means not transparent / blocking light.",
    },
    {
      q: "What does the idiom 'Once in a blue moon' mean?",
      options: ['Every night', 'Very rarely', 'In summer', 'Very easily'],
      answer: 'Very rarely',
      explanation:
        "The idiom 'Once in a blue moon' describes an event that happens very rarely or infrequently.",
    },
    {
      q: "What does the idiom 'A piece of cake' mean?",
      options: ['Something very tasty', 'Something very difficult', 'Something very easy', 'A small share'],
      answer: 'Something very easy',
      explanation:
        "'A piece of cake' is an idiom meaning a task that is effortless or very easy to complete.",
    },
    {
      q: 'One word for: "A life story written by oneself"',
      options: ['Biography', 'Autobiography', 'Manuscript', 'Editorial'],
      answer: 'Autobiography',
      explanation:
        "An 'Autobiography' is written by the person themselves; a 'Biography' is written by someone else.",
    },
    {
      q: 'One word for: "One who abstains completely from alcoholic drinks"',
      options: ['Optimist', 'Teetotaller', 'Veteran', 'Amateur'],
      answer: 'Teetotaller',
      explanation:
        "A 'Teetotaller' is someone who never drinks alcohol. An 'Optimist' always expects positive outcomes.",
    },
    {
      q: 'Fill in the blank: The officer, along with his constables, ___ patrolling the area.',
      options: ['are', 'were', 'was', 'have been'],
      answer: 'was',
      explanation:
        "Rule: With 'along with' or 'as well as', the verb agrees with the first subject ('The officer' — singular), so 'was' is correct.",
    },
    {
      q: 'Fill in the blank: She is fond ___ reading detective novels.',
      options: ['with', 'for', 'of', 'at'],
      answer: 'of',
      explanation:
        "Rule: The adjective 'fond' always takes the fixed preposition 'of'.",
    },
    {
      q: "Choose the correctly spelt word:",
      options: ['Recieve', 'Receive', 'Receeve', 'Recive'],
      answer: 'Receive',
      explanation:
        "Spelling Rule: 'I before E except after C' — therefore, 'Receive' (e-i after c) is correct.",
    },
    {
      q: 'Fill in the blank: ___ honesty is the best policy.',
      options: ['A', 'An', 'The', 'No article'],
      answer: 'No article',
      explanation:
        "Rule: Abstract uncountable nouns used in a general sense (like honesty, bravery, wisdom) do not take an article.",
    },
    {
      q: 'Choose the correct Synonym for the word "DILIGENT":',
      options: ['Lazy', 'Hardworking', 'Careless', 'Weak'],
      answer: 'Hardworking',
      explanation:
        "'Diligent' means showing careful, persistent effort in work. 'Hardworking' is the closest synonym.",
    },
  ],
};
