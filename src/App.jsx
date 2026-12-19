import React, { useState, useEffect } from 'react';
import { Menu } from 'lucide-react';
import { CHAPTERS, LAB_MANUAL } from './data/chapters';
import { loadState, saveState, resetAllProgress } from './utils/storage';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import ChapterView from './components/ChapterView';
import QuizEngine from './components/QuizEngine';
import LabManualView from './components/LabManualView';
import SearchAndReviewView from './components/SearchAndReviewView';

export default function App() {
  const [state, setState] = useState(() => loadState());
  const [view, setView] = useState({ type: 'dashboard' });
  const [quizSession, setQuizSession] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    saveState(state);
    const root = document.documentElement;
    if (state.theme === 'dark') root.classList.add('dark');
    else root.classList.remove('dark');
  }, [state]);

  const handleToggleTheme = () => {
    setState((prev) => ({
      ...prev,
      theme: prev.theme === 'dark' ? 'light' : 'dark',
    }));
  };

  const handleToggleBookmark = (qId) => {
    setState((prev) => {
      const exists = prev.bookmarks.includes(qId);
      return {
        ...prev,
        bookmarks: exists
          ? prev.bookmarks.filter((id) => id !== qId)
          : [...prev.bookmarks, qId],
      };
    });
  };

  const handleRecordAnswer = (qId, correct, userAnswer) => {
    setState((prev) => ({
      ...prev,
      answers: {
        ...prev.answers,
        [qId]: { correct, userAnswer, timestamp: Date.now() },
      },
    }));
  };

  const handleRecordExam = (examRecord) => {
    setState((prev) => ({
      ...prev,
      examHistory: [examRecord, ...prev.examHistory].slice(0, 50),
    }));
  };

  const handleResetProgress = () => {
    const next = resetAllProgress();
    setState(next);
  };

  const handleStartQuiz = (session) => {
    setQuizSession(session);
    setView({ type: 'quiz', chapterId: session.chapterId });
  };

  const activeChapter =
    view.chapterId && CHAPTERS.find((c) => c.id === view.chapterId);

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors">
      <Sidebar
        chapters={CHAPTERS}
        activeView={view}
        onNavigate={(nextView) => {
          setQuizSession(null);
          setView(nextView);
        }}
        state={state}
        onToggleTheme={handleToggleTheme}
        onResetProgress={handleResetProgress}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0">
        {/* Mobile Header */}
        <header className="lg:hidden sticky top-0 z-30 flex items-center justify-between px-4 py-3 border-b border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md">
          <button
            onClick={() => setSidebarOpen(true)}
            className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200"
            aria-label="Open menu"
          >
            <Menu className="w-5 h-5" />
          </button>
          <span className="font-bold text-sm">CG Exit Exam Prep</span>
          <div className="w-9" />
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {view.type === 'dashboard' && (
            <Dashboard
              chapters={CHAPTERS}
              labManual={LAB_MANUAL}
              state={state}
              onNavigate={setView}
              onStartQuiz={handleStartQuiz}
            />
          )}

          {view.type === 'chapter' && activeChapter && (
            <ChapterView
              key={`${activeChapter.id}-${view.tab}`}
              chapter={activeChapter}
              initialTab={view.tab || 'notes'}
              state={state}
              onNavigate={setView}
              onStartQuiz={handleStartQuiz}
            />
          )}

          {view.type === 'quiz' && quizSession && (
            <QuizEngine
              session={quizSession}
              bookmarks={state.bookmarks}
              onToggleBookmark={handleToggleBookmark}
              onRecordAnswer={handleRecordAnswer}
              onRecordExam={handleRecordExam}
              onExit={() => {
                setQuizSession(null);
                if (activeChapter) {
                  setView({ type: 'chapter', chapterId: activeChapter.id, tab: 'quiz' });
                } else {
                  setView({ type: 'dashboard' });
                }
              }}
            />
          )}

          {view.type === 'lab' && (
            <LabManualView labManual={LAB_MANUAL} onNavigate={setView} />
          )}

          {view.type === 'search' && (
            <SearchAndReviewView
              key={view.tab || 'search'}
              chapters={CHAPTERS}
              initialTab={view.tab || 'search'}
              state={state}
              onToggleBookmark={handleToggleBookmark}
              onStartQuiz={handleStartQuiz}
              onNavigate={setView}
            />
          )}
        </main>
      </div>
    </div>
  );
}
