import React, { useState } from 'react';
import {
  Bookmark,
  ChevronDown,
  ChevronUp,
  Trash2,
  ArrowRight,
} from 'lucide-react';
import { BookmarkItem, BookmarkKind } from '../types';
import { ExplanationBox } from './ExplanationBox';

interface BookmarksViewProps {
  bookmarks: BookmarkItem[];
  onRemoveBookmark: (id: string) => void;
  onExploreSubjects: () => void;
}

type FilterType = 'all' | BookmarkKind;

export const BookmarksView: React.FC<BookmarksViewProps> = ({
  bookmarks,
  onRemoveBookmark,
  onExploreSubjects,
}) => {
  const [filter, setFilter] = useState<FilterType>('all');
  const [revealedIds, setRevealedIds] = useState<string[]>([]);

  const counts = {
    all: bookmarks.length,
    question: bookmarks.filter((b) => b.kind === 'question').length,
    note: bookmarks.filter((b) => b.kind === 'note').length,
    formula: bookmarks.filter((b) => b.kind === 'formula').length,
  };

  const filtered = filter === 'all' ? bookmarks : bookmarks.filter((b) => b.kind === filter);

  const toggleReveal = (id: string) => {
    setRevealedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
            Saved Bookmarks
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 mt-1">
            Quick revision deck for your saved math formulas, Mizoram history dates, and tricky questions.
          </p>
        </div>

        {/* Interactive Filter Tabs */}
        <div
          role="tablist"
          aria-label="Filter bookmarks"
          className="inline-flex p-1 rounded-xl bg-slate-200/70 dark:bg-slate-800/80 overflow-x-auto max-w-full self-start sm:self-auto"
        >
          {(
            [
              { id: 'all', label: `All (${counts.all})` },
              { id: 'question', label: `Questions (${counts.question})` },
              { id: 'note', label: `Notes (${counts.note})` },
              { id: 'formula', label: `Formulas (${counts.formula})` },
            ] as { id: FilterType; label: string }[]
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={filter === tab.id}
              onClick={() => setFilter(tab.id)}
              className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 tabular-nums ${
                filter === tab.id
                  ? 'bg-white dark:bg-[#131C31] text-slate-900 dark:text-slate-50 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131C31] p-10 sm:p-14 text-center space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-amber-50 dark:bg-amber-500/15 text-amber-700 dark:text-amber-300 flex items-center justify-center mx-auto">
            <Bookmark className="w-6 h-6" aria-hidden="true" />
          </div>
          <div className="max-w-sm mx-auto space-y-1.5">
            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-50">
              {filter === 'all' ? 'No saved items yet' : `No saved ${filter}s yet`}
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              Tap the bookmark icon on any formula sheet, history note, or practice question to keep it
              here for rapid last-minute revision.
            </p>
          </div>
          <button
            type="button"
            onClick={onExploreSubjects}
            className="min-h-[44px] px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
          >
            <span>Browse Subjects</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((item) => {
            const isRevealed = revealedIds.includes(item.id);
            const kindLabel =
              item.kind === 'formula'
                ? 'Formula Sheet'
                : item.kind === 'note'
                ? 'Study Note'
                : 'Question';

            return (
              <article
                key={item.id}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131C31] p-5 sm:p-6 space-y-4"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <span>{item.subjectName}</span>
                      <span aria-hidden="true">·</span>
                      <span>{kindLabel}</span>
                    </div>
                    <h3 className="text-base sm:text-lg font-semibold text-slate-900 dark:text-slate-50 leading-snug">
                      {item.title}
                    </h3>
                  </div>

                  <button
                    type="button"
                    onClick={() => onRemoveBookmark(item.id)}
                    aria-label="Remove bookmark"
                    className="min-h-[42px] min-w-[42px] rounded-xl border border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:border-rose-200 dark:hover:border-rose-500/40 flex items-center justify-center shrink-0 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                {/* Formula display */}
                {item.kind === 'formula' && item.formulas && (
                  <ul className="space-y-2">
                    {item.formulas.map((f, idx) => (
                      <li
                        key={idx}
                        className="rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200/70 dark:border-slate-800 px-4 py-2.5 font-mono text-sm text-blue-800 dark:text-blue-300"
                      >
                        {f}
                      </li>
                    ))}
                  </ul>
                )}

                {/* Note display */}
                {item.kind === 'note' && (
                  <div className="rounded-xl bg-slate-50/80 dark:bg-slate-900/50 border border-slate-200/70 dark:border-slate-800 p-4 text-sm leading-relaxed text-slate-700 dark:text-slate-200 whitespace-pre-line">
                    {item.content}
                  </div>
                )}

                {/* Question active-recall display */}
                {item.kind === 'question' && (
                  <div className="space-y-3">
                    {item.options && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm text-slate-700 dark:text-slate-300">
                        {item.options.map((opt) => (
                          <div
                            key={opt}
                            className={`px-3.5 py-2.5 rounded-xl border ${
                              isRevealed && opt === item.answer
                                ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-500/15 text-emerald-900 dark:text-emerald-100 font-semibold'
                                : 'border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/30'
                            }`}
                          >
                            {opt}
                          </div>
                        ))}
                      </div>
                    )}

                    <button
                      type="button"
                      onClick={() => toggleReveal(item.id)}
                      className="min-h-[40px] px-4 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs sm:text-sm font-semibold text-blue-700 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-500/10 inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      {isRevealed ? (
                        <>
                          <ChevronUp className="w-4 h-4" aria-hidden="true" />
                          <span>Hide Answer & Explanation</span>
                        </>
                      ) : (
                        <>
                          <ChevronDown className="w-4 h-4" aria-hidden="true" />
                          <span>Reveal Answer & Explanation</span>
                        </>
                      )}
                    </button>

                    {isRevealed && item.answer && item.explanation && (
                      <ExplanationBox
                        explanation={item.explanation}
                        answer={item.answer}
                        compact
                      />
                    )}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
