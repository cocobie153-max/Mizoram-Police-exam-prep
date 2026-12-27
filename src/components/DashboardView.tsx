import React, { useState } from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  Bookmark,
  Brain,
  Calculator,
  CheckCircle2,
  ChevronRight,
  Clock,
  FileText,
  Landmark,
  Monitor,
  Play,
  ShieldCheck,
  Target,
  XCircle,
} from 'lucide-react';
import {
  EXAM_DATA,
  HERO_IMAGE_PATH,
  SUBJECT_SUMMARIES,
  formatTimeHMS,
  getMergedTotalStudyItems,
  getSubjectCompletedCount,
} from '../data/examData';
import { MockTestResult, SubjectData, SubjectId } from '../types';
import { PracticedRecord } from '../hooks/useStudyStore';
import { SyllabusModal } from './SyllabusModal';

interface DashboardViewProps {
  subjects: SubjectData[];
  readNotes: string[];
  reviewedFormulas: string[];
  practicedQuestions: PracticedRecord;
  bookmarksCount: number;
  mockHistory: MockTestResult[];
  onOpenSubject: (id: SubjectId) => void;
  onStartMock: () => void;
  onOpenSubjects: () => void;
  onOpenBookmarks: () => void;
}

const SUBJECT_ICONS: Record<SubjectId, React.ComponentType<{ className?: string }>> = {
  gk_history: Landmark,
  mathematics: Calculator,
  english: BookOpen,
  reasoning: Brain,
  computer: Monitor,
};

