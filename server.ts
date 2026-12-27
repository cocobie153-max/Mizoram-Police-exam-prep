import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

const GEMINI_MODEL = 'gemini-3.5-flash-lite';

const SUBJECT_LABELS = {
  gk_history: 'General Knowledge & History (with focus on Mizoram History, Geography, Indian Polity & BNS/Laws)',
  mathematics: 'Mathematics (HSLC level Arithmetic, Algebra, Geometry, Trigonometry & Mensuration)',
  english: 'General English (Grammar, Prepositions, Active/Passive Voice, Narration, Vocabulary & Comprehension)',
  reasoning: 'Reasoning & IQ (Series, Coding-Decoding, Blood Relations, Directions, Analogies & Logic)',
  computer: 'Computer Knowledge (Fundamentals, Memory, OS, MS Office Shortcuts, Networking & Cyber Safety)',
};

const VALID_SUBJECT_IDS = new Set(Object.keys(SUBJECT_LABELS));

function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY || process.env.VITE_GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    const err = new Error(
      'Missing API key: neither process.env.GEMINI_API_KEY nor process.env.VITE_GEMINI_API_KEY is set on the server. Add GEMINI_API_KEY in Vercel Project Settings > Environment Variables (or Settings > Secrets in AI Studio).'
    );
    (err as Error & { status?: number }).status = 500;
    throw err;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

function formatApiError(error: unknown): { status: number; message: string; code?: string } {
  const raw = error instanceof Error ? error.message : String(error);
  const statusProp =
    typeof error === 'object' && error !== null && 'status' in error
      ? Number((error as { status?: unknown }).status)
      : NaN;
  const codeProp =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code?: unknown }).code)
      : undefined;

  const status =
    Number.isFinite(statusProp) && statusProp >= 400 && statusProp < 600
      ? statusProp
      : raw.includes('API_KEY_INVALID') || raw.includes('PERMISSION_DENIED')
      ? 403
      : raw.includes('RESOURCE_EXHAUSTED')
      ? 429
      : raw.includes('NOT_FOUND')
      ? 404
      : 500;

  const prefix = codeProp ? `[${status} ${codeProp}] ` : `[${status}] `;
  const detail = raw || 'Unknown error while calling Gemini API.';

  let hint = '';
  if (raw.includes('API_KEY_INVALID') || raw.includes('PERMISSION_DENIED')) {
    hint = ' (Check your API key in Settings > Secrets or Vercel Environment Variables.)';
  } else if (raw.includes('RESOURCE_EXHAUSTED')) {
    hint = ' (Rate limit or quota reached — wait a moment or check billing tier.)';
  }

  return {
    status,
    code: codeProp,
    message: `${prefix}${detail}${hint}`,
  };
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
    throw new Error('The AI response was not valid JSON. Please try generating again.');
  }
}

