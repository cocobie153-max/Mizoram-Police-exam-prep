import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Award,
  Bookmark,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Flag,
  LayoutGrid,
  Play,
  RotateCcw,
  Target,
  X,
  XCircle,
} from 'lucide-react';
import { EXAM_DATA, formatTimeHMS, getAllMergedQuestions } from '../data/examData';
import { BookmarkItem, MockTestResult, SubjectData } from '../types';
import { ExplanationBox } from './ExplanationBox';

interface MockTestViewProps {
  subjects: SubjectData[];
  mockHistory: MockTestResult[];
  isBookmarked: (id: string) => boolean;
  onToggleBookmark: (item: Omit<BookmarkItem, 'savedAt'>) => void;
  onSaveResult: (result: MockTestResult) => void;
  onExitActiveExamChange?: (active: boolean) => void;
}

type ExamPhase = 'lobby' | 'active' | 'result';

const OPTION_LETTERS = ['A', 'B', 'C', 'D'];
const TOTAL_EXAM_SECONDS = EXAM_DATA.exam_info.duration_minutes * 60; // 180 minutes

export const MockTestView: React.FC<MockTestViewProps> = ({
  subjects,
  mockHistory,
  isBookmarked,
  onToggleBookmark,
  onSaveResult,
  onExitActiveExamChange,
}) => {
  const questions = useMemo(() => getAllMergedQuestions(subjects), [subjects]);
  const [phase, setPhase] = useState<ExamPhase>('lobby');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [markedIds, setMarkedIds] = useState<string[]>([]);
  const [remainingSeconds, setRemainingSeconds] = useState(TOTAL_EXAM_SECONDS);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [confirmSubmitOpen, setConfirmSubmitOpen] = useState(false);
  const [latestResult, setLatestResult] = useState<MockTestResult | null>(null);
  const [submittedAnswers, setSubmittedAnswers] = useState<Record<string, string>>({});

  useEffect(() => {
    onExitActiveExamChange?.(phase === 'active');
    return () => {
      onExitActiveExamChange?.(false);
    };
  }, [phase, onExitActiveExamChange]);

  const answersRef = useRef(answers);
  const remainingRef = useRef(remainingSeconds);
  const submittedRef = useRef(false);

  useEffect(() => {
    answersRef.current = answers;
  }, [answers]);

  useEffect(() => {
    remainingRef.current = remainingSeconds;
  }, [remainingSeconds]);

  const finishExam = useCallback(
    (autoSubmitted: boolean) => {
      if (submittedRef.current) return;
      submittedRef.current = true;

      const latestAnswers = answersRef.current;
      const usedSeconds = TOTAL_EXAM_SECONDS - remainingRef.current;
      let correctCount = 0;
      let incorrectCount = 0;
      let attemptedCount = 0;

      const bySubject = new Map<string, { subjectName: string; correct: number; total: number }>();

      for (const q of questions) {
        const entry = bySubject.get(q.subjectId) ?? {
          subjectName: q.subjectName,
          correct: 0,
          total: 0,
        };
        entry.total += 1;

        const chosen = latestAnswers[q.uid];
        if (chosen) {
          attemptedCount += 1;
          if (chosen === q.answer) {
            correctCount += 1;
            entry.correct += 1;
          } else {
            incorrectCount += 1;
          }
        }
        bySubject.set(q.subjectId, entry);
      }

      const rawMarks = correctCount * 3;
      const maxRawMarks = questions.length * 3;
      const scaledMarks =
        questions.length === 100
          ? rawMarks
          : Math.round((correctCount / questions.length) * EXAM_DATA.exam_info.total_marks);
      const passed = scaledMarks >= EXAM_DATA.exam_info.qualifying_marks;

      const result: MockTestResult = {
        id: `mock_${Date.now()}`,
        completedAt: new Date().toISOString(),
        totalQuestions: questions.length,
        attemptedCount,
        correctCount,
        incorrectCount,
        unansweredCount: questions.length - attemptedCount,
        rawMarks,
        maxRawMarks,
        scaledMarks,
        passed,
        timeUsedSeconds: Math.max(1, usedSeconds),
        autoSubmitted,
        subjectBreakdown: Array.from(bySubject.entries()).map(([subjectId, data]) => ({
          subjectId: subjectId as MockTestResult['subjectBreakdown'][number]['subjectId'],
          ...data,
        })),
      };

      setSubmittedAnswers({ ...latestAnswers });
      setLatestResult(result);
      onSaveResult(result);
      setConfirmSubmitOpen(false);
      setPaletteOpen(false);
      setPhase('result');
    },
    [onSaveResult, questions]
  );

  // Countdown Timer (runs steadily once per second while active)
  useEffect(() => {
    if (phase !== 'active') return;
    const timer = window.setInterval(() => {
      setRemainingSeconds((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [phase]);

  // Auto-submit when timer reaches 00:00:00
  useEffect(() => {
    if (phase === 'active' && remainingSeconds === 0) {
      finishExam(true);
    }
  }, [phase, remainingSeconds, finishExam]);

  const startExam = () => {
    submittedRef.current = false;
    setAnswers({});
    setMarkedIds([]);
    setCurrentIndex(0);
    setRemainingSeconds(TOTAL_EXAM_SECONDS);
    setConfirmSubmitOpen(false);
    setPaletteOpen(false);
    setPhase('active');
  };

  const currentQuestion = questions[currentIndex] ?? questions[0];
  const answeredCount = Object.keys(answers).length;
  const markedCount = markedIds.length;
  const unansweredCount = questions.length - answeredCount;
  const isLowTime = remainingSeconds < 600;

  const toggleMark = (uid: string) => {
    setMarkedIds((prev) => (prev.includes(uid) ? prev.filter((id) => id !== uid) : [...prev, uid]));
  };

  const selectOption = (uid: string, option: string) => {
    setAnswers((prev) => ({ ...prev, [uid]: option }));
  };

  const clearOption = (uid: string) => {
    setAnswers((prev) => {
      const next = { ...prev };
      delete next[uid];
      return next;
    });
  };

  // Lobby View
  if (phase === 'lobby') {
    const isExact100 = questions.length === 100;

    return (
      <div className="space-y-6">
        <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131C31] p-6 sm:p-8 space-y-6">
          <div className="max-w-2xl space-y-2.5">
            <p className="text-xs font-medium text-blue-700 dark:text-blue-400">
              Full-Length Mock Test Simulator · 180 Minutes
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
              {EXAM_DATA.exam_info.title}
            </h1>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 leading-relaxed">
              Practice under authentic exam timing with all {questions.length} syllabus & Infinity
              Mode MCQs, live 180-minute countdown timer, question palette, auto-submit, and a
              detailed 300-mark pass/fail scorecard.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
            <div className="rounded-xl border border-slate-200 dark:border-slate-700/80 bg-slate-50 dark:bg-slate-900/50 p-4">
              <div className="text-xs text-slate-500 dark:text-slate-400">Questions Loaded</div>
              <div className="text-xl sm:text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-50 mt-1">
                {questions.length} MCQs
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {isExact100 ? 'Exact official paper' : 'Official + Infinity pool'}
              </div>
            </div>
            <div className="rounded-xl border border-slate-200 dark:border-slate-700/80 bg-slate-50 dark:bg-slate-900/50 p-4">
              <div className="text-xs text-slate-500 dark:text-slate-400">Total Marks</div>
              <div className="text-xl sm:text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-50 mt-1">
                300
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {isExact100 ? '3 marks per question' : 'Scaled cleanly to 300'}
              </div>
            </div>
            <div className="rounded-xl border border-slate-200 dark:border-slate-700/80 bg-slate-50 dark:bg-slate-900/50 p-4">
              <div className="text-xs text-slate-500 dark:text-slate-400">Time Limit</div>
              <div className="text-xl sm:text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-50 mt-1">
                180 Min
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Auto-submits at 00:00
              </div>
            </div>
            <div className="rounded-xl border border-slate-200 dark:border-slate-700/80 bg-slate-50 dark:bg-slate-900/50 p-4">
              <div className="text-xs text-slate-500 dark:text-slate-400">Qualifying Mark</div>
              <div className="text-xl sm:text-2xl font-bold font-mono tabular-nums text-blue-700 dark:text-blue-400 mt-1">
                120 / 300
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">40% pass mark</div>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/40 p-4 space-y-2 text-sm text-slate-600 dark:text-slate-300">
            <p className="font-semibold text-slate-900 dark:text-slate-100">Exam Instructions</p>
            <ul className="space-y-1.5 list-disc list-inside leading-relaxed">
              <li>
                Includes all {questions.length} MCQs across GK & History, Mathematics, General
                English, Reasoning & IQ, and Computer Knowledge.
              </li>
              <li>No negative marking for incorrect or unanswered questions.</li>
              <li>
                Use <strong>Mark Review</strong> to flag questions and jump freely via the
                scrollable Question Palette.
              </li>
              <li>The test automatically submits when the 180-minute countdown timer ends.</li>
            </ul>
          </div>

          <div className="pt-1 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={startExam}
              className="min-h-[48px] px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Play className="w-4 h-4" aria-hidden="true" />
              <span>Begin Mock Test ({questions.length} Qs)</span>
            </button>
          </div>
        </div>

        {/* Previous Mock Test Attempts */}
        {mockHistory.length > 0 && (
          <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131C31] p-5 sm:p-6 space-y-4">
            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
              Recent Attempts
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
                    <th className="py-2.5 pr-4 font-medium">Date</th>
                    <th className="py-2.5 px-4 font-medium">Score</th>
                    <th className="py-2.5 px-4 font-medium">Correct</th>
                    <th className="py-2.5 px-4 font-medium">Time Used</th>
                    <th className="py-2.5 pl-4 font-medium text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                  {mockHistory.slice(0, 5).map((attempt) => (
                    <tr key={attempt.id}>
                      <td className="py-3 pr-4 text-slate-700 dark:text-slate-300 whitespace-nowrap">
                        {new Date(attempt.completedAt).toLocaleDateString(undefined, {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </td>
                      <td className="py-3 px-4 font-mono font-semibold tabular-nums text-slate-900 dark:text-slate-100 whitespace-nowrap">
                        {attempt.scaledMarks} / 300
                      </td>
                      <td className="py-3 px-4 font-mono tabular-nums text-slate-600 dark:text-slate-400 whitespace-nowrap">
                        {attempt.correctCount} / {attempt.totalQuestions}
                      </td>
                      <td className="py-3 px-4 font-mono tabular-nums text-slate-600 dark:text-slate-400 whitespace-nowrap">
                        {formatTimeHMS(attempt.timeUsedSeconds)}
                      </td>
                      <td className="py-3 pl-4 text-right whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1 text-xs font-semibold ${
                            attempt.passed
                              ? 'text-emerald-700 dark:text-emerald-400'
                              : 'text-rose-700 dark:text-rose-400'
                          }`}
                        >
                          {attempt.passed ? (
                            <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                          ) : (
                            <XCircle className="w-3.5 h-3.5" aria-hidden="true" />
                          )}
                          {attempt.passed ? 'Passed' : 'Not Qualified'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </div>
    );
  }

  // Result / Scorecard View
  if (phase === 'result' && latestResult) {
    const accuracy =
      latestResult.attemptedCount > 0
        ? Math.round((latestResult.correctCount / latestResult.attemptedCount) * 100)
        : 0;

    return (
      <div className="space-y-6">
        <section className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131C31] p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-4">
              <div
                className={`w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 ${
                  latestResult.passed
                    ? 'bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-400'
                    : 'bg-rose-50 dark:bg-rose-500/15 text-rose-700 dark:text-rose-400'
                }`}
              >
                {latestResult.passed ? (
                  <Award className="w-7 h-7" aria-hidden="true" />
                ) : (
                  <Target className="w-7 h-7" aria-hidden="true" />
                )}
              </div>
              <div>
                <div
                  className={`inline-flex items-center gap-1.5 text-xs font-semibold mb-1 ${
                    latestResult.passed
                      ? 'text-emerald-700 dark:text-emerald-400'
                      : 'text-rose-700 dark:text-rose-400'
                  }`}
                >
                  {latestResult.passed ? (
                    <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                  ) : (
                    <XCircle className="w-4 h-4" aria-hidden="true" />
                  )}
                  <span>
                    {latestResult.passed
                      ? 'QUALIFIED · Passed 40% Qualifying Mark'
                      : 'NOT QUALIFIED · Below 120 / 300 Qualifying Mark'}
                  </span>
                </div>
                <h1 className="text-2xl sm:text-3xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-50">
                  {latestResult.scaledMarks} / 300 Marks
                </h1>
                <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                  {latestResult.correctCount} of {latestResult.totalQuestions} correct (
                  {latestResult.rawMarks}/{latestResult.maxRawMarks} raw marks at 3 marks/Q)
                  {latestResult.autoSubmitted ? ' · Auto-submitted when timer expired' : ''}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={startExam}
              className="min-h-[44px] px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              <span>Retake Mock Test</span>
            </button>
          </div>

          <div className="space-y-2 pt-2">
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span>Score against 300 Marks</span>
              <span className="font-mono tabular-nums">Qualifying threshold: 120 (40%)</span>
            </div>
            <div className="relative h-3 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  latestResult.passed ? 'bg-emerald-500' : 'bg-rose-500'
                }`}
                style={{ width: `${Math.min(100, (latestResult.scaledMarks / 300) * 100)}%` }}
              />
              <div
                aria-hidden="true"
                className="absolute top-0 bottom-0 w-0.5 bg-slate-900 dark:bg-white"
                style={{ left: '40%' }}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="rounded-xl bg-slate-50 dark:bg-slate-900/50 border border-slate-200/80 dark:border-slate-800 p-4">
              <div className="text-xs text-slate-500 dark:text-slate-400">Correct</div>
              <div className="text-xl font-bold font-mono tabular-nums text-emerald-700 dark:text-emerald-400 mt-1">
                {latestResult.correctCount}
              </div>
            </div>
            <div className="rounded-xl bg-slate-50 dark:bg-slate-900/50 border border-slate-200/80 dark:border-slate-800 p-4">
              <div className="text-xs text-slate-500 dark:text-slate-400">Incorrect</div>
              <div className="text-xl font-bold font-mono tabular-nums text-rose-700 dark:text-rose-400 mt-1">
                {latestResult.incorrectCount}
              </div>
            </div>
            <div className="rounded-xl bg-slate-50 dark:bg-slate-900/50 border border-slate-200/80 dark:border-slate-800 p-4">
              <div className="text-xs text-slate-500 dark:text-slate-400">Accuracy</div>
              <div className="text-xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-50 mt-1">
                {accuracy}%
              </div>
            </div>
            <div className="rounded-xl bg-slate-50 dark:bg-slate-900/50 border border-slate-200/80 dark:border-slate-800 p-4">
              <div className="text-xs text-slate-500 dark:text-slate-400">Time Taken</div>
              <div className="text-xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-50 mt-1">
                {formatTimeHMS(latestResult.timeUsedSeconds)}
              </div>
            </div>
          </div>

          <div className="pt-2">
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100 mb-3">
              Subject-wise Breakdown
            </h2>
            <div className="divide-y divide-slate-100 dark:divide-slate-800 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
              {latestResult.subjectBreakdown.map((item) => (
                <div
                  key={item.subjectId}
                  className="px-4 py-3 flex items-center justify-between gap-4 bg-white dark:bg-slate-900/30"
                >
                  <span className="text-sm font-medium text-slate-800 dark:text-slate-200">
                    {item.subjectName}
                  </span>
                  <span className="text-sm font-mono tabular-nums text-slate-700 dark:text-slate-300">
                    {item.correct} / {item.total} correct
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="space-y-4">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
            Answer Key & Detailed Explanations
          </h2>
          {questions.map((q, idx) => {
            const chosen = submittedAnswers[q.uid];
            const isCorrect = chosen === q.answer;
            const saved = isBookmarked(q.uid);

            return (
              <article
                key={q.uid}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131C31] p-5 sm:p-6 space-y-4"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <span className="font-mono tabular-nums">Q{idx + 1}</span>
                      <span aria-hidden="true">·</span>
                      <span>{q.subjectName}</span>
                      <span aria-hidden="true">·</span>
                      <span
                        className={`font-semibold inline-flex items-center gap-1 ${
                          !chosen
                            ? 'text-slate-500 dark:text-slate-400'
                            : isCorrect
                            ? 'text-emerald-700 dark:text-emerald-400'
                            : 'text-rose-700 dark:text-rose-400'
                        }`}
                      >
                        {!chosen ? (
                          'Unanswered'
                        ) : isCorrect ? (
                          <>
                            <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                            Correct (+3)
                          </>
                        ) : (
                          <>
                            <XCircle className="w-3.5 h-3.5" aria-hidden="true" />
                            Incorrect (0)
                          </>
                        )}
                      </span>
                    </div>
                    <h3 className="text-base font-semibold text-slate-900 dark:text-slate-50 leading-snug">
                      {q.q}
                    </h3>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      onToggleBookmark({
                        id: q.uid,
                        kind: 'question',
                        subjectId: q.subjectId,
                        subjectName: q.subjectName,
                        title: q.q,
                        subtitle: `${q.subjectName} · Q${q.indexInSubject + 1}`,
                        content: q.q,
                        options: q.options,
                        answer: q.answer,
                        explanation: q.explanation,
                      })
                    }
                    aria-label={saved ? 'Remove bookmark' : 'Bookmark question'}
                    className={`min-h-[42px] min-w-[42px] rounded-xl border flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
                      saved
                        ? 'border-amber-300 dark:border-amber-500/40 bg-amber-50 dark:bg-amber-500/15 text-amber-700 dark:text-amber-300'
                        : 'border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'
                    }`}
                  >
                    <Bookmark className="w-4 h-4" fill={saved ? 'currentColor' : 'none'} />
                  </button>
                </div>

                <div className="flex flex-wrap gap-x-6 gap-y-1.5 text-sm">
                  <span className="text-slate-600 dark:text-slate-400">
                    Your Answer:{' '}
                    <strong
                      className={
                        !chosen
                          ? 'text-slate-500'
                          : isCorrect
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : 'text-rose-700 dark:text-rose-400'
                      }
                    >
                      {chosen ?? 'Skipped'}
                    </strong>
                  </span>
                  <span className="text-slate-600 dark:text-slate-400">
                    Correct Answer:{' '}
                    <strong className="text-emerald-700 dark:text-emerald-400">{q.answer}</strong>
                  </span>
                </div>

                <ExplanationBox explanation={q.explanation} answer={q.answer} compact />
              </article>
            );
          })}
        </section>
      </div>
    );
  }

  // Palette Renderer
  const renderPalette = () => (
    <div className="space-y-4">
      <div className="grid grid-cols-5 sm:grid-cols-8 lg:grid-cols-5 gap-2 max-h-[340px] lg:max-h-[420px] overflow-y-auto pr-1">
        {questions.map((q, idx) => {
          const isCurrent = idx === currentIndex;
          const isAnswered = Boolean(answers[q.uid]);
          const isMarked = markedIds.includes(q.uid);

          let cellStyle =
            'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900/50 text-slate-700 dark:text-slate-300';
          if (isAnswered && isMarked) {
            cellStyle = 'border-indigo-500 bg-indigo-600 text-white';
          } else if (isMarked) {
            cellStyle =
              'border-amber-400 dark:border-amber-500 bg-amber-50 dark:bg-amber-500/20 text-amber-800 dark:text-amber-200';
          } else if (isAnswered) {
            cellStyle = 'border-blue-600 bg-blue-600 text-white';
          }

          return (
            <button
              key={q.uid}
              type="button"
              onClick={() => {
                setCurrentIndex(idx);
                setPaletteOpen(false);
              }}
              aria-label={`Question ${idx + 1}${isAnswered ? ', answered' : ', unanswered'}${
                isMarked ? ', marked for review' : ''
              }`}
              className={`min-h-[40px] rounded-xl border font-mono text-xs sm:text-sm font-semibold tabular-nums flex items-center justify-center relative transition-colors cursor-pointer ${cellStyle} ${
                isCurrent ? 'ring-2 ring-offset-1 ring-blue-600 dark:ring-offset-[#131C31]' : ''
              }`}
            >
              {idx + 1}
              {isMarked && (
                <Flag
                  className="w-2 h-2 absolute top-1 right-1"
                  fill="currentColor"
                  aria-hidden="true"
                />
              )}
            </button>
          );
        })}
      </div>

      <div className="pt-3 border-t border-slate-100 dark:border-slate-800 grid grid-cols-2 gap-2.5 text-xs text-slate-600 dark:text-slate-400">
        <div className="flex items-center gap-2">
          <span className="w-3.5 h-3.5 rounded bg-blue-600 shrink-0" aria-hidden="true" />
          <span className="tabular-nums">Answered ({answeredCount})</span>
        </div>
        <div className="flex items-center gap-2">
          <span
            className="w-3.5 h-3.5 rounded border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 shrink-0"
            aria-hidden="true"
          />
          <span className="tabular-nums">Unanswered ({unansweredCount})</span>
        </div>
        <div className="flex items-center gap-2">
          <span
            className="w-3.5 h-3.5 rounded border border-amber-400 bg-amber-100 dark:bg-amber-500/25 shrink-0"
            aria-hidden="true"
          />
          <span className="tabular-nums">Marked ({markedCount})</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-3.5 h-3.5 rounded bg-indigo-600 shrink-0" aria-hidden="true" />
          <span>Answered & Marked</span>
        </div>
      </div>
    </div>
  );

  // Active Exam Interface
  const isCurrentMarked = markedIds.includes(currentQuestion.uid);
  const currentSelected = answers[currentQuestion.uid];

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131C31] px-4 py-3 flex items-center justify-between gap-3 sticky top-14 lg:top-20 z-20">
        <div className="flex items-center gap-3 min-w-0">
          <div
            className={`inline-flex items-center gap-1.5 font-mono text-sm sm:text-base font-bold tabular-nums whitespace-nowrap ${
              isLowTime
                ? 'text-rose-600 dark:text-rose-400'
                : 'text-slate-900 dark:text-slate-50'
            }`}
          >
            <Clock className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{formatTimeHMS(remainingSeconds)}</span>
          </div>
          <span className="hidden sm:inline text-slate-300 dark:text-slate-700">|</span>
          <span className="hidden sm:inline text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400 whitespace-nowrap">
            {answeredCount}/{questions.length} answered
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setPaletteOpen(true)}
            className="lg:hidden min-h-[40px] px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <LayoutGrid className="w-4 h-4" aria-hidden="true" />
            <span>Palette</span>
          </button>

          <button
            type="button"
            onClick={() => setConfirmSubmitOpen(true)}
            className="min-h-[40px] px-4 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-semibold cursor-pointer whitespace-nowrap shrink-0"
          >
            Submit Test
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131C31] p-5 sm:p-7 space-y-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400 mb-1.5">
                Question {currentIndex + 1} of {questions.length} · {currentQuestion.subjectName} · 3 Marks
              </p>
              <h2 className="text-lg sm:text-xl font-semibold text-slate-900 dark:text-slate-50 leading-snug">
                {currentQuestion.q}
              </h2>
            </div>
            {isCurrentMarked && (
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700 dark:text-amber-300 shrink-0 pt-0.5">
                <Flag className="w-3.5 h-3.5" fill="currentColor" aria-hidden="true" />
                <span className="hidden sm:inline">Marked</span>
              </span>
            )}
          </div>

          <div className="space-y-3">
            {currentQuestion.options.map((opt, idx) => {
              const selected = currentSelected === opt;
              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => selectOption(currentQuestion.uid, opt)}
                  className={`w-full min-h-[54px] text-left px-4 py-3.5 rounded-xl border transition-colors flex items-center gap-3.5 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                    selected
                      ? 'border-blue-600 bg-blue-50/80 dark:bg-blue-500/15 text-blue-950 dark:text-blue-100'
                      : 'border-slate-200 dark:border-slate-700 bg-slate-50/40 dark:bg-slate-800/30 hover:border-blue-300 dark:hover:border-blue-500/60 text-slate-800 dark:text-slate-100'
                  }`}
                >
                  <span
                    className={`w-7 h-7 rounded-lg font-mono text-xs font-semibold flex items-center justify-center shrink-0 border ${
                      selected
                        ? 'bg-blue-600 text-white border-blue-600'
                        : 'bg-white dark:bg-slate-900/60 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {OPTION_LETTERS[idx]}
                  </span>
                  <span className="text-sm sm:text-[15px] font-medium leading-snug">{opt}</span>
                </button>
              );
            })}
          </div>

          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => toggleMark(currentQuestion.uid)}
                className={`min-h-[44px] px-3.5 py-2 rounded-xl border text-xs sm:text-sm font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                  isCurrentMarked
                    ? 'border-amber-400 bg-amber-50 dark:bg-amber-500/15 text-amber-800 dark:text-amber-200'
                    : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                <Flag
                  className="w-4 h-4"
                  fill={isCurrentMarked ? 'currentColor' : 'none'}
                  aria-hidden="true"
                />
                <span>{isCurrentMarked ? 'Unmark' : 'Mark Review'}</span>
              </button>

              {currentSelected && (
                <button
                  type="button"
                  onClick={() => clearOption(currentQuestion.uid)}
                  className="min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs sm:text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                >
                  Clear
                </button>
              )}
            </div>

            <div className="flex items-center gap-2 ml-auto">
              <button
                type="button"
                disabled={currentIndex === 0}
                onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
                className="min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-700 dark:text-slate-200 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-50 dark:hover:bg-slate-800 inline-flex items-center gap-1 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                <span>Prev</span>
              </button>

              {currentIndex < questions.length - 1 ? (
                <button
                  type="button"
                  onClick={() => setCurrentIndex((i) => Math.min(questions.length - 1, i + 1))}
                  className="min-h-[44px] px-4 py-2 rounded-xl bg-slate-900 dark:bg-blue-600 hover:bg-slate-800 dark:hover:bg-blue-500 text-white text-sm font-semibold inline-flex items-center gap-1 cursor-pointer"
                >
                  <span>Next</span>
                  <ChevronRight className="w-4 h-4" aria-hidden="true" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmSubmitOpen(true)}
                  className="min-h-[44px] px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold inline-flex items-center gap-1 cursor-pointer"
                >
                  <span>Finish</span>
                  <ChevronRight className="w-4 h-4" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>
        </div>

        <aside className="hidden lg:block lg:col-span-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131C31] p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Question Palette
            </h3>
            <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
              {answeredCount}/{questions.length} done
            </span>
          </div>
          {renderPalette()}
        </aside>
      </div>

      {paletteOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex items-end bg-black/50 backdrop-blur-sm"
          onClick={() => setPaletteOpen(false)}
        >
          <div
            className="w-full rounded-t-3xl bg-white dark:bg-[#131C31] border-t border-slate-200 dark:border-slate-800 p-5 pb-8 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-10 h-1.5 bg-slate-300 dark:bg-slate-700 rounded-full mx-auto" />
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                Question Palette ({questions.length} Qs)
              </h3>
              <button
                type="button"
                onClick={() => setPaletteOpen(false)}
                aria-label="Close palette"
                className="min-h-[40px] min-w-[40px] rounded-lg flex items-center justify-center text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {renderPalette()}
          </div>
        </div>
      )}

      {confirmSubmitOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
          onClick={() => setConfirmSubmitOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="submit-dialog-title"
            className="w-full max-w-md rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131C31] p-6 space-y-5 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-500/15 text-blue-700 dark:text-blue-400 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5" aria-hidden="true" />
              </div>
              <div>
                <h3
                  id="submit-dialog-title"
                  className="text-lg font-semibold text-slate-900 dark:text-slate-50"
                >
                  Submit Mock Test?
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                  You still have{' '}
                  <span className="font-mono tabular-nums">{formatTimeHMS(remainingSeconds)}</span>{' '}
                  remaining.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 text-center text-xs">
              <div className="rounded-xl bg-slate-50 dark:bg-slate-900/60 p-3">
                <div className="font-mono text-lg font-bold tabular-nums text-blue-700 dark:text-blue-400">
                  {answeredCount}
                </div>
                <div className="text-slate-500 dark:text-slate-400">Answered</div>
              </div>
              <div className="rounded-xl bg-slate-50 dark:bg-slate-900/60 p-3">
                <div className="font-mono text-lg font-bold tabular-nums text-slate-700 dark:text-slate-300">
                  {unansweredCount}
                </div>
                <div className="text-slate-500 dark:text-slate-400">Unanswered</div>
              </div>
              <div className="rounded-xl bg-slate-50 dark:bg-slate-900/60 p-3">
                <div className="font-mono text-lg font-bold tabular-nums text-amber-700 dark:text-amber-300">
                  {markedCount}
                </div>
                <div className="text-slate-500 dark:text-slate-400">Marked</div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setConfirmSubmitOpen(false)}
                className="min-h-[42px] px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
              >
                Continue Test
              </button>
              <button
                type="button"
                onClick={() => finishExam(false)}
                className="min-h-[42px] px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold cursor-pointer"
              >
                Submit & View Score
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
