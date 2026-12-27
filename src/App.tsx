import { useCallback, useMemo, useState } from 'react';
import {
  BookOpen,
  Bookmark,
  ClipboardCheck,
  Home,
  Moon,
  Sun,
} from 'lucide-react';
import { getMergedSubjects } from './data/examData';
import { useStudyStore } from './hooks/useStudyStore';
import { AppView, SubjectId } from './types';
import { DashboardView } from './components/DashboardView';
import { SubjectsView } from './components/SubjectsView';
import { SubjectDetailView } from './components/SubjectDetailView';
import { MockTestView } from './components/MockTestView';
import { BookmarksView } from './components/BookmarksView';
import { PWAInstallButton } from './components/PWAInstallButton';
import { OfflineIndicator } from './components/OfflineIndicator';

function getInitialView(): AppView {
  try {
    const param = new URLSearchParams(window.location.search).get('view');
    if (param === 'mock' || param === 'subjects' || param === 'bookmarks' || param === 'home') {
      return param;
    }
  } catch {
    // Ignore URL parsing errors
  }
  return 'home';
}

export default function App() {
  const store = useStudyStore();
  const [view, setView] = useState<AppView>(() => getInitialView());
  const [activeSubjectId, setActiveSubjectId] = useState<SubjectId>('gk_history');
  const [subjectInitialTab, setSubjectInitialTab] = useState<'study' | 'practice'>('study');
  const [isExamRunning, setIsExamRunning] = useState(false);

  const mergedSubjects = useMemo(
    () =>
      getMergedSubjects(store.customNotes, store.customFormulas, store.customQuestions),
    [store.customNotes, store.customFormulas, store.customQuestions]
  );

  const navigate = useCallback((nextView: AppView) => {
    setView(nextView);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const openSubject = useCallback((id: SubjectId, initialTab: 'study' | 'practice' = 'study') => {
    setActiveSubjectId(id);
    setSubjectInitialTab(initialTab);
    setView('subject-detail');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const activeSubject =
    mergedSubjects.find((s) => s.id === activeSubjectId) ?? mergedSubjects[0];

  const navItems: { id: AppView; label: string; icon: typeof Home }[] = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'subjects', label: 'Subjects', icon: BookOpen },
    { id: 'mock', label: 'Mock Test', icon: ClipboardCheck },
    { id: 'bookmarks', label: 'Saved', icon: Bookmark },
  ];

  const isNavActive = (id: AppView) =>
    view === id || (id === 'subjects' && view === 'subject-detail');

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F6F9] text-slate-900 dark:bg-[#0B1120] dark:text-slate-100 transition-colors">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 h-12 lg:h-16 bg-white/90 dark:bg-[#0B1120]/90 backdrop-blur-md border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-6xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={() => navigate('home')}
            className="text-base lg:text-lg font-bold tracking-tight text-slate-900 dark:text-slate-50 whitespace-nowrap shrink-0 cursor-pointer font-display"
          >
            Mizoram Police Prep
          </button>

          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-6 text-sm font-medium"
          >
            {navItems.map((item) => {
              const active = isNavActive(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigate(item.id)}
                  className={`py-1 whitespace-nowrap shrink-0 cursor-pointer transition-colors border-b-2 ${
                    active
                      ? 'text-blue-700 dark:text-blue-400 border-blue-600 dark:border-blue-400 font-semibold'
                      : 'text-slate-600 dark:text-slate-400 border-transparent hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  {item.label}
                  {item.id === 'bookmarks' && store.bookmarks.length > 0
                    ? ` (${store.bookmarks.length})`
                    : ''}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <PWAInstallButton />
            <button
              type="button"
              onClick={store.toggleDarkMode}
              aria-label={store.darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
              title={store.darkMode ? 'Light mode' : 'Dark mode'}
              className="min-h-[38px] min-w-[38px] lg:min-h-[40px] lg:px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 inline-flex items-center justify-center gap-2 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              {store.darkMode ? (
                <>
                  <Sun className="w-4 h-4 text-amber-400" aria-hidden="true" />
                  <span className="hidden lg:inline">Light</span>
                </>
              ) : (
                <>
                  <Moon className="w-4 h-4 text-slate-600" aria-hidden="true" />
                  <span className="hidden lg:inline">Dark</span>
                </>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main
        className={`flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 pt-5 sm:pt-8 ${
          isExamRunning ? 'pb-12' : 'pb-24 md:pb-14'
        }`}
      >
        {view === 'home' && (
          <DashboardView
            subjects={mergedSubjects}
            readNotes={store.readNotes}
            reviewedFormulas={store.reviewedFormulas}
            practicedQuestions={store.practicedQuestions}
            bookmarksCount={store.bookmarks.length}
            mockHistory={store.mockHistory}
            onOpenSubject={(id) => openSubject(id, 'study')}
            onStartMock={() => navigate('mock')}
            onOpenSubjects={() => navigate('subjects')}
            onOpenBookmarks={() => navigate('bookmarks')}
          />
        )}

        {view === 'subjects' && (
          <SubjectsView
            subjects={mergedSubjects}
            readNotes={store.readNotes}
            reviewedFormulas={store.reviewedFormulas}
            practicedQuestions={store.practicedQuestions}
            onOpenSubject={openSubject}
          />
        )}

        {view === 'subject-detail' && (
          <SubjectDetailView
            subject={activeSubject}
            initialTab={subjectInitialTab}
            readNotes={store.readNotes}
            reviewedFormulas={store.reviewedFormulas}
            practicedQuestions={store.practicedQuestions}
            isBookmarked={store.isBookmarked}
            onToggleBookmark={store.toggleBookmark}
            onToggleNoteRead={store.toggleNoteRead}
            onToggleFormulaReviewed={store.toggleFormulaReviewed}
            onRecordAnswer={store.recordPracticeAnswer}
            onResetPractice={store.resetSubjectPractice}
            onAddCustomNote={store.addCustomNote}
            onDeleteCustomNote={store.deleteCustomNote}
            onAddCustomFormula={store.addCustomFormula}
            onDeleteCustomFormula={store.deleteCustomFormula}
            onAddCustomQuestions={store.addCustomQuestions}
            onDeleteCustomQuestion={store.deleteCustomQuestion}
            onBack={() => navigate('subjects')}
            onStartMock={() => navigate('mock')}
          />
        )}

        {view === 'mock' && (
          <MockTestView
            subjects={mergedSubjects}
            mockHistory={store.mockHistory}
            isBookmarked={store.isBookmarked}
            onToggleBookmark={store.toggleBookmark}
            onSaveResult={store.addMockResult}
            onExitActiveExamChange={setIsExamRunning}
          />
        )}

        {view === 'bookmarks' && (
          <BookmarksView
            bookmarks={store.bookmarks}
            onRemoveBookmark={store.removeBookmark}
            onExploreSubjects={() => navigate('subjects')}
          />
        )}
      </main>

      <footer className="hidden md:block border-t border-slate-200 dark:border-slate-800 bg-white/60 dark:bg-[#0B1120]">
        <div className="max-w-6xl mx-auto px-6 py-5 flex items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
          <span>Mizoram Police Constable (UB) Written Exam Preparation</span>
          <span>Offline syllabus, bookmarks & Infinity chapters saved on this device</span>
        </div>
      </footer>

      {!isExamRunning && (
        <nav
          aria-label="Mobile navigation"
          className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-[#0B1120]/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 pb-safe"
        >
          <div className="grid grid-cols-4 h-[58px]">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = isNavActive(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigate(item.id)}
                  aria-current={active ? 'page' : undefined}
                  className={`flex flex-col items-center justify-center gap-0.5 cursor-pointer transition-colors relative min-h-[44px] ${
                    active
                      ? 'text-blue-700 dark:text-blue-400'
                      : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  <Icon
                    className="w-5 h-5"
                    strokeWidth={active ? 2.4 : 1.9}
                    aria-hidden="true"
                  />
                  <span className="text-[11px] font-medium leading-none tracking-tight">
                    {item.label}
                  </span>
                </button>
              );
            })}
          </div>
        </nav>
      )}

      <OfflineIndicator />
    </div>
  );
}
