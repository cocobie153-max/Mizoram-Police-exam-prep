import React from 'react';
import { Award, CheckCircle2, ClipboardList, Clock, ShieldCheck, Target, X } from 'lucide-react';
import { EXAM_DATA, OFFICIAL_SYLLABUS_BREAKDOWN, SELECTION_STAGES } from '../data/examData';
import { SubjectId } from '../types';

interface SyllabusModalProps {
  open: boolean;
  onClose: () => void;
  onOpenSubject: (id: SubjectId) => void;
}

export const SyllabusModal: React.FC<SyllabusModalProps> = ({ open, onClose, onOpenSubject }) => {
  if (!open) return null;

  const { exam_info } = EXAM_DATA;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 bg-black/55 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="syllabus-modal-title"
        className="w-full max-w-3xl max-h-[88vh] flex flex-col rounded-t-3xl sm:rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131C31] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 sm:px-7 py-4 sm:py-5 border-b border-slate-200 dark:border-slate-800 flex items-start justify-between gap-4 shrink-0">
          <div>
            <p className="text-xs font-medium text-blue-700 dark:text-blue-400">
              Mizoram Police Constable (UB) · HSLC Standard
            </p>
            <h2
              id="syllabus-modal-title"
              className="text-lg sm:text-xl font-bold text-slate-900 dark:text-slate-50 mt-0.5"
            >
              Official Syllabus & Exam Pattern
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close syllabus"
            className="min-h-[42px] min-w-[42px] rounded-xl border border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center justify-center shrink-0 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="overflow-y-auto p-5 sm:p-7 space-y-7">
          {/* Written Exam Quick Facts */}
          <section className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800 p-3.5">
              <div className="text-xs text-slate-500 dark:text-slate-400 inline-flex items-center gap-1">
                <ClipboardList className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Questions</span>
              </div>
              <div className="font-mono text-lg font-bold tabular-nums text-slate-900 dark:text-slate-50 mt-1">
                {exam_info.total_questions} MCQs
              </div>
            </div>
            <div className="rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800 p-3.5">
              <div className="text-xs text-slate-500 dark:text-slate-400 inline-flex items-center gap-1">
                <Award className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Total Marks</span>
              </div>
              <div className="font-mono text-lg font-bold tabular-nums text-slate-900 dark:text-slate-50 mt-1">
                {exam_info.total_marks}
              </div>
            </div>
            <div className="rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800 p-3.5">
              <div className="text-xs text-slate-500 dark:text-slate-400 inline-flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Duration</span>
              </div>
              <div className="font-mono text-lg font-bold tabular-nums text-slate-900 dark:text-slate-50 mt-1">
                {exam_info.duration_minutes} min
              </div>
            </div>
            <div className="rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800 p-3.5">
              <div className="text-xs text-slate-500 dark:text-slate-400 inline-flex items-center gap-1">
                <Target className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Qualifying</span>
              </div>
              <div className="font-mono text-lg font-bold tabular-nums text-blue-700 dark:text-blue-400 mt-1">
                120 (40%)
              </div>
            </div>
          </section>

          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" aria-hidden="true" />
            <span>3 marks per correct answer · Negative marking: <strong>None</strong>.</span>
          </p>

          {/* Subject-Wise Syllabus Breakdown */}
          <section className="space-y-3">
            <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Complete Written Syllabus (5 Subjects)
            </h3>
            <div className="space-y-3">
              {OFFICIAL_SYLLABUS_BREAKDOWN.map((sub, idx) => (
                <div
                  key={sub.subjectId}
                  className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/40 p-4 space-y-2.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h4 className="text-sm sm:text-base font-semibold text-slate-900 dark:text-slate-100">
                      0{idx + 1}. {sub.name}
                    </h4>
                    <div className="flex items-center gap-3">
                      <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                        {sub.questions} Qs · {sub.marks} Marks
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onOpenSubject(sub.subjectId);
                        }}
                        className="text-xs font-semibold text-blue-700 dark:text-blue-400 hover:underline cursor-pointer"
                      >
                        Study →
                      </button>
                    </div>
                  </div>
                  <ul className="space-y-1 text-xs sm:text-sm text-slate-600 dark:text-slate-300 list-disc list-inside leading-relaxed">
                    {sub.topics.map((topic) => (
                      <li key={topic}>{topic}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>

          {/* PET & Interview Quick Reference */}
          <section className="space-y-3">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-blue-700 dark:text-blue-400 shrink-0" aria-hidden="true" />
              <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                Selection Stages: PET, Written & Interview (50 Marks)
              </h3>
            </div>
            <div className="divide-y divide-slate-200 dark:divide-slate-800 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
              {SELECTION_STAGES.map((item) => (
                <div
                  key={item.stage}
                  className="p-4 bg-white dark:bg-slate-900/30 flex flex-col sm:flex-row sm:items-start justify-between gap-2 sm:gap-4"
                >
                  <div className="space-y-1 flex-1">
                    <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {item.stage}
                    </div>
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                      {item.details}
                    </p>
                  </div>
                  <span className="font-mono text-xs font-semibold text-blue-700 dark:text-blue-400 shrink-0 tabular-nums sm:pt-0.5">
                    {item.marks}
                  </span>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Footer */}
        <div className="px-5 sm:px-7 py-3.5 border-t border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/40 flex items-center justify-end shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[42px] px-5 py-2 rounded-xl bg-slate-900 dark:bg-blue-600 hover:bg-slate-800 dark:hover:bg-blue-500 text-white text-sm font-semibold cursor-pointer"
          >
            Close Syllabus
          </button>
        </div>
      </div>
    </div>
  );
};
