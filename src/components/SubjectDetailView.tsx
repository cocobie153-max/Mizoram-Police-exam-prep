import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  Check,
  CheckCircle2,
  RotateCcw,
  XCircle,
  BookOpen,
  Calculator,
  HelpCircle,
} from 'lucide-react';
import { BookmarkItem, SubjectData } from '../types';
import { PracticedRecord } from '../hooks/useStudyStore';
import { StructuredNote } from './StructuredNote';
import { ExplanationBox } from './ExplanationBox';

interface SubjectDetailViewProps {
  subject: SubjectData;
  initialTab?: 'study' | 'practice';
  readNotes: string[];
  reviewedFormulas: string[];
  practicedQuestions: PracticedRecord;
  isBookmarked: (id: string) => boolean;
  onToggleBookmark: (item: Omit<BookmarkItem, 'savedAt'>) => void;
  onToggleNoteRead: (noteId: string) => void;
  onToggleFormulaReviewed: (formulaId: string) => void;
  onRecordAnswer: (uid: string, selected: string, isCorrect: boolean, subjectId: SubjectData['id']) => void;
  onResetPractice: (subjectId: SubjectData['id']) => void;
  onBack: () => void;
  onStartMock: () => void;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'];

export const SubjectDetailView: React.FC<SubjectDetailViewProps> = ({
  subject,
  initialTab = 'study',
  readNotes,
  reviewedFormulas,
  practicedQuestions,
  isBookmarked,
  onToggleBookmark,
  onToggleNoteRead,
  onToggleFormulaReviewed,
  onRecordAnswer,
  onResetPractice,
  onBack,
  onStartMock,
}) => {
  const isMath = subject.id === 'mathematics';
  const [activeTab, setActiveTab] = useState<'study' | 'practice'>(initialTab);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [subject.id, initialTab]);

  const answeredCount = subject.questions.filter((_, i) =>
    Boolean(practicedQuestions[`${subject.id}__q_${i}`])
  ).length;
  const correctCount = subject.questions.filter(
    (_, i) => practicedQuestions[`${subject.id}__q_${i}`]?.isCorrect
  ).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="space-y-4">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 transition-colors cursor-pointer min-h-[36px]"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Back to Subjects</span>
        </button>

        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400 mb-1">
              Exam Weightage · {subject.weightage_qs} Questions · {subject.weightage_marks} Marks
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
              {subject.name}
            </h1>
          </div>

