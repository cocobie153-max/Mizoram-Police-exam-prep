import type { IncomingMessage, ServerResponse } from 'http';
import { GoogleGenAI } from '@google/genai';

const GEMINI_MODEL = 'gemini-3.5-flash-lite';

const SUBJECT_LABELS: Record<string, string> = {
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

type ApiRequest = IncomingMessage & { method?: string; body?: unknown };
type ApiResponse = ServerResponse & {
  status?: (code: number) => ApiResponse;
  json?: (data: unknown) => void;
};

function sendJson(res: ApiResponse, status: number, payload: unknown) {
  const statusFn = res.status;
  const jsonFn = res.json;
  if (typeof statusFn === 'function' && typeof jsonFn === 'function') {
    statusFn.call(res, status);
    jsonFn.call(res, payload);
    return;
  }
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(payload));
}

async function readBody(req: ApiRequest): Promise<Record<string, unknown>> {
  if (req.body && typeof req.body === 'object') {
    return req.body as Record<string, unknown>;
  }
  if (typeof req.body === 'string') {
    return JSON.parse(req.body) as Record<string, unknown>;
  }
  const chunks: Buffer[] = [];
  for await (const chunk of req) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }
  const text = Buffer.concat(chunks).toString('utf8').trim();
  return text ? (JSON.parse(text) as Record<string, unknown>) : {};
}

function safeJsonParse<T>(rawText: string): T {
  const trimmed = rawText.trim();
  try {
    return JSON.parse(trimmed) as T;
  } catch {
    const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
    if (fenced && fenced[1]) {
      return JSON.parse(fenced[1].trim()) as T;
    }
    throw new Error(`Invalid JSON from Gemini (${GEMINI_MODEL}): ${trimmed.slice(0, 240)}`);
  }
}

export default async function handler(req: ApiRequest, res: ApiResponse) {
  if (req.method !== 'POST') {
    return sendJson(res, 405, { error: `Method ${req.method ?? 'UNKNOWN'} not allowed. Use POST.` });
  }

  try {
    const apiKey = process.env.GEMINI_API_KEY || process.env.VITE_GEMINI_API_KEY;
    if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
      return sendJson(res, 500, {
        error:
          'Missing API key: set GEMINI_API_KEY (recommended) in Vercel Project Settings > Environment Variables and redeploy.',
      });
    }

    const body = await readBody(req);
    const subjectId = typeof body.subjectId === 'string' ? body.subjectId : '';
    const focusTopic =
      typeof body.focusTopic === 'string' ? body.focusTopic.trim().slice(0, 120) : '';
    const existingQuestions = Array.isArray(body.existingQuestions)
      ? body.existingQuestions
          .filter((q): q is string => typeof q === 'string')
          .slice(-40)
          .map((q) => q.trim().slice(0, 140))
      : [];

    const subjectLabel = SUBJECT_LABELS[subjectId];
    if (!subjectLabel) {
      return sendJson(res, 400, { error: `Invalid subjectId: "${subjectId}".` });
    }

    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    });

    const topicClause = focusTopic
      ? `Focus primarily on the topic: "${focusTopic}", while keeping questions varied and exam-realistic.`
      : 'Cover a balanced mix of high-yield syllabus sub-topics for this subject.';

    const interaction = await ai.interactions.create({
      model: GEMINI_MODEL,
      system_instruction:
        'You are an official exam paper setter for the Mizoram Police Constable (UB) Written Exam (HSLC / Class 10 standard). ' +
        'Every question must be factually accurate, unambiguous, non-repeating, and have exactly 4 distinct options with `answer` matching one option EXACTLY character-for-character. ' +
        'For explanations:\n' +
        '- On Mathematics and Reasoning questions, ALWAYS use numbered steps separated by newlines: "Step 1: ...\\nStep 2: ...\\nStep 3: ..."\n' +
        '- On GK, English, and Computer questions, explain why the correct option is right with concise background context (or grammar/shortcut rule), and you may include Step 1/Step 2 where helpful.',
      input:
        `Generate exactly 10 brand-new, non-repeating multiple-choice questions (MCQs) for "${subjectLabel}".\n` +
        `${topicClause}\n` +
        `Do NOT repeat or closely paraphrase any of these existing questions:\n` +
        (existingQuestions.length ? existingQuestions.map((q) => `- ${q}`).join('\n') : '- None') +
        `\nReturn a JSON object containing a "questions" array of exactly 10 items.`,
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            questions: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  q: { type: 'string' },
                  options: { type: 'array', items: { type: 'string' } },
                  answer: { type: 'string' },
                  explanation: { type: 'string' },
                },
                required: ['q', 'options', 'answer', 'explanation'],
              },
            },
          },
          required: ['questions'],
        },
      },
    });

    const parsed = safeJsonParse<{
      questions: Array<{
        q: string;
        options: string[];
        answer: string;
        explanation: string;
      }>;
    }>(interaction.output_text ?? '{}');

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
      return sendJson(res, 502, {
        error: 'Gemini returned questions that failed format validation (4 unique options + exact answer match).',
      });
    }

    return sendJson(res, 200, { questions: validQuestions });
  } catch (error) {
    const raw = error instanceof Error ? error.message : String(error);
    const statusProp =
      typeof error === 'object' && error !== null && 'status' in error
        ? Number((error as { status?: unknown }).status)
        : NaN;
    const status =
      Number.isFinite(statusProp) && statusProp >= 400 && statusProp < 600 ? statusProp : 500;
    return sendJson(res, status, { error: `[${status}] ${raw || 'Unknown Gemini API error'}` });
  }
}
