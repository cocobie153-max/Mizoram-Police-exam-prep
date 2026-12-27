import { FormulaGroup, QuizQuestion, StudyNote, SubjectId } from '../types';

export async function generateInfinityNote(params: {
  subjectId: SubjectId;
  mode: 'note' | 'formula';
  topic: string;
  existingTitles: string[];
}): Promise<{ note?: StudyNote; formula?: FormulaGroup }> {
  const response = await fetch('/api/infinity/note', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });

  const payload = (await response.json().catch(() => ({}))) as {
    error?: string;
    chapter?: string;
    content?: string;
    topic?: string;
    formula_list?: string[];
    shortcuts?: string[];
  };

  if (!response.ok) {
    throw new Error(payload.error || 'Could not generate study content. Please check your connection and try again.');
  }

  const stamp = `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;

  if (params.mode === 'formula') {
    if (!payload.topic || !Array.isArray(payload.formula_list) || payload.formula_list.length === 0) {
      throw new Error('Received an incomplete formula sheet. Please try again.');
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
    throw new Error('Received an incomplete study note. Please try again.');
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
  const response = await fetch('/api/infinity/questions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });

  const payload = (await response.json().catch(() => ({}))) as {
    error?: string;
    questions?: Array<{
      q: string;
      options: string[];
      answer: string;
      explanation: string;
    }>;
  };

  if (!response.ok) {
    throw new Error(payload.error || 'Could not generate practice questions. Please check your connection and try again.');
  }

  if (!Array.isArray(payload.questions) || payload.questions.length === 0) {
    throw new Error('No valid questions were returned. Please try again.');
  }

  const batchStamp = Date.now();
  return payload.questions.map((item, idx) => ({
    ...item,
    customId: `cq_${batchStamp}_${idx}_${Math.random().toString(36).slice(2, 6)}`,
    isCustom: true,
  }));
}
