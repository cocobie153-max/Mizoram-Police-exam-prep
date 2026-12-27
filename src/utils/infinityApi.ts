import { FormulaGroup, QuizQuestion, StudyNote, SubjectId } from '../types';

const PRIMARY_MODEL = 'gemini-2.5-flash';
const FALLBACK_MODEL = 'gemini-3.5-flash-lite';

const SUBJECT_LABELS: Record<SubjectId, string> = {
  gk_history:
    'General Knowledge & History (with focus on Mizoram History, Geography, Indian Polity & BNS/Laws)',
  mathematics:
    'Mathematics (HSLC level Arithmetic, Algebra, Geometry, Trigonometry & Mensuration)',
  english:
    'General English (Grammar, Prepositions, Active/Passive Voice, Narration, Vocabulary & Comprehension)',
  reasoning:
    'Reasoning & IQ (Series, Coding-Decoding, Blood Relations, Directions, Analogies & Logic)',
  computer:
    'Computer Knowledge (Fundamentals, Memory, OS, MS Office Shortcuts, Networking & Cyber Safety)',
};

function getClientApiKey(): string {
  const apiKey = import.meta.env.VITE_GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new Error(
      'Missing VITE_GEMINI_API_KEY. Set VITE_GEMINI_API_KEY in Vercel Project Settings > Environment Variables (or your local .env file) and redeploy.'
    );
  }
  return apiKey;
}

function safeJsonParse<T>(rawText: string, model: string): T {
  const trimmed = rawText.trim();
  try {
    return JSON.parse(trimmed) as T;
  } catch {
    const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
    if (fenced && fenced[1]) {
      return JSON.parse(fenced[1].trim()) as T;
    }
    throw new Error(`Invalid JSON from ${model}: ${trimmed.slice(0, 240)}`);
  }
}

interface GeminiGenerateResponse {
  candidates?: Array<{
    content?: {
      parts?: Array<{ text?: string }>;
    };
  }>;
  error?: {
    code?: number;
    message?: string;
    status?: string;
  };
}