export const DashboardView: React.FC<DashboardViewProps> = ({
  subjects,
  readNotes,
  reviewedFormulas,
  practicedQuestions,
  bookmarksCount,
  mockHistory,
  onOpenSubject,
  onStartMock,
  onOpenSubjects,
  onOpenBookmarks,
}) => {
  const [imageError, setImageError] = useState(false);
  const [syllabusOpen, setSyllabusOpen] = useState(false);

  const totals = getMergedTotalStudyItems(subjects);
  const completedCount = subjects.reduce((acc, s) => {
    return acc + getSubjectCompletedCount(s, readNotes, reviewedFormulas, practicedQuestions).done;
  }, 0);
  const overallPercent =
    totals.total > 0 ? Math.min(100, Math.round((completedCount / totals.total) * 100)) : 0;

  const latestMock = mockHistory[0];
  const { exam_info } = EXAM_DATA;

  return (
    <div className="space-y-8 sm:space-y-10">
      {/* Hero Banner */}
      <section className="relative overflow-hidden rounded-3xl border border-slate-200/80 dark:border-slate-800 bg-slate-900 min-h-[290px] sm:min-h-[320px] flex flex-col justify-end">
        {!imageError ? (
          <img
            src={HERO_IMAGE_PATH}
            alt="Aizawl hills in Mizoram at calm blue dawn"
            referrerPolicy="no-referrer"
            onError={() => setImageError(true)}
            className="absolute inset-0 w-full h-full object-cover object-center"
          />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 flex items-center justify-end p-8 opacity-90">
            <ShieldCheck className="w-40 h-40 text-blue-300/15" aria-hidden="true" />
          </div>
        )}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-slate-950/92 via-slate-950/68 to-slate-950/35"
        />

        <div className="relative z-10 p-6 sm:p-8 lg:p-10 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl space-y-3">
            <p className="text-xs sm:text-sm font-medium text-blue-200/95 tracking-wide">
              Complete HSLC Course · {totals.questionsCount} MCQs · Infinity AI Mode
            </p>
            <h1 className="text-2xl sm:text-4xl font-bold tracking-tight text-white leading-tight [text-wrap:balance]">
              {exam_info.title}
            </h1>
            <p className="text-sm sm:text-base text-slate-200/90 leading-relaxed max-w-xl">
              {totals.notesCount + totals.formulasCount} complete chapters & formula sheets,{' '}
              {totals.questionsCount} high-probability MCQs with step-by-step solutions, and a full
              180-minute mock test simulator.
            </p>

            {/* Overall Progress Bar */}
            <div className="pt-2 max-w-md space-y-2">
              <div className="flex items-center justify-between text-xs font-medium text-slate-200">
                <span>Overall Course Progress</span>
                <span className="font-mono tabular-nums text-white">
                  {completedCount}/{totals.total} items ({overallPercent}%)
                </span>
              </div>
              <div className="h-2 w-full rounded-full bg-white/20 overflow-hidden">
                <div
                  className="h-full rounded-full bg-blue-400 transition-all duration-300 ease-out"
                  style={{ width: `${overallPercent}%` }}
                />
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onStartMock}
              className="min-h-[46px] px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-sm inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-400"
            >
              <Play className="w-4 h-4" aria-hidden="true" />
              <span>Start Mock Test</span>
            </button>
            <button
              type="button"
              onClick={() => setSyllabusOpen(true)}
              className="min-h-[46px] px-5 py-2.5 rounded-xl bg-white/12 hover:bg-white/20 backdrop-blur-sm border border-white/25 text-white font-semibold text-sm inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              <FileText className="w-4 h-4" aria-hidden="true" />
              <span>Official Syllabus</span>
            </button>
          </div>
        </div>
      </section>

      {/* Official Exam Pattern Summary Strip */}
      <section aria-labelledby="exam-pattern-heading">
        <div className="flex flex-wrap items-baseline justify-between gap-3 mb-3.5">
          <h2
            id="exam-pattern-heading"
            className="text-lg sm:text-xl font-semibold text-slate-900 dark:text-slate-100"
          >
            Official Exam Pattern
          </h2>
          <button
            type="button"
            onClick={() => setSyllabusOpen(true)}
            className="text-xs sm:text-sm font-medium text-blue-700 dark:text-blue-400 hover:underline cursor-pointer inline-flex items-center gap-1 whitespace-nowrap shrink-0"
          >
            <span>View Full Syllabus, PET & Interview (50 Marks)</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131C31] p-4 sm:p-5">
            <div className="text-xs text-slate-500 dark:text-slate-400 mb-1.5">Total Questions</div>
            <div className="text-2xl sm:text-3xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-50">
              {exam_info.total_questions}
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              {totals.questionsCount} loaded in bank
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131C31] p-4 sm:p-5">
            <div className="text-xs text-slate-500 dark:text-slate-400 mb-1.5">Total Marks</div>
            <div className="text-2xl sm:text-3xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-50">
              {exam_info.total_marks}
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              3 marks/Q · No negative
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131C31] p-4 sm:p-5">
            <div className="text-xs text-slate-500 dark:text-slate-400 mb-1.5 inline-flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Duration</span>
            </div>
            <div className="text-2xl sm:text-3xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-50">
              3 Hrs
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-mono tabular-nums">
              {exam_info.duration_minutes} minutes
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131C31] p-4 sm:p-5">
            <div className="text-xs text-slate-500 dark:text-slate-400 mb-1.5 inline-flex items-center gap-1.5">
              <Target className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Qualifying Mark</span>
            </div>
            <div className="text-2xl sm:text-3xl font-bold font-mono tabular-nums text-blue-700 dark:text-blue-400">
              {exam_info.qualifying_marks}
              <span className="text-base font-medium text-slate-400 dark:text-slate-500">
                /{exam_info.total_marks}
              </span>
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">40% minimum pass</div>
          </div>
        </div>
      </section>

      {/* 5 Subject Cards */}
      <section aria-labelledby="subjects-heading">
        <div className="flex items-baseline justify-between gap-4 mb-4">
          <h2
            id="subjects-heading"
            className="text-lg sm:text-xl font-semibold text-slate-900 dark:text-slate-100"
          >
            Exam Subjects & Weightage
          </h2>
          <button
            type="button"
            onClick={onOpenSubjects}
            className="text-xs sm:text-sm font-medium text-blue-700 dark:text-blue-400 hover:underline cursor-pointer whitespace-nowrap shrink-0"
          >
            Browse syllabus
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {subjects.map((subject) => {
            const Icon = SUBJECT_ICONS[subject.id];
            const progress = getSubjectCompletedCount(
              subject,
              readNotes,
              reviewedFormulas,
              practicedQuestions
            );
            const pct = progress.total > 0 ? Math.round((progress.done / progress.total) * 100) : 0;
            const summary = SUBJECT_SUMMARIES[subject.id];
            const chapterCount =
              subject.id === 'mathematics'
                ? subject.formulas?.length ?? 0
                : subject.notes?.length ?? 0;

            return (
              <button
                key={subject.id}
                type="button"
                onClick={() => onOpenSubject(subject.id)}
                className="group text-left rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131C31] p-5 hover:border-blue-300 dark:hover:border-blue-500/50 transition-colors cursor-pointer flex flex-col justify-between min-h-[186px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-3">
                    <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-500/15 text-blue-700 dark:text-blue-400 flex items-center justify-center shrink-0">
                      <Icon className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                      {subject.weightage_qs} Qs · {subject.weightage_marks} Marks
                    </span>
                  </div>

                  <div>
                    <h3 className="text-base sm:text-lg font-semibold text-slate-900 dark:text-slate-50 group-hover:text-blue-700 dark:group-hover:text-blue-400 transition-colors leading-snug">
                      {subject.name}
                    </h3>
                    <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 leading-relaxed line-clamp-2">
                      {summary.focus}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 font-mono tabular-nums">
                      {chapterCount} {subject.id === 'mathematics' ? 'formula sheets' : 'chapters'} ·{' '}
                      {subject.questions.length} MCQs
                    </p>
                  </div>
                </div>

                <div className="pt-4 mt-4 border-t border-slate-100 dark:border-slate-800/80 space-y-2">
                  <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                    <span className="font-mono tabular-nums">
                      {progress.done}/{progress.total} completed
                    </span>
                    <span className="inline-flex items-center gap-1 font-semibold text-blue-700 dark:text-blue-400">
                      Study
                      <ChevronRight
                        className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-blue-600 dark:bg-blue-500 transition-all duration-300"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              </button>
            );
          })}

          {/* Revision Quick-Access Card as clean 6th grid slot */}
          <button
            type="button"
            onClick={onOpenBookmarks}
            className="group text-left rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/90 dark:bg-slate-900/50 p-5 hover:border-amber-300 dark:hover:border-amber-500/40 transition-colors cursor-pointer flex flex-col justify-between min-h-[186px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-100/80 dark:bg-amber-500/15 text-amber-700 dark:text-amber-300 flex items-center justify-center shrink-0">
                  <Bookmark className="w-5 h-5" aria-hidden="true" />
                </div>
                <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                  {bookmarksCount} saved
                </span>
              </div>
              <div>
                <h3 className="text-base sm:text-lg font-semibold text-slate-900 dark:text-slate-50 group-hover:text-amber-700 dark:group-hover:text-amber-300 transition-colors">
                  Revision Bookmarks
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                  Review your saved formulas, Mizoram history dates, and tricky questions in one place.
                </p>
              </div>
            </div>
            <div className="pt-4 mt-4 border-t border-slate-200/70 dark:border-slate-800 flex items-center justify-between text-xs">
              <span className="text-slate-500 dark:text-slate-400">Quick revision sheet</span>
              <span className="inline-flex items-center gap-1 font-semibold text-amber-700 dark:text-amber-300">
                Open
                <ChevronRight
                  className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </span>
            </div>
          </button>
        </div>
      </section>

      {/* Latest Mock Test Attempt */}
      {latestMock && (
        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131C31] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-4">
            <div
              className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${
                latestMock.passed
                  ? 'bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-400'
                  : 'bg-rose-50 dark:bg-rose-500/15 text-rose-700 dark:text-rose-400'
              }`}
            >
              {latestMock.passed ? (
                <Award className="w-5 h-5" aria-hidden="true" />
              ) : (
                <Target className="w-5 h-5" aria-hidden="true" />
              )}
            </div>
            <div>
              <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                <span>Latest Mock Test</span>
                <span aria-hidden="true">·</span>
                <span
                  className={`font-semibold inline-flex items-center gap-1 ${
                    latestMock.passed
                      ? 'text-emerald-700 dark:text-emerald-400'
                      : 'text-rose-700 dark:text-rose-400'
                  }`}
                >
                  {latestMock.passed ? (
                    <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                  ) : (
                    <XCircle className="w-3.5 h-3.5" aria-hidden="true" />
                  )}
                  {latestMock.passed ? 'Qualified' : 'Below Qualifying Mark'}
                </span>
              </div>
              <div className="text-lg font-bold font-mono tabular-nums text-slate-900 dark:text-slate-50 mt-0.5">
                {latestMock.scaledMarks}/300 Marks{' '}
                <span className="text-sm font-normal text-slate-500 dark:text-slate-400">
                  ({latestMock.correctCount}/{latestMock.totalQuestions} correct ·{' '}
                  {formatTimeHMS(latestMock.timeUsedSeconds)})
                </span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onStartMock}
            className="min-h-[42px] px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-sm font-semibold text-slate-900 dark:text-slate-100 inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap shrink-0"
          >
            <span>Retake Mock Test</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </section>
      )}

      <SyllabusModal
        open={syllabusOpen}
        onClose={() => setSyllabusOpen(false)}
        onOpenSubject={(id) => onOpenSubject(id)}
      />
    </div>
  );
};