          {/* Interactive Segmented Tab Control */}
          <div
            role="tablist"
            aria-label="Study mode"
            className="inline-flex p-1 rounded-xl bg-slate-200/70 dark:bg-slate-800/80 self-start sm:self-auto"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'study'}
              onClick={() => setActiveTab('study')}
              className={`min-h-[40px] px-4 py-2 rounded-lg text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                activeTab === 'study'
                  ? 'bg-white dark:bg-[#131C31] text-slate-900 dark:text-slate-50 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              {isMath ? (
                <Calculator className="w-4 h-4" aria-hidden="true" />
              ) : (
                <BookOpen className="w-4 h-4" aria-hidden="true" />
              )}
              <span>{isMath ? 'Formula & Shortcut Sheet' : 'Study Notes'}</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'practice'}
              onClick={() => setActiveTab('practice')}
              className={`min-h-[40px] px-4 py-2 rounded-lg text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                activeTab === 'practice'
                  ? 'bg-white dark:bg-[#131C31] text-slate-900 dark:text-slate-50 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              <HelpCircle className="w-4 h-4" aria-hidden="true" />
              <span>Practice ({subject.questions.length})</span>
            </button>
          </div>
        </div>
      </div>

      {/* Tab 1: Formula Sheet (Math) or Structured Notes (Other subjects) */}
      {activeTab === 'study' && (
        <div className="space-y-5">
          {isMath && subject.formulas ? (
            <>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-5">
                {subject.formulas.map((group, idx) => {
                  const formulaId = `${subject.id}__formula_${idx}`;
                  const reviewed = reviewedFormulas.includes(formulaId);
                  const saved = isBookmarked(formulaId);

                  return (
                    <article
                      key={group.topic}
                      className={`rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131C31] overflow-hidden flex flex-col justify-between ${
                        idx === subject.formulas!.length - 1 && subject.formulas!.length % 2 === 1
                          ? 'lg:col-span-2'
                          : ''
                      }`}
                    >
                      <div className="p-5 sm:p-6">
                        <div className="flex items-start justify-between gap-3 mb-4">
                          <div>
                            <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mb-1">
                              <span className="font-mono tabular-nums">Sheet 0{idx + 1}</span>
                              {reviewed && (
                                <>
                                  <span aria-hidden="true">·</span>
                                  <span className="text-emerald-700 dark:text-emerald-400 font-medium inline-flex items-center gap-1">
                                    <Check className="w-3 h-3" aria-hidden="true" />
                                    Reviewed
                                  </span>
                                </>
                              )}
                            </div>
                            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-50">
                              {group.topic}
                            </h2>
                          </div>

                          <button
                            type="button"
                            onClick={() =>
                              onToggleBookmark({
                                id: formulaId,
                                kind: 'formula',
                                subjectId: subject.id,
                                subjectName: subject.name,
                                title: group.topic,
                                subtitle: 'Formula & Shortcut Sheet',
                                content: group.formula_list.join('\n'),
                                formulas: group.formula_list,
                              })
                            }
                            aria-label={saved ? 'Remove bookmark' : 'Bookmark formula sheet'}
                            className={`min-h-[44px] min-w-[44px] rounded-xl border flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
                              saved
                                ? 'border-amber-300 dark:border-amber-500/40 bg-amber-50 dark:bg-amber-500/15 text-amber-700 dark:text-amber-300'
                                : 'border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-100'
                            }`}
                          >
                            <Bookmark className="w-4 h-4" fill={saved ? 'currentColor' : 'none'} />
                          </button>
                        </div>

                        <ul className="space-y-2.5">
                          {group.formula_list.map((formula, fIdx) => {
                            const hasEquals = formula.includes('=');
                            const hasColon = formula.includes(':');
                            let lhs = '';
                            let rhs = formula;
                            if (hasEquals) {
                              const pos = formula.indexOf('=');
                              lhs = formula.slice(0, pos).trim();
                              rhs = formula.slice(pos + 1).trim();
                            } else if (hasColon) {
                              const pos = formula.indexOf(':');
                              lhs = formula.slice(0, pos).trim();
                              rhs = formula.slice(pos + 1).trim();
                            }

                            return (
                              <li
                                key={fIdx}
                                className="rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200/70 dark:border-slate-800 px-4 py-3"
                              >
                                {lhs ? (
                                  <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1">
                                    <span className="text-xs sm:text-sm font-medium text-slate-600 dark:text-slate-400">
                                      {lhs}
                                    </span>
                                    <code className="font-mono text-sm sm:text-[15px] font-semibold text-blue-800 dark:text-blue-300 tabular-nums">
                                      {hasEquals ? `= ${rhs}` : rhs}
                                    </code>
                                  </div>
                                ) : (
                                  <code className="font-mono text-sm font-semibold text-blue-800 dark:text-blue-300">
                                    {formula}
                                  </code>
                                )}
                              </li>
                            );
                          })}
                        </ul>
                      </div>

                      <div className="px-5 sm:px-6 py-3 border-t border-slate-100 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/40 flex items-center justify-between gap-3">
                        <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                          {group.formula_list.length} formulas
                        </span>
                        <button
                          type="button"
                          onClick={() => onToggleFormulaReviewed(formulaId)}
                          className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                            reviewed
                              ? 'bg-emerald-600/10 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300 hover:bg-emerald-600/20'
                              : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700'
                          }`}
                        >
                          <Check className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>{reviewed ? 'Reviewed' : 'Mark Reviewed'}</span>
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>

              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131C31] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h3 className="text-base font-semibold text-slate-900 dark:text-slate-50">
                    Ready to apply these formulas?
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400 mt-0.5">
                    Solve {subject.questions.length} exam-level problems with full Step 1, Step 2, and Final Answer breakdowns.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('practice')}
                  className="min-h-[44px] px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap shrink-0"
                >
                  <span>Start Practice Questions</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </>
          ) : (
            <>
              <div className="space-y-4">
                {(subject.notes ?? []).map((note, idx) => {
                  const noteId = `${subject.id}__note_${idx}`;
                  return (
                    <StructuredNote
                      key={note.chapter}
                      note={note}
                      noteId={noteId}
                      subjectId={subject.id}
                      subjectName={subject.name}
                      isRead={readNotes.includes(noteId)}
                      isBookmarked={isBookmarked(noteId)}
                      onToggleRead={() => onToggleNoteRead(noteId)}
                      onToggleBookmark={() =>
                        onToggleBookmark({
                          id: noteId,
                          kind: 'note',
                          subjectId: subject.id,
                          subjectName: subject.name,
                          title: note.chapter,
                          subtitle: 'Study Note',
                          content: note.content,
                        })
                      }
                    />
                  );
                })}
              </div>

              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131C31] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h3 className="text-base font-semibold text-slate-900 dark:text-slate-50">
                    Test your understanding
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400 mt-0.5">
                    Attempt {subject.questions.length} chapter-wise MCQ{subject.questions.length > 1 ? 's' : ''} with instant feedback and detailed explanations.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('practice')}
                  className="min-h-[44px] px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap shrink-0"
                >
                  <span>Practice Questions</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </>
          )}
        </div>
      )}

      {/* Tab 2: Chapter-wise Practice Questions */}
      {activeTab === 'practice' && (
        <div className="space-y-5">
          {/* Practice Summary Strip */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131C31] px-5 py-4 flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
              <span className="text-slate-600 dark:text-slate-400">
                Attempted:{' '}
                <strong className="font-mono tabular-nums text-slate-900 dark:text-slate-100">
                  {answeredCount}/{subject.questions.length}
                </strong>
              </span>
              <span className="text-slate-600 dark:text-slate-400">
                Correct:{' '}
                <strong className="font-mono tabular-nums text-emerald-700 dark:text-emerald-400">
                  {correctCount}
                </strong>
              </span>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                Tap an option for instant feedback & explanation
              </span>
            </div>

            {answeredCount > 0 && (
              <button
                type="button"
                onClick={() => onResetPractice(subject.id)}
                className="min-h-[38px] px-3.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Reset Practice</span>
              </button>
            )}
          </div>

          {/* Question Cards */}
          {subject.questions.map((question, qIdx) => {
            const uid = `${subject.id}__q_${qIdx}`;
            const record = practicedQuestions[uid];
            const saved = isBookmarked(uid);

            return (
              <article
                key={uid}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131C31] p-5 sm:p-6 space-y-5"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                      <span>Question {qIdx + 1} of {subject.questions.length}</span>
                      <span aria-hidden="true">·</span>
                      <span>3 Marks</span>
                      {record && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span
                            className={`font-sans font-semibold inline-flex items-center gap-1 ${
                              record.isCorrect
                                ? 'text-emerald-700 dark:text-emerald-400'
                                : 'text-rose-700 dark:text-rose-400'
                            }`}
                          >
                            {record.isCorrect ? (
                              <>
                                <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                                Correct
                              </>
                            ) : (
                              <>
                                <XCircle className="w-3.5 h-3.5" aria-hidden="true" />
                                Incorrect
                              </>
                            )}
                          </span>
                        </>
                      )}
                    </div>
                    <h3 className="text-base sm:text-lg font-semibold text-slate-900 dark:text-slate-50 leading-snug">
                      {question.q}
                    </h3>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      onToggleBookmark({
                        id: uid,
                        kind: 'question',
                        subjectId: subject.id,
                        subjectName: subject.name,
                        title: question.q,
                        subtitle: `${subject.name} · Q${qIdx + 1}`,
                        content: question.q,
                        options: question.options,
                        answer: question.answer,
                        explanation: question.explanation,
                      })
                    }
                    aria-label={saved ? 'Remove bookmark' : 'Bookmark question'}
                    className={`min-h-[44px] min-w-[44px] rounded-xl border flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
                      saved
                        ? 'border-amber-300 dark:border-amber-500/40 bg-amber-50 dark:bg-amber-500/15 text-amber-700 dark:text-amber-300'
                        : 'border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-100'
                    }`}
                  >
                    <Bookmark className="w-4 h-4" fill={saved ? 'currentColor' : 'none'} />
                  </button>
                </div>

                {/* Options */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {question.options.map((opt, oIdx) => {
                    const isSelected = record?.selected === opt;
                    const isAnswer = opt === question.answer;
                    const showFeedback = Boolean(record);

                    let optionStyle =
                      'border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/35 hover:border-blue-400 dark:hover:border-blue-500 hover:bg-blue-50/40 dark:hover:bg-blue-500/10 text-slate-800 dark:text-slate-100';
                    if (showFeedback) {
                      if (isAnswer) {
                        optionStyle =
                          'border-emerald-500 dark:border-emerald-400 bg-emerald-50 dark:bg-emerald-500/15 text-emerald-950 dark:text-emerald-100';
                      } else if (isSelected && !isAnswer) {
                        optionStyle =
                          'border-rose-500 dark:border-rose-400 bg-rose-50 dark:bg-rose-500/15 text-rose-950 dark:text-rose-100';
                      } else {
                        optionStyle =
                          'border-slate-200/70 dark:border-slate-800 bg-white dark:bg-slate-900/30 text-slate-500 dark:text-slate-400 opacity-75';
                      }
                    }

                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => onRecordAnswer(uid, opt, opt === question.answer, subject.id)}
                        className={`min-h-[52px] w-full text-left px-4 py-3 rounded-xl border transition-colors flex items-center justify-between gap-3 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${optionStyle}`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span className="font-mono text-xs font-semibold w-6 h-6 rounded-md bg-white/80 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-700 flex items-center justify-center shrink-0">
                            {OPTION_LETTERS[oIdx]}
                          </span>
                          <span className="text-sm sm:text-[15px] font-medium leading-snug">
                            {opt}
                          </span>
                        </div>
                        {showFeedback && isAnswer && (
                          <CheckCircle2
                            className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0"
                            aria-hidden="true"
                          />
                        )}
                        {showFeedback && isSelected && !isAnswer && (
                          <XCircle
                            className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0"
                            aria-hidden="true"
                          />
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Instant Explanation */}
                {record && (
                  <ExplanationBox explanation={question.explanation} answer={question.answer} />
                )}
              </article>
            );
          })}

          {/* CTA to Mock Test */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/40 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-base font-semibold text-slate-900 dark:text-slate-50">
                Try the timed mock exam
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-0.5">
                Simulate the 180-minute Mizoram Police Constable (UB) written exam with question palette and 300-mark scorecard.
              </p>
            </div>
            <button
              type="button"
              onClick={onStartMock}
              className="min-h-[44px] px-5 py-2.5 rounded-xl bg-slate-900 dark:bg-blue-600 hover:bg-slate-800 dark:hover:bg-blue-500 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap shrink-0"
            >
              <span>Open Mock Test</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