async function createApp() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.post('/api/infinity/note', async (req, res) => {
    try {
      const body = req.body ?? {};
      const subjectId = typeof body.subjectId === 'string' ? body.subjectId : '';
      const mode = body.mode === 'formula' ? 'formula' : 'note';
      const topic =
        typeof body.topic === 'string' ? body.topic.trim().slice(0, 120) : '';
      const existingTitles = Array.isArray(body.existingTitles)
        ? body.existingTitles
            .filter((t: unknown): t is string => typeof t === 'string')
            .slice(0, 40)
            .map((t: string) => t.trim().slice(0, 100))
        : [];

      if (!VALID_SUBJECT_IDS.has(subjectId)) {
        return res.status(400).json({ error: 'Invalid subject selected.' });
      }
      if (!topic) {
        return res.status(400).json({ error: 'Please enter a topic to generate.' });
      }

      const subjectLabel = SUBJECT_LABELS[subjectId as keyof typeof SUBJECT_LABELS];
      const ai = getGeminiClient();

      if (mode === 'formula') {
        const systemInstruction =
          'You are a senior exam coach preparing candidates for the Mizoram Police Constable (UB) Written Exam (HSLC / Class 10 level). ' +
          'Return crisp, accurate, exam-ready mathematics formulas and shortcut tricks. Keep formulas concise and clean using standard symbols (×, ÷, √, ², π, =).';

        const prompt =
          `Create a comprehensive HSLC-level Formula & Shortcut Sheet for the subject "${subjectLabel}" on the topic: "${topic}".\n` +
          `Existing sheets to avoid duplicating: ${existingTitles.length ? existingTitles.join('; ') : 'None'}.\n` +
          `Include 6 to 10 essential formulas formatted as "Name = Expression" or "Rule: Expression", plus 3 to 5 high-yield shortcut tricks/quick mental math tips useful in a timed 180-minute objective exam.`;

        const interaction = await ai.interactions.create({
          model: GEMINI_MODEL,
          system_instruction: systemInstruction,
          input: prompt,
          store: false,
          response_format: {
            type: 'text',
            mime_type: 'application/json',
            schema: {
              type: 'object',
              properties: {
                topic: {
                  type: 'string',
                  description: 'Concise chapter/topic title for the formula sheet.',
                },
                formula_list: {
                  type: 'array',
                  items: { type: 'string' },
                  description: '6 to 10 clean, exact mathematical formulas and definitions.',
                },
                shortcuts: {
                  type: 'array',
                  items: { type: 'string' },
                  description: '3 to 5 practical exam shortcut tricks or quick rules.',
                },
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
          throw new Error('Could not generate formulas for this topic. Please try again.');
        }

        return res.json({
          topic: String(parsed.topic).trim(),
          formula_list: cleanFormulas,
          shortcuts: cleanShortcuts,
        });
      }

      const systemInstruction =
        'You are a senior instructor preparing candidates for the Mizoram Police Constable (UB) Written Exam (HSLC / Class 10 level). ' +
        'Write deeply accurate, well-structured, high-yield study notes tailored for quick memorization and MCQ success. ' +
        'Format `content` strictly as clean lines starting with "• " (bullet + space), ideally using "• Key Term/Date: Concise crisp fact." for scannability. Do NOT use Markdown headers (#) or bold asterisks (**).';

      const prompt =
        `Create a detailed, comprehensive HSLC-level study note chapter for the subject "${subjectLabel}" on the topic: "${topic}".\n` +
        `Existing chapters to avoid duplicating: ${existingTitles.length ? existingTitles.join('; ') : 'None'}.\n` +
        `Requirements:\n` +
        `- Provide 8 to 14 factual bullet lines starting with "• ".\n` +
        `- Highlight exact years, dates, articles, rules, sections, shortcuts, or key definitions where applicable.\n` +
        `- Keep every fact accurate and directly useful for the Mizoram Police Constable (UB) Written Exam.`;

      const interaction = await ai.interactions.create({
        model: GEMINI_MODEL,
        system_instruction: systemInstruction,
        input: prompt,
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              chapter: {
                type: 'string',
                description: 'Clear chapter title.',
              },
              content: {
                type: 'string',
                description: '8 to 14 newline-separated bullet lines, each starting with "• ". No markdown asterisks.',
              },
            },
            required: ['chapter', 'content'],
          },
        },
      });

      const parsed = safeJsonParse<{ chapter: string; content: string }>(
        interaction.output_text ?? '{}'
      );

      if (!parsed.chapter || !parsed.content) {
        throw new Error('Could not generate a study note for this topic. Please try again.');
      }

      const normalizedContent = String(parsed.content)
        .replace(/\*\*/g, '')
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean)
        .map((line) => (line.startsWith('•') ? line : `• ${line.replace(/^[-*]\s*/, '')}`))
        .join('\n');

      return res.json({
        chapter: String(parsed.chapter).trim(),
        content: normalizedContent,
      });
    } catch (error) {
      const { status, message } = formatApiError(error);
      return res.status(status).json({ error: message });
    }
  });

  app.post('/api/infinity/questions', async (req, res) => {
    try {
      const body = req.body ?? {};
      const subjectId = typeof body.subjectId === 'string' ? body.subjectId : '';
      const focusTopic =
        typeof body.focusTopic === 'string' ? body.focusTopic.trim().slice(0, 120) : '';
      const existingQuestions = Array.isArray(body.existingQuestions)
        ? body.existingQuestions
            .filter((q: unknown): q is string => typeof q === 'string')
            .slice(-40)
            .map((q: string) => q.trim().slice(0, 140))
        : [];

      if (!VALID_SUBJECT_IDS.has(subjectId)) {
        return res.status(400).json({ error: 'Invalid subject selected.' });
      }

      const subjectLabel = SUBJECT_LABELS[subjectId as keyof typeof SUBJECT_LABELS];
      const ai = getGeminiClient();

      const systemInstruction =
        'You are an official exam paper setter for the Mizoram Police Constable (UB) Written Exam (HSLC / Class 10 standard). ' +
        'Every question must be factually accurate, unambiguous, non-repeating, and have exactly 4 distinct options with `answer` matching one option EXACTLY character-for-character. ' +
        'For explanations:\n' +
        '- On Mathematics and Reasoning questions, ALWAYS use numbered steps separated by newlines: "Step 1: ...\\nStep 2: ...\\nStep 3: ..."\n' +
        '- On GK, English, and Computer questions, explain why the correct option is right with concise background context (or grammar/shortcut rule), and you may include Step 1/Step 2 where helpful.';

      const topicClause = focusTopic
        ? `Focus primarily on the topic: "${focusTopic}", while keeping questions varied and exam-realistic.`
        : `Cover a balanced mix of high-yield syllabus sub-topics for this subject.`;

      const prompt =
        `Generate exactly 10 brand-new, non-repeating multiple-choice questions (MCQs) for "${subjectLabel}".\n` +
        `${topicClause}\n` +
        `Do NOT repeat or closely paraphrase any of these existing questions:\n` +
        (existingQuestions.length ? existingQuestions.map((q: string) => `- ${q}`).join('\n') : '- None') +
        `\nReturn a JSON object containing a "questions" array of exactly 10 items.`;

      const interaction = await ai.interactions.create({
        model: GEMINI_MODEL,
        system_instruction: systemInstruction,
        input: prompt,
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
                    q: { type: 'string', description: 'Clear exam-standard MCQ stem.' },
                    options: {
                      type: 'array',
                      items: { type: 'string' },
                      description: 'Exactly 4 distinct answer options.',
                    },
                    answer: {
                      type: 'string',
                      description: 'Exact text matching one of the 4 options.',
                    },
                    explanation: {
                      type: 'string',
                      description: 'Detailed explanation or Step 1 / Step 2 / Step 3 solution.',
                    },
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

      const seen = new Set(existingQuestions.map((q: string) => q.toLowerCase()));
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
        throw new Error('Could not generate valid MCQs. Please try again.');
      }

      return res.json({ questions: validQuestions });
    } catch (error) {
      const { status, message } = formatApiError(error);
      return res.status(status).json({ error: message });
    }
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

createApp().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