async function callGeminiDirect<T>(params: {
  systemInstruction: string;
  prompt: string;
  responseSchema: Record<string, unknown>;
}): Promise<T> {
  const apiKey = getClientApiKey();
  const modelsToTry = [PRIMARY_MODEL, FALLBACK_MODEL];
  let lastError: Error | null = null;

  for (const model of modelsToTry) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(
      apiKey
    )}`;

    let response: Response;
    try {
      response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          system_instruction: {
            parts: [{ text: params.systemInstruction }],
          },
          contents: [
            {
              role: 'user',
              parts: [{ text: params.prompt }],
            },
          ],
          generationConfig: {
            responseMimeType: 'application/json',
            responseSchema: params.responseSchema,
          },
        }),
      });
    } catch (networkErr) {
      const msg = networkErr instanceof Error ? networkErr.message : String(networkErr);
      throw new Error(`Network error calling Gemini (${model}): ${msg}`);
    }

    const rawText = await response.text();
    let payload: GeminiGenerateResponse = {};
    try {
      payload = rawText ? (JSON.parse(rawText) as GeminiGenerateResponse) : {};
    } catch {
      throw new Error(
        `[${response.status} ${response.statusText}] Non-JSON response from ${model}: ${rawText.slice(0, 220)}`
      );
    }

    if (!response.ok) {
      const code = payload.error?.code ?? response.status;
      const statusText = payload.error?.status ? ` ${payload.error.status}` : '';
      const message = payload.error?.message || response.statusText || 'Gemini API request failed.';
      const err = new Error(`[${code}${statusText}] (${model}) ${message}`);

      // If gemini-2.5-flash is unavailable to new users (404), retry automatically with gemini-3.5-flash-lite
      if (
        response.status === 404 &&
        model === PRIMARY_MODEL &&
        message.toLowerCase().includes('no longer available')
      ) {
        lastError = err;
        continue;
      }

      throw err;
    }

    const outputText =
      payload.candidates?.[0]?.content?.parts
        ?.map((p) => p.text ?? '')
        .join('')
        .trim() ?? '';

    if (!outputText) {
      throw new Error(`Empty response received from Gemini model ${model}.`);
    }

    return safeJsonParse<T>(outputText, model);
  }

  throw lastError ?? new Error('Failed to generate content from Gemini API.');
}

export async function generateInfinityNote(params: {
  subjectId: SubjectId;
  mode: 'note' | 'formula';
  topic: string;
  existingTitles: string[];
}): Promise<{ note?: StudyNote; formula?: FormulaGroup }> {
  const subjectLabel = SUBJECT_LABELS[params.subjectId];
  const topic = params.topic.trim().slice(0, 120);
  if (!topic) {
    throw new Error('Please enter a topic to generate.');
  }

  const stamp = `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  const existingTitles = params.existingTitles.slice(0, 40).map((t) => t.trim().slice(0, 100));

  if (params.mode === 'formula') {
    const parsed = await callGeminiDirect<{
      topic: string;
      formula_list: string[];
      shortcuts?: string[];
    }>({
      systemInstruction:
        'You are a senior exam coach preparing candidates for the Mizoram Police Constable (UB) Written Exam (HSLC / Class 10 level). ' +
        'Return crisp, accurate, exam-ready mathematics formulas and shortcut tricks. Keep formulas concise and clean using standard symbols (×, ÷, √, ², π, =).',
      prompt:
        `Create a comprehensive HSLC-level Formula & Shortcut Sheet for the subject "${subjectLabel}" on the topic: "${topic}".\n` +
        `Existing sheets to avoid duplicating: ${existingTitles.length ? existingTitles.join('; ') : 'None'}.\n` +
        `Include 6 to 10 essential formulas formatted as "Name = Expression" or "Rule: Expression", plus 3 to 5 high-yield shortcut tricks/quick mental math tips useful in a timed 180-minute objective exam.`,
      responseSchema: {
        type: 'OBJECT',
        properties: {
          topic: { type: 'STRING' },
          formula_list: {
            type: 'ARRAY',
            items: { type: 'STRING' },
          },
          shortcuts: {
            type: 'ARRAY',
            items: { type: 'STRING' },
          },
        },
        required: ['topic', 'formula_list', 'shortcuts'],
      },
    });

    const cleanFormulas = Array.isArray(parsed.formula_list)
      ? parsed.formula_list.map((s) => String(s).trim()).filter(Boolean)
      : [];
    const cleanShortcuts = Array.isArray(parsed.shortcuts)
      ? parsed.shortcuts.map((s) => String(s).trim()).filter(Boolean)
      : [];

    if (!parsed.topic || cleanFormulas.length === 0) {
      throw new Error('Gemini returned an incomplete formula sheet. Please try again.');
    }

    return {
      formula: {
        topic: String(parsed.topic).trim(),
        formula_list: cleanFormulas,
        shortcuts: cleanShortcuts,
        customId: `cf_${stamp}`,
        isCustom: true,
      },
    };
  }

  const parsed = await callGeminiDirect<{
    chapter: string;
    content: string;
  }>({
    systemInstruction:
      'You are a senior instructor preparing candidates for the Mizoram Police Constable (UB) Written Exam (HSLC / Class 10 level). ' +
      'Write deeply accurate, well-structured, high-yield study notes tailored for quick memorization and MCQ success. ' +
      'Format `content` strictly as clean lines starting with "• " (bullet + space), ideally using "• Key Term/Date: Concise crisp fact." for scannability. Do NOT use Markdown headers (#) or bold asterisks (**).',
    prompt:
      `Create a detailed, comprehensive HSLC-level study note chapter for the subject "${subjectLabel}" on the topic: "${topic}".\n` +
      `Existing chapters to avoid duplicating: ${existingTitles.length ? existingTitles.join('; ') : 'None'}.\n` +
      `Requirements:\n` +
      `- Provide 8 to 14 factual bullet lines starting with "• ".\n` +
      `- Highlight exact years, dates, articles, rules, sections, shortcuts, or key definitions where applicable.\n` +
      `- Keep every fact accurate and directly useful for the Mizoram Police Constable (UB) Written Exam.`,
    responseSchema: {
      type: 'OBJECT',
      properties: {
        chapter: { type: 'STRING' },
        content: { type: 'STRING' },
      },
      required: ['chapter', 'content'],
    },
  });

  if (!parsed.chapter || !parsed.content) {
    throw new Error('Gemini returned an incomplete study note. Please try again.');
  }

  const normalizedContent = String(parsed.content)
    .replace(/\*\*/g, '')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => (line.startsWith('•') ? line : `• ${line.replace(/^[-*]\s*/, '')}`))
    .join('\n');

  return {
    note: {
      chapter: String(parsed.chapter).trim(),
      content: normalizedContent,
      customId: `cn_${stamp}`,
      isCustom: true,
    },
  };
}

