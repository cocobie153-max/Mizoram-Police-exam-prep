import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Bookmark,
  Calculator,
  Check,
  CheckCircle2,
  HelpCircle,
  Lightbulb,
  Loader2,
  RotateCcw,
  Sparkles,
  Trash2,
  XCircle,
} from 'lucide-react';
import {
  BookmarkItem,
  FormulaGroup,
  QuizQuestion,
  StudyNote,
  SubjectData,
} from '../types';
import { PracticedRecord } from '../hooks/useStudyStore';
import { getFormulaId, getNoteId, getQuestionId } from '../data/examData';
import { TOPIC_PLACEHOLDERS, pickNextAutoTopic } from '../data/autoTopics';
import { generateInfinityNote, generateInfinityQuestions } from '../utils/infinityApi';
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
  onRecordAnswer: (
    uid: string,
    selected: string,
    isCorrect: boolean,
    subjectId: SubjectData['id']
  ) => void;
  onResetPractice: (subjectId: SubjectData['id']) => void;
  onAddCustomNote: (subjectId: SubjectData['id'], note: StudyNote) => void;
  onDeleteCustomNote: (subjectId: SubjectData['id'], customId: string) => void;
  onAddCustomFormula: (subjectId: SubjectData['id'], formula: FormulaGroup) => void;
  onDeleteCustomFormula: (subjectId: SubjectData['id'], customId: string) => void;
  onAddCustomQuestions: (subjectId: SubjectData['id'], questions: QuizQuestion[]) => void;
  onDeleteCustomQuestion: (subjectId: SubjectData['id'], customId: string) => void;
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
  onAddCustomNote,
  onDeleteCustomNote,
  onAddCustomFormula,
  onDeleteCustomFormula,
  onAddCustomQuestions,
  onDeleteCustomQuestion,
  onBack,
  onStartMock,
}) => {
  const isMath = subject.id === 'mathematics';
  const [activeTab, setActiveTab] = useState<'study' | 'practice'>(initialTab);

  // Infinity Notes / Formulas State
  const [topicInput, setTopicInput] = useState('');
  const [isGeneratingNote, setIsGeneratingNote] = useState(false);
  const [noteError, setNoteError] = useState<string | null>(null);
  const [noteSuccess, setNoteSuccess] = useState<string | null>(null);

  // Infinity Questions State
  const [quizTopicInput, setQuizTopicInput] = useState('');
  const [isGeneratingQuiz, setIsGeneratingQuiz] = useState(false);
  const [quizError, setQuizError] = useState<string | null>(null);
  const [quizSuccess, setQuizSuccess] = useState<string | null>(null);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [subject.id, initialTab]);

  useEffect(() => {
    setTopicInput('');
    setQuizTopicInput('');
    setNoteError(null);
    setNoteSuccess(null);
    setQuizError(null);
    setQuizSuccess(null);
  }, [subject.id]);

  const notesList = subject.notes ?? [];
  const formulasList = subject.formulas ?? [];
  const existingTitles = isMath
    ? formulasList.map((f) => f.topic)
    : notesList.map((n) => n.chapter);
  const nextAutoTopic = pickNextAutoTopic(subject.id, existingTitles);

  const answeredCount = subject.questions.filter((q, i) =>
    Boolean(practicedQuestions[getQuestionId(subject.id, q, i)])
  ).length;
  const correctCount = subject.questions.filter(
    (q, i) => practicedQuestions[getQuestionId(subject.id, q, i)]?.isCorrect
  ).length;

  const scrollToDomId = (domId: string) => {
    window.setTimeout(() => {
      const el = document.getElementById(domId);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
  };

  const handleGenerateChapter = async (topicOverride?: string) => {
    const chosenTopic = (topicOverride ?? topicInput).trim();
    if (!chosenTopic) {
      setNoteError('Enter a topic name or tap "Load Next Auto-Topic".');
      return;
    }

    setNoteError(null);
    setNoteSuccess(null);
    setIsGeneratingNote(true);

    try {
      const result = await generateInfinityNote({
        subjectId: subject.id,
        mode: isMath ? 'formula' : 'note',
        topic: chosenTopic,
        existingTitles,
      });

      if (isMath && result.formula) {
        onAddCustomFormula(subject.id, result.formula);
        setNoteSuccess(`Added "${result.formula.topic}" and saved permanently on this device.`);
        setTopicInput('');
        const newId = `chapter-card-${getFormulaId(subject.id, result.formula, formulasList.length)}`;
        scrollToDomId(newId);
      } else if (result.note) {
        onAddCustomNote(subject.id, result.note);
        setNoteSuccess(`Added "${result.note.chapter}" and saved permanently on this device.`);
        setTopicInput('');
        const newId = `chapter-card-${getNoteId(subject.id, result.note, notesList.length)}`;
        scrollToDomId(newId);
      }
    } catch (error) {
      setNoteError(
        error instanceof Error
          ? error.message
          : 'Could not reach the Gemini API. Please check your internet connection.'
      );
    } finally {
      setIsGeneratingNote(false);
    }
  };

  const handleGenerateQuiz = async () => {
    setQuizError(null);
    setQuizSuccess(null);
    setIsGeneratingQuiz(true);

    try {
      const generated = await generateInfinityQuestions({
        subjectId: subject.id,
        existingQuestions: subject.questions.map((q) => q.q),
        focusTopic: quizTopicInput.trim() || undefined,
      });
      onAddCustomQuestions(subject.id, generated);
      setQuizSuccess(
        `Added ${generated.length} new exam-standard MCQs to Practice and the Mock Test pool!`
      );
      setQuizTopicInput('');
      const firstNewId = `question-card-${getQuestionId(
        subject.id,
        generated[0],
        subject.questions.length
      )}`;
      scrollToDomId(firstNewId);
    } catch (error) {
      setQuizError(
        error instanceof Error
          ? error.message
          : 'Could not generate new questions. Please try again.'
      );
    } finally {
      setIsGeneratingQuiz(false);
    }
  };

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
          {/* Quick Chapter Jump Index */}
          <nav
            aria-label="Chapter index"
            className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131C31] p-4"
          >
            <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2.5">
              Jump to Chapter ({isMath ? formulasList.length : notesList.length})
            </div>
            <div className="flex flex-wrap gap-2">
              {isMath
                ? formulasList.map((f, idx) => {
                    const fId = getFormulaId(subject.id, f, idx);
                    const done = reviewedFormulas.includes(fId);
                    return (
                      <button
                        key={fId}
                        type="button"
                        onClick={() => scrollToDomId(`chapter-card-${fId}`)}
                        className={`min-h-[34px] px-3 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer border whitespace-nowrap ${
                          done
                            ? 'border-emerald-200 dark:border-emerald-500/30 bg-emerald-50 dark:bg-emerald-500/10 text-emerald-800 dark:text-emerald-300'
                            : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-slate-700 dark:text-slate-200 hover:border-blue-400'
                        }`}
                      >
                        Ch {idx + 1}
                        {done ? ' ✓' : ''}
                      </button>
                    );
                  })
                : notesList.map((n, idx) => {
                    const nId = getNoteId(subject.id, n, idx);
                    const done = readNotes.includes(nId);
                    return (
                      <button
                        key={nId}
                        type="button"
                        onClick={() => scrollToDomId(`chapter-card-${nId}`)}
                        className={`min-h-[34px] px-3 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer border whitespace-nowrap ${
                          done
                            ? 'border-emerald-200 dark:border-emerald-500/30 bg-emerald-50 dark:bg-emerald-500/10 text-emerald-800 dark:text-emerald-300'
                            : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-slate-700 dark:text-slate-200 hover:border-blue-400'
                        }`}
                      >
                        Ch {idx + 1}
                        {done ? ' ✓' : ''}
                      </button>
                    );
                  })}
            </div>
          </nav>

          {isMath ? (
            <div className="space-y-4 sm:space-y-5">
              {formulasList.map((group, idx) => {
                const formulaId = getFormulaId(subject.id, group, idx);
                const reviewed = reviewedFormulas.includes(formulaId);
                const saved = isBookmarked(formulaId);
                const isLast = idx === formulasList.length - 1;
                const nextFormulaId = !isLast
                  ? `chapter-card-${getFormulaId(subject.id, formulasList[idx + 1], idx + 1)}`
                  : null;

                return (
                  <article
                    key={formulaId}
                    id={`chapter-card-${formulaId}`}
                    className="scroll-mt-20 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131C31] overflow-hidden"
                  >
                    <div className="p-5 sm:p-6">
                      <div className="flex items-start justify-between gap-3 mb-4">
                        <div>
                          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mb-1">
                            <span className="font-mono tabular-nums">
                              Sheet {String(idx + 1).padStart(2, '0')}
                            </span>
                            {group.isCustom && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="text-blue-700 dark:text-blue-400 font-medium">
                                  Saved · Infinity
                                </span>
                              </>
                            )}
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

                        <div className="flex items-center gap-1.5 shrink-0">
                          {group.isCustom && group.customId && (
                            <button
                              type="button"
                              onClick={() => onDeleteCustomFormula(subject.id, group.customId!)}
                              aria-label="Delete generated formula sheet"
                              className="min-h-[44px] min-w-[44px] rounded-xl border border-slate-200 dark:border-slate-700 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:border-rose-200 dark:hover:border-rose-500/40 flex items-center justify-center transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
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
                                content: [
                                  ...group.formula_list,
                                  ...(group.shortcuts ?? []).map((s) => `Shortcut: ${s}`),
                                ].join('\n'),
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
                      </div>

                      <ul className="grid grid-cols-1 lg:grid-cols-2 gap-2.5">
                        {group.formula_list.map((formula, fIdx) => {
                          const hasEquals = formula.includes('=');
                          const hasColon = formula.includes(':');
                          let lhs = '';
                          let rhs = formula;
                          if (hasColon && (!hasEquals || formula.indexOf(':') < formula.indexOf('='))) {
                            const pos = formula.indexOf(':');
                            lhs = formula.slice(0, pos).trim();
                            rhs = formula.slice(pos + 1).trim();
                          } else if (hasEquals) {
                            const pos = formula.indexOf('=');
                            lhs = formula.slice(0, pos).trim();
                            rhs = formula.slice(pos + 1).trim();
                          }

                          return (
                            <li
                              key={fIdx}
                              className="rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200/70 dark:border-slate-800 px-4 py-3 flex flex-col justify-center gap-0.5"
                            >
                              {lhs ? (
                                <>
                                  <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                                    {lhs}
                                  </span>
                                  <code className="font-mono text-sm font-semibold text-blue-800 dark:text-blue-300 tabular-nums leading-relaxed">
                                    {hasColon && (!hasEquals || formula.indexOf(':') < formula.indexOf('='))
                                      ? rhs
                                      : `= ${rhs}`}
                                  </code>
                                </>
                              ) : (
                                <code className="font-mono text-sm font-semibold text-blue-800 dark:text-blue-300">
                                  {formula}
                                </code>
                              )}
                            </li>
                          );
                        })}
                      </ul>

                      {group.shortcuts && group.shortcuts.length > 0 && (
                        <div className="mt-4 rounded-xl border border-amber-200/70 dark:border-amber-500/25 bg-amber-50/60 dark:bg-amber-500/10 p-4 space-y-2">
                          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-800 dark:text-amber-300">
                            <Lightbulb className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Exam Shortcut Tricks</span>
                          </div>
                          <ul className="space-y-1 text-xs sm:text-sm text-amber-950 dark:text-amber-100 leading-relaxed list-disc list-inside">
                            {group.shortcuts.map((tip, sIdx) => (
                              <li key={sIdx}>{tip}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>

                    <div className="px-5 sm:px-6 py-3 border-t border-slate-100 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/40 flex flex-wrap items-center justify-between gap-2.5">
                      <div className="flex items-center gap-3">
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

                      <button
                        type="button"
                        onClick={() => {
                          if (!reviewed) onToggleFormulaReviewed(formulaId);
                          if (nextFormulaId) {
                            scrollToDomId(nextFormulaId);
                          } else {
                            setActiveTab('practice');
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                          }
                        }}
                        className="min-h-[38px] px-3.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold inline-flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                      >
                        <span>{nextFormulaId ? 'Next Chapter →' : 'Practice Questions →'}</span>
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="space-y-4">
              {notesList.map((note, idx) => {
                const noteId = getNoteId(subject.id, note, idx);
                const isLast = idx === notesList.length - 1;
                const nextNoteId = !isLast
                  ? `chapter-card-${getNoteId(subject.id, notesList[idx + 1], idx + 1)}`
                  : null;
                const isRead = readNotes.includes(noteId);

                return (
                  <StructuredNote
                    key={noteId}
                    domId={`chapter-card-${noteId}`}
                    note={note}
                    noteId={noteId}
                    subjectId={subject.id}
                    subjectName={subject.name}
                    isRead={isRead}
                    isBookmarked={isBookmarked(noteId)}
                    isCustom={note.isCustom}
                    nextLabel={nextNoteId ? 'Next Chapter →' : 'Practice Questions →'}
                    onNextChapter={() => {
                      if (!isRead) onToggleNoteRead(noteId);
                      if (nextNoteId) {
                        scrollToDomId(nextNoteId);
                      } else {
                        setActiveTab('practice');
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }
                    }}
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
                    onDelete={
                      note.isCustom && note.customId
                        ? () => onDeleteCustomNote(subject.id, note.customId!)
                        : undefined
                    }
                  />
                );
              })}
            </div>
          )}

          {/* Infinity Learning Mode Card */}
          <section className="rounded-2xl border border-blue-200 dark:border-blue-500/30 bg-white dark:bg-[#131C31] p-5 sm:p-6 space-y-4">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-2 text-sm font-semibold text-blue-700 dark:text-blue-400">
                <Sparkles className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>
                  {isMath
                    ? 'Generate More Formulas (Infinity Mode)'
                    : 'Generate More Notes (Infinity Mode)'}
                </span>
              </div>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                Generate unlimited HSLC-level chapters tailored to the Mizoram Police Constable (UB)
                Written Exam. New chapters are saved permanently on your device for offline revision.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-2.5">
              <input
                type="text"
                value={topicInput}
                onChange={(e) => setTopicInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !isGeneratingNote) {
                    handleGenerateChapter();
                  }
                }}
                disabled={isGeneratingNote}
                placeholder={`Enter any topic (${TOPIC_PLACEHOLDERS[subject.id]})`}
                className="flex-1 min-h-[46px] px-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/60 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-600/40 focus:border-blue-600 disabled:opacity-60"
              />
              <button
                type="button"
                disabled={isGeneratingNote}
                onClick={() => handleGenerateChapter()}
                className="min-h-[46px] px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap shrink-0"
              >
                {isGeneratingNote ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                    <span>Generating…</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" aria-hidden="true" />
                    <span>Generate New Chapter</span>
                  </>
                )}
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <button
                type="button"
                disabled={isGeneratingNote}
                onClick={() => handleGenerateChapter(nextAutoTopic)}
                className="min-h-[40px] px-3.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-60 text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-200 inline-flex items-center gap-1.5 cursor-pointer"
              >
                <span>Load Next Auto-Topic</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
              <span className="text-xs text-slate-500 dark:text-slate-400 truncate max-w-full sm:max-w-md">
                Next suggestion: <strong className="text-slate-700 dark:text-slate-200">{nextAutoTopic}</strong>
              </span>
            </div>

            {noteError && (
              <div
                role="alert"
                className="rounded-xl border border-rose-200 dark:border-rose-500/30 bg-rose-50 dark:bg-rose-500/10 px-4 py-3 text-xs sm:text-sm text-rose-800 dark:text-rose-200 flex items-start gap-2"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                <span className="min-w-0 break-words font-mono text-xs leading-relaxed">
                  {noteError}
                </span>
              </div>
            )}

            {noteSuccess && (
              <div
                role="status"
                className="rounded-xl border border-emerald-200 dark:border-emerald-500/30 bg-emerald-50 dark:bg-emerald-500/10 px-4 py-3 text-xs sm:text-sm text-emerald-800 dark:text-emerald-200 flex items-start gap-2"
              >
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{noteSuccess}</span>
              </div>
            )}
          </section>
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
                Instant feedback with step-by-step solutions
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
            const uid = getQuestionId(subject.id, question, qIdx);
            const record = practicedQuestions[uid];
            const saved = isBookmarked(uid);

            return (
              <article
                key={uid}
                id={`question-card-${uid}`}
                className="scroll-mt-20 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131C31] p-5 sm:p-6 space-y-5"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                      <span>
                        Question {qIdx + 1} of {subject.questions.length}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>3 Marks</span>
                      {question.isCustom && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-sans font-medium text-blue-700 dark:text-blue-400">
                            Infinity Quiz
                          </span>
                        </>
                      )}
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

                  <div className="flex items-center gap-1.5 shrink-0">
                    {question.isCustom && question.customId && (
                      <button
                        type="button"
                        onClick={() => onDeleteCustomQuestion(subject.id, question.customId!)}
                        aria-label="Delete generated question"
                        className="min-h-[44px] min-w-[44px] rounded-xl border border-slate-200 dark:border-slate-700 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 flex items-center justify-center transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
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

          {/* Infinity Quiz Generator Card */}
          <section className="rounded-2xl border border-blue-200 dark:border-blue-500/30 bg-white dark:bg-[#131C31] p-5 sm:p-6 space-y-4">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-2 text-sm font-semibold text-blue-700 dark:text-blue-400">
                <Sparkles className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Infinity Quiz Mode</span>
              </div>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                Generate 10 brand-new, non-repeating exam MCQs with step-by-step solutions. Saved
                automatically to this device and included in your Mock Test pool.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-2.5">
              <input
                type="text"
                value={quizTopicInput}
                onChange={(e) => setQuizTopicInput(e.target.value)}
                disabled={isGeneratingQuiz}
                placeholder={`Optional focus topic (${TOPIC_PLACEHOLDERS[subject.id]})`}
                className="flex-1 min-h-[46px] px-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/60 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-600/40 focus:border-blue-600 disabled:opacity-60"
              />
              <button
                type="button"
                disabled={isGeneratingQuiz}
                onClick={handleGenerateQuiz}
                className="min-h-[46px] px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap shrink-0"
              >
                {isGeneratingQuiz ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                    <span>Generating 10 MCQs…</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" aria-hidden="true" />
                    <span>Generate 10 More Questions (Infinity Quiz)</span>
                  </>
                )}
              </button>
            </div>

            {quizError && (
              <div
                role="alert"
                className="rounded-xl border border-rose-200 dark:border-rose-500/30 bg-rose-50 dark:bg-rose-500/10 px-4 py-3 text-xs sm:text-sm text-rose-800 dark:text-rose-200 flex items-start gap-2"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                <span className="min-w-0 break-words font-mono text-xs leading-relaxed">
                  {quizError}
                </span>
              </div>
            )}

            {quizSuccess && (
              <div
                role="status"
                className="rounded-xl border border-emerald-200 dark:border-emerald-500/30 bg-emerald-50 dark:bg-emerald-500/10 px-4 py-3 text-xs sm:text-sm text-emerald-800 dark:text-emerald-200 flex items-start gap-2"
              >
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{quizSuccess}</span>
              </div>
            )}
          </section>

          {/* CTA to Mock Test */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/40 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-base font-semibold text-slate-900 dark:text-slate-50">
                Ready for the full 100-question mock exam?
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
