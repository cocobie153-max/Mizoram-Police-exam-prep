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
    const mode = body.mode === 'formula' ? 'formula' : 'note';
    const topic = typeof body.topic === 'string' ? body.topic.trim().slice(0, 120) : '';
    const existingTitles = Array.isArray(body.existingTitles)
      ? body.existingTitles
          .filter((t): t is string => typeof t === 'string')
          .slice(0, 40)
          .map((t) => t.trim().slice(0, 100))
      : [];

    const subjectLabel = SUBJECT_LABELS[subjectId];
    if (!subjectLabel) {
      return sendJson(res, 400, { error: `Invalid subjectId: "${subjectId}".` });
    }
    if (!topic) {
      return sendJson(res, 400, { error: 'Please enter a topic to generate.' });
    }

    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    });

    if (mode === 'formula') {
      const interaction = await ai.interactions.create({
        model: GEMINI_MODEL,
        system_instruction:
          'You are a senior exam coach preparing candidates for the Mizoram Police Constable (UB) Written Exam (HSLC / Class 10 level). ' +
          'Return crisp, accurate, exam-ready mathematics formulas and shortcut tricks. Keep formulas concise and clean using standard symbols (×, ÷, √, ², π, =).',
        input:
          `Create a comprehensive HSLC-level Formula & Shortcut Sheet for the subject "${subjectLabel}" on the topic: "${topic}".\n` +
          `Existing sheets to avoid duplicating: ${existingTitles.length ? existingTitles.join('; ') : 'None'}.\n` +
          `Include 6 to 10 essential formulas formatted as "Name = Expression" or "Rule: Expression", plus 3 to 5 high-yield shortcut tricks/quick mental math tips useful in a timed 180-minute objective exam.`,
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              topic: { type: 'string' },
              formula_list: { type: 'array', items: { type: 'string' } },
              shortcuts: { type: 'array', items: { type: 'string' } },
            },
            required: ['topic', 'formula_list', 'shortcuts'],
          },
        },
      });

      const parsed = safeJsonParse<{
        topic: string;
        formula_list: string[];
        shortcuts?: string[];
      }>(interaction.output_text ?? '{}');

      const cleanFormulas = Array.isArray(parsed.formula_list)
        ? parsed.formula_list.map((s) => String(s).trim()).filter(Boolean)
        : [];
      const cleanShortcuts = Array.isArray(parsed.shortcuts)
        ? parsed.shortcuts.map((s) => String(s).trim()).filter(Boolean)
        : [];

      if (!parsed.topic || cleanFormulas.length === 0) {
        return sendJson(res, 502, { error: 'Gemini returned an incomplete formula sheet.' });
      }

      return sendJson(res, 200, {
        topic: String(parsed.topic).trim(),
        formula_list: cleanFormulas,
        shortcuts: cleanShortcuts,
      });
    }

    const interaction = await ai.interactions.create({
      model: GEMINI_MODEL,
      system_instruction:
        'You are a senior instructor preparing candidates for the Mizoram Police Constable (UB) Written Exam (HSLC / Class 10 level). ' +
        'Write deeply accurate, well-structured, high-yield study notes tailored for quick memorization and MCQ success. ' +
        'Format `content` strictly as clean lines starting with "• " (bullet + space), ideally using "• Key Term/Date: Concise crisp fact." for scannability. Do NOT use Markdown headers (#) or bold asterisks (**).',
      input:
        `Create a detailed, comprehensive HSLC-level study note chapter for the subject "${subjectLabel}" on the topic: "${topic}".\n` +
        `Existing chapters to avoid duplicating: ${existingTitles.length ? existingTitles.join('; ') : 'None'}.\n` +
        `Requirements:\n` +
        `- Provide 8 to 14 factual bullet lines starting with "• ".\n` +
        `- Highlight exact years, dates, articles, rules, sections, shortcuts, or key definitions where applicable.\n` +
        `- Keep every fact accurate and directly useful for the Mizoram Police Constable (UB) Written Exam.`,
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            chapter: { type: 'string' },
            content: { type: 'string' },
          },
          required: ['chapter', 'content'],
        },
      },
    });

    const parsed = safeJsonParse<{ chapter: string; content: string }>(
      interaction.output_text ?? '{}'
    );

    if (!parsed.chapter || !parsed.content) {
      return sendJson(res, 502, { error: 'Gemini returned an incomplete study note.' });
    }

    const normalizedContent = String(parsed.content)
      .replace(/\*\*/g, '')
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => (line.startsWith('•') ? line : `• ${line.replace(/^[-*]\s*/, '')}`))
      .join('\n');

    return sendJson(res, 200, {
      chapter: String(parsed.chapter).trim(),
      content: normalizedContent,
    });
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
