import React from 'react';
import { Bookmark, Check, Calendar, Trash2 } from 'lucide-react';
import { StudyNote, SubjectId } from '../types';

interface StructuredNoteProps {
  domId?: string;
  note: StudyNote;
  noteId: string;
  subjectId: SubjectId;
  subjectName: string;
  isRead: boolean;
  isBookmarked: boolean;
  isCustom?: boolean;
  nextLabel?: string;
  onNextChapter?: () => void;
  onToggleRead: () => void;
  onToggleBookmark: () => void;
  onDelete?: () => void;
}

const KEY_FACT_PATTERN =
  /(\b\d{1,2}(?:st|nd|rd|th)\s+(?:Jan|Feb|Mar|Apr|May|June|July|Aug|Sept?|Oct|Nov|Dec)[a-z]*\s+\d{4}\b|\b(?:18|19|20)\d{2}\b|\bPart\s+[IVX]+\b|\bArticles?\s+\d+(?:\s+to\s+\d+)?\b|\b\d+\s+years?\b|\b53rd\s+Amendment\s+Act,?\s*\d{4}\b|\bCtrl\s*\+\s*[A-Z]\b|\bEJOTY\b)/gi;

function highlightKeyFacts(text: string): React.ReactNode[] {
  const parts = text.split(KEY_FACT_PATTERN);
  return parts.map((part, idx) => {
    if (KEY_FACT_PATTERN.test(part)) {
      KEY_FACT_PATTERN.lastIndex = 0;
      return (
        <mark
          key={idx}
          className="bg-amber-100/90 dark:bg-amber-500/20 text-amber-950 dark:text-amber-200 px-1 py-0.5 rounded font-medium font-mono text-[13px] tabular-nums"
        >
          {part}
        </mark>
      );
    }
    KEY_FACT_PATTERN.lastIndex = 0;
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

export const StructuredNote: React.FC<StructuredNoteProps> = ({
  domId,
  note,
  subjectId,
  isRead,
  isBookmarked,
  isCustom = false,
  nextLabel = 'Next Chapter →',
  onNextChapter,
  onToggleRead,
  onToggleBookmark,
  onDelete,
}) => {
  const lines = note.content
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);

  const isTimelineNote =
    subjectId === 'gk_history' && lines.some((l) => /^•\s*\d{4}|^•\s*\d{1,2}(?:st|nd|rd|th)/i.test(l));

  return (
    <article
      id={domId}
      className="scroll-mt-20 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131C31] overflow-hidden transition-colors"
    >
      <div className="p-5 sm:p-6">
        <div className="flex items-start justify-between gap-4 mb-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mb-1">
              {isTimelineNote && <Calendar className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />}
              <span>{isTimelineNote ? 'Key Dates & Timeline' : 'Chapter Study Note'}</span>
              {isCustom && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-blue-700 dark:text-blue-400 font-medium">
                    Saved · Infinity
                  </span>
                </>
              )}
              {isRead && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-emerald-700 dark:text-emerald-400 font-medium inline-flex items-center gap-1">
                    <Check className="w-3 h-3" aria-hidden="true" />
                    Read
                  </span>
                </>
              )}
            </div>
            <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-50 leading-snug">
              {note.chapter}
            </h3>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {isCustom && onDelete && (
              <button
                type="button"
                onClick={onDelete}
                aria-label="Delete generated note"
                title="Remove generated chapter"
                className="min-h-[44px] min-w-[44px] rounded-xl border border-slate-200 dark:border-slate-700 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:border-rose-200 dark:hover:border-rose-500/40 flex items-center justify-center transition-colors cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
            <button
              type="button"
              onClick={onToggleBookmark}
              aria-label={isBookmarked ? 'Remove bookmark' : 'Bookmark note'}
              className={`min-h-[44px] min-w-[44px] rounded-xl border flex items-center justify-center shrink-0 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                isBookmarked
                  ? 'border-amber-300 dark:border-amber-500/40 bg-amber-50 dark:bg-amber-500/15 text-amber-700 dark:text-amber-300'
                  : 'border-slate-200 dark:border-slate-700 bg-transparent text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              <Bookmark className="w-4 h-4" fill={isBookmarked ? 'currentColor' : 'none'} />
            </button>
          </div>
        </div>

        <ul className="divide-y divide-slate-100 dark:divide-slate-800/80">
          {lines.map((rawLine, index) => {
            const isSubLine = !rawLine.startsWith('•');
            const cleanLine = rawLine.replace(/^•\s*/, '');
            const colonIndex = cleanLine.indexOf(':');
            const hasPair = !isSubLine && colonIndex > 0 && colonIndex < 38;

            if (isSubLine) {
              return (
                <li
                  key={index}
                  className="py-2 pl-4 text-sm font-mono text-slate-700 dark:text-slate-200 bg-slate-50/70 dark:bg-slate-800/40 rounded-lg my-1"
                >
                  {highlightKeyFacts(cleanLine)}
                </li>
              );
            }

            if (hasPair) {
              const label = cleanLine.slice(0, colonIndex).trim();
              const value = cleanLine.slice(colonIndex + 1).trim();
              const isDateLabel = /\d{4}|Jan|Feb|June|Nov/i.test(label);

              return (
                <li
                  key={index}
                  className="py-3 first:pt-1 last:pb-1 flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-4"
                >
                  <span
                    className={`shrink-0 text-sm font-semibold tabular-nums ${
                      isDateLabel
                        ? 'font-mono text-blue-700 dark:text-blue-400 sm:w-36'
                        : 'text-slate-900 dark:text-slate-100 sm:w-52'
                    }`}
                  >
                    {label}
                  </span>
                  <span className="text-sm sm:text-[15px] leading-relaxed text-slate-700 dark:text-slate-300 flex-1">
                    {highlightKeyFacts(value)}
                  </span>
                </li>
              );
            }

            return (
              <li
                key={index}
                className="py-3 first:pt-1 last:pb-1 flex items-start gap-2.5 text-sm sm:text-[15px] leading-relaxed text-slate-700 dark:text-slate-300"
              >
                <span className="text-blue-600 dark:text-blue-400 font-semibold select-none mt-0.5">
                  —
                </span>
                <span>{highlightKeyFacts(cleanLine)}</span>
              </li>
            );
          })}
        </ul>
      </div>

      <div className="px-5 sm:px-6 py-3 border-t border-slate-100 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/40 flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-3">
          <span className="text-xs text-slate-500 dark:text-slate-400">
            {lines.filter((l) => l.startsWith('•')).length} key facts
          </span>
          <button
            type="button"
            onClick={onToggleRead}
            className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
              isRead
                ? 'bg-emerald-600/10 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300 hover:bg-emerald-600/20'
                : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700'
            }`}
          >
            <Check className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{isRead ? 'Marked as Read' : 'Mark as Read'}</span>
          </button>
        </div>

        {onNextChapter && (
          <button
            type="button"
            onClick={onNextChapter}
            className="min-h-[38px] px-3.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold inline-flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <span>{nextLabel}</span>
          </button>
        )}
      </div>
    </article>
  );
};
