import { FormulaGroup, QuizQuestion, StudyNote, SubjectId } from '../types';

async function postJson<T>(url: string, body: unknown): Promise<T> {
  let response: Response;
  try {
    response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
  } catch (networkErr) {
    const msg = networkErr instanceof Error ? networkErr.message : String(networkErr);
    throw new Error(`Network error calling ${url}: ${msg}`);
  }

  const rawText = await response.text();
  let parsed: Record<string, unknown> = {};
  if (rawText) {
    try {
      parsed = JSON.parse(rawText) as Record<string, unknown>;
    } catch {
      if (!response.ok) {
        const snippet = rawText.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 220);
        throw new Error(`HTTP ${response.status} ${response.statusText} from ${url}: ${snippet || 'Non-JSON response'}`);
      }
      throw new Error(`Unexpected non-JSON response from ${url}: ${rawText.slice(0, 200)}`);
    }
  }

  if (!response.ok) {
    const serverMsg =
      typeof parsed.error === 'string' && parsed.error.trim()
        ? parsed.error.trim()
        : `HTTP ${response.status} ${response.statusText} from ${url}`;
    throw new Error(serverMsg);
  }

  return parsed as T;
}

export async function generateInfinityNote(params: {
  subjectId: SubjectId;
  mode: 'note' | 'formula';
  topic: string;
  existingTitles: string[];
}): Promise<{ note?: StudyNote; formula?: FormulaGroup }> {
  const payload = await postJson<{
    chapter?: string;
    content?: string;
    topic?: string;
    formula_list?: string[];
    shortcuts?: string[];
  }>('/api/infinity/note', params);

  const stamp = `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;

  if (params.mode === 'formula') {
    if (!payload.topic || !Array.isArray(payload.formula_list) || payload.formula_list.length === 0) {
      throw new Error('Incomplete formula sheet payload returned by /api/infinity/note.');
    }
    return {
      formula: {
        topic: payload.topic,
        formula_list: payload.formula_list,
        shortcuts: Array.isArray(payload.shortcuts) ? payload.shortcuts : [],
        customId: `cf_${stamp}`,
        isCustom: true,
      },
    };
  }

  if (!payload.chapter || !payload.content) {
    throw new Error('Incomplete study note payload returned by /api/infinity/note.');
  }

  return {
    note: {
      chapter: payload.chapter,
      content: payload.content,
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
  const payload = await postJson<{
    questions?: Array<{
      q: string;
      options: string[];
      answer: string;
      explanation: string;
    }>;
  }>('/api/infinity/questions', params);

  if (!Array.isArray(payload.questions) || payload.questions.length === 0) {
    throw new Error('No valid questions returned by /api/infinity/questions.');
  }

  const batchStamp = Date.now();
  return payload.questions.map((item, idx) => ({
    ...item,
    customId: `cq_${batchStamp}_${idx}_${Math.random().toString(36).slice(2, 6)}`,
    isCustom: true,
  }));
}