export async function generateInfinityQuestions(params: {
  subjectId: SubjectId;
  existingQuestions: string[];
  focusTopic?: string;
}): Promise<QuizQuestion[]> {
  const subjectLabel = SUBJECT_LABELS[params.subjectId];
  const focusTopic = params.focusTopic?.trim().slice(0, 120) ?? '';
  const existingQuestions = params.existingQuestions
    .slice(-40)
    .map((q) => q.trim().slice(0, 140));

  const topicClause = focusTopic
    ? `Focus primarily on the topic: "${focusTopic}", while keeping questions varied and exam-realistic.`
    : 'Cover a balanced mix of high-yield syllabus sub-topics for this subject.';

  const parsed = await callGeminiDirect<{
    questions: Array<{
      q: string;
      options: string[];
      answer: string;
      explanation: string;
    }>;
  }>({
    systemInstruction:
      'You are an official exam paper setter for the Mizoram Police Constable (UB) Written Exam (HSLC / Class 10 standard). ' +
      'Every question must be factually accurate, unambiguous, non-repeating, and have exactly 4 distinct options with `answer` matching one option EXACTLY character-for-character. ' +
      'For explanations:\n' +
      '- On Mathematics and Reasoning questions, ALWAYS use numbered steps separated by newlines: "Step 1: ...\\nStep 2: ...\\nStep 3: ..."\n' +
      '- On GK, English, and Computer questions, explain why the correct option is right with concise background context (or grammar/shortcut rule), and you may include Step 1/Step 2 where helpful.',
    prompt:
      `Generate exactly 10 brand-new, non-repeating multiple-choice questions (MCQs) for "${subjectLabel}".\n` +
      `${topicClause}\n` +
      `Do NOT repeat or closely paraphrase any of these existing questions:\n` +
      (existingQuestions.length ? existingQuestions.map((q) => `- ${q}`).join('\n') : '- None') +
      `\nReturn a JSON object containing a "questions" array of exactly 10 items.`,
    responseSchema: {
      type: 'OBJECT',
      properties: {
        questions: {
          type: 'ARRAY',
          items: {
            type: 'OBJECT',
            properties: {
              q: { type: 'STRING' },
              options: {
                type: 'ARRAY',
                items: { type: 'STRING' },
              },
              answer: { type: 'STRING' },
              explanation: { type: 'STRING' },
            },
            required: ['q', 'options', 'answer', 'explanation'],
          },
        },
      },
      required: ['questions'],
    },
  });

  const seen = new Set(existingQuestions.map((q) => q.toLowerCase()));
  const validQuestions = (Array.isArray(parsed.questions) ? parsed.questions : [])
    .map((item) => {
      const q = String(item?.q ?? '').trim();
      const rawOptions = Array.isArray(item?.options)
        ? Array.from(new Set(item.options.map((o) => String(o).trim()).filter(Boolean)))
        : [];
      const answerRaw = String(item?.answer ?? '').trim();
      const explanation = String(item?.explanation ?? '').trim();

      if (!q || rawOptions.length !== 4 || !explanation) return null;
      const exactAnswer =
        rawOptions.find((o) => o === answerRaw) ??
        rawOptions.find((o) => o.toLowerCase() === answerRaw.toLowerCase());
      if (!exactAnswer) return null;

      const key = q.toLowerCase();
      if (seen.has(key)) return null;
      seen.add(key);

      return {
        q,
        options: rawOptions,
        answer: exactAnswer,
        explanation,
      };
    })
    .filter((item): item is NonNullable<typeof item> => item !== null);

  if (validQuestions.length === 0) {
    throw new Error(
      'Gemini returned questions that failed format validation (4 unique options + exact answer match).'
    );
  }

  const batchStamp = Date.now();
  return validQuestions.map((item, idx) => ({
    ...item,
    customId: `cq_${batchStamp}_${idx}_${Math.random().toString(36).slice(2, 6)}`,
    isCustom: true,
  }));
}
