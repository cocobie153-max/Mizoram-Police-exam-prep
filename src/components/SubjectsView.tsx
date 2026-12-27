import React, { useState } from 'react';
import {
  BookOpen,
  Brain,
  Calculator,
  ChevronRight,
  Landmark,
  Monitor,
  Search,
} from 'lucide-react';
import {
  SUBJECT_SUMMARIES,
  getFormulaId,
  getNoteId,
  getQuestionId,
} from '../data/examData';
import { SubjectData, SubjectId } from '../types';
import { PracticedRecord } from '../hooks/useStudyStore';

interface SubjectsViewProps {
  subjects: SubjectData[];
  readNotes: string[];
  reviewedFormulas: string[];
  practicedQuestions: PracticedRecord;
  onOpenSubject: (id: SubjectId, initialTab?: 'study' | 'practice') => void;
}

const SUBJECT_ICONS: Record<SubjectId, React.ComponentType<{ className?: string }>> = {
  gk_history: Landmark,
  mathematics: Calculator,
  english: BookOpen,
  reasoning: Brain,
  computer: Monitor,
};

export const SubjectsView: React.FC<SubjectsViewProps> = ({
  subjects,
  readNotes,
  reviewedFormulas,
  practicedQuestions,
  onOpenSubject,
}) => {
  const [query, setQuery] = useState('');

  const trimmed = query.trim().toLowerCase();
  const filtered = subjects.filter((subject) => {
    if (!trimmed) return true;
    const matchName = subject.name.toLowerCase().includes(trimmed);
    const matchNote = subject.notes?.some(
      (n) => n.chapter.toLowerCase().includes(trimmed) || n.content.toLowerCase().includes(trimmed)
    );
    const matchFormula = subject.formulas?.some(
      (f) =>
        f.topic.toLowerCase().includes(trimmed) ||
        f.formula_list.some((line) => line.toLowerCase().includes(trimmed))
    );
    const matchQ = subject.questions.some((q) => q.q.toLowerCase().includes(trimmed));
    return matchName || matchNote || matchFormula || matchQ;
  });

  const totalQuestionsLoaded = subjects.reduce((acc, s) => acc + s.questions.length, 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
            Subjects & Syllabus
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 mt-1">
            All 5 official subjects with complete chapters, formula sheets, and {totalQuestionsLoaded} practice MCQs.
          </p>
        </div>

        <div className="relative w-full sm:w-72 shrink-0">
          <Search
            className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search chapters, formulas, topics"
            className="w-full min-h-[44px] pl-10 pr-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#131C31] text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-600/40 focus:border-blue-600"
          />
        </div>
      </div>

      {/* Weightage Visual Bar */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131C31] p-5 space-y-3">
        <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
          <span className="font-medium text-slate-700 dark:text-slate-200">
            Official 100-Question Blueprint
          </span>
          <span className="font-mono tabular-nums">300 Total Marks</span>
        </div>
        <div className="h-3 w-full rounded-full overflow-hidden flex gap-0.5 bg-slate-100 dark:bg-slate-800">
          <div className="h-full bg-blue-600 w-[25%]" title="GK & History: 25%" />
          <div className="h-full bg-indigo-500 w-[25%]" title="Mathematics: 25%" />
          <div className="h-full bg-sky-500 w-[25%]" title="General English: 25%" />
          <div className="h-full bg-teal-500 w-[15%]" title="Reasoning & IQ: 15%" />
          <div className="h-full bg-slate-500 dark:bg-slate-400 w-[10%]" title="Computer Knowledge: 10%" />
        </div>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-600 dark:text-slate-400">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-blue-600" aria-hidden="true" />
            GK & History 25%
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-indigo-500" aria-hidden="true" />
            Maths 25%
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-sky-500" aria-hidden="true" />
            English 25%
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-teal-500" aria-hidden="true" />
            Reasoning 15%
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-slate-500 dark:bg-slate-400" aria-hidden="true" />
            Computer 10%
          </span>
        </div>
      </div>

      {/* Subject List */}
      <div className="space-y-4">
        {filtered.map((subject, idx) => {
          const Icon = SUBJECT_ICONS[subject.id];
          const isMath = subject.id === 'mathematics';
          const studyItemsCount = isMath
            ? subject.formulas?.length ?? 0
            : subject.notes?.length ?? 0;
          const studyDone = isMath
            ? (subject.formulas ?? []).filter((f, i) =>
                reviewedFormulas.includes(getFormulaId(subject.id, f, i))
              ).length
            : (subject.notes ?? []).filter((n, i) =>
                readNotes.includes(getNoteId(subject.id, n, i))
              ).length;
          const qDone = subject.questions.filter((q, i) =>
            Boolean(practicedQuestions[getQuestionId(subject.id, q, i)])
          ).length;

          return (
            <div
              key={subject.id}
              className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131C31] p-5 sm:p-6 transition-colors"
            >
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
                <div className="flex items-start gap-4 min-w-0">
                  <div className="w-11 h-11 rounded-xl bg-blue-50 dark:bg-blue-500/15 text-blue-700 dark:text-blue-400 flex items-center justify-center shrink-0">
                    <Icon className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                      <span>0{idx + 1}.</span>
                      <span aria-hidden="true">·</span>
                      <span>{subject.weightage_qs} Qs in Exam</span>
                      <span aria-hidden="true">·</span>
                      <span>{subject.weightage_marks} Marks</span>
                    </div>
                    <h2 className="text-lg sm:text-xl font-semibold text-slate-900 dark:text-slate-50 mt-0.5">
                      {subject.name}
                    </h2>
                    <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                      {SUBJECT_SUMMARIES[subject.id].focus}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => onOpenSubject(subject.id, 'study')}
                    className="min-h-[42px] px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 hover:bg-slate-100 dark:hover:bg-slate-800 text-sm font-medium text-slate-800 dark:text-slate-100 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    {isMath ? 'Formula Sheet' : 'Study Notes'} ({studyDone}/{studyItemsCount})
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenSubject(subject.id, 'practice')}
                    className="min-h-[42px] px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-sm font-semibold text-white inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <span>Practice ({qDone}/{subject.questions.length})</span>
                    <ChevronRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>

              {/* Chapter previews */}
              <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800/80 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {isMath
                  ? subject.formulas?.map((f, fIdx) => (
                      <button
                        key={getFormulaId(subject.id, f, fIdx)}
                        type="button"
                        onClick={() => onOpenSubject(subject.id, 'study')}
                        className="text-left px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/45 hover:bg-blue-50/70 dark:hover:bg-blue-500/10 text-sm text-slate-700 dark:text-slate-200 transition-colors cursor-pointer flex items-center justify-between gap-2"
                      >
                        <span className="truncate font-medium">{f.topic}</span>
                        <span className="text-xs font-mono text-slate-400 shrink-0">
                          {f.formula_list.length}
                        </span>
                      </button>
                    ))
                  : subject.notes?.map((n, nIdx) => (
                      <button
                        key={getNoteId(subject.id, n, nIdx)}
                        type="button"
                        onClick={() => onOpenSubject(subject.id, 'study')}
                        className="text-left px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/45 hover:bg-blue-50/70 dark:hover:bg-blue-500/10 text-sm text-slate-700 dark:text-slate-200 transition-colors cursor-pointer flex items-center justify-between gap-2"
                      >
                        <span className="truncate font-medium">{n.chapter}</span>
                        <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
                      </button>
                    ))}
              </div>
            </div>
          );
        })}

        {filtered.length === 0 && (
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131C31] p-10 text-center">
            <p className="text-sm text-slate-600 dark:text-slate-400">
              No subjects or chapters matched "{query}".
            </p>
            <button
              type="button"
              onClick={() => setQuery('')}
              className="mt-3 text-sm font-semibold text-blue-700 dark:text-blue-400 hover:underline cursor-pointer"
            >
              Clear search
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
