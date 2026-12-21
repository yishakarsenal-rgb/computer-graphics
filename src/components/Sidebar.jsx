import React from "react";
import {
  LayoutDashboard,
  BookOpen,
  Terminal,
  Search,
  Bookmark,
  Sun,
  Moon,
  RotateCcw,
  GraduationCap,
  X,
} from "lucide-react";
import { getChapterStats } from "../utils/storage";

export default function Sidebar({
  chapters,
  activeView,
  onNavigate,
  state,
  onToggleTheme,
  onResetProgress,
  isOpen,
  onClose,
}) {
  const navBtn = (isActive) =>
    `w-full flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
      isActive
        ? "bg-indigo-600 text-white shadow-sm shadow-indigo-500/20"
        : "text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800/80"
    }`;

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-xs lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`fixed top-0 left-0 z-50 h-screen w-72 flex flex-col border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/95 backdrop-blur-md transition-transform duration-200 lg:translate-x-0 lg:static lg:shrink-0 ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between px-4 py-4 border-b border-slate-200 dark:border-slate-800">
          <button
            onClick={() => {
              onNavigate({ type: "dashboard" });
              onClose();
            }}
            className="flex items-center gap-3 text-left"
          >
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-cyan-500 flex items-center justify-center text-white shadow-md shadow-indigo-500/25">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div>
              <div className="font-bold text-sm tracking-tight text-slate-900 dark:text-white">
                CG Exit Exam Prep
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                500 Questions · Ch 1–5 + Lab
              </div>
            </div>
          </button>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 lg:hidden"
            aria-label="Close sidebar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Nav Links */}
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
          <div className="space-y-1">
            <button
              onClick={() => {
                onNavigate({ type: "dashboard" });
                onClose();
              }}
              className={navBtn(activeView.type === "dashboard")}
            >
              <span className="flex items-center gap-2.5">
                <LayoutDashboard className="w-4 h-4" />
                Dashboard
              </span>
            </button>

            <button
              onClick={() => {
                onNavigate({ type: "search", tab: "search" });
                onClose();
              }}
              className={navBtn(
                activeView.type === "search" && activeView.tab !== "bookmarks",
              )}
            >
              <span className="flex items-center gap-2.5">
                <Search className="w-4 h-4" />
                Search Bank
              </span>
            </button>

            <button
              onClick={() => {
                onNavigate({ type: "search", tab: "bookmarks" });
                onClose();
              }}
              className={navBtn(
                activeView.type === "search" && activeView.tab === "bookmarks",
              )}
            >
              <span className="flex items-center gap-2.5">
                <Bookmark className="w-4 h-4" />
                Bookmarks &amp; Missed
              </span>
              {state.bookmarks.length > 0 && (
                <span
                  className={`text-xs px-2 py-0.5 rounded-full font-semibold ${
                    activeView.type === "search" &&
                    activeView.tab === "bookmarks"
                      ? "bg-white/20 text-white"
                      : "bg-amber-500/15 text-amber-600 dark:text-amber-400"
                  }`}
                >
                  {state.bookmarks.length}
                </span>
              )}
            </button>
          </div>

          {/* Chapters */}
          <div>
            <div className="px-3 mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              Course Chapters
            </div>
            <div className="space-y-1">
              {chapters.map((ch) => {
                const stats = getChapterStats(ch, state);
                const isActive =
                  (activeView.type === "chapter" ||
                    activeView.type === "quiz") &&
                  activeView.chapterId === ch.id;
                return (
                  <button
                    key={ch.id}
                    onClick={() => {
                      onNavigate({
                        type: "chapter",
                        chapterId: ch.id,
                        tab: "notes",
                      });
                      onClose();
                    }}
                    className={navBtn(isActive)}
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <BookOpen className="w-4 h-4 shrink-0" />
                      <span className="truncate">
                        Ch {ch.number}: {ch.title}
                      </span>
                    </span>
                    <span
                      className={`text-[11px] font-mono px-1.5 py-0.5 rounded-md shrink-0 ${
                        isActive
                          ? "bg-white/20 text-white"
                          : "bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400"
                      }`}
                    >
                      {stats.completionPct}%
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Lab Manual */}
          <div>
            <div className="px-3 mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              Practical Reference
            </div>
            <button
              onClick={() => {
                onNavigate({ type: "lab" });
                onClose();
              }}
              className={navBtn(activeView.type === "lab")}
            >
              <span className="flex items-center gap-2.5">
                <Terminal className="w-4 h-4" />
                Lab Manual (C / BGI)
              </span>
            </button>
          </div>
        </nav>

        {/* Footer Controls */}
        <div className="p-3 border-t border-slate-200 dark:border-slate-800 flex items-center gap-2">
          <button
            onClick={onToggleTheme}
            className="flex-1 flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-xs font-medium border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 transition-colors"
          >
            {state.theme === "dark" ? (
              <>
                <Sun className="w-3.5 h-3.5 text-amber-400" /> Light Mode
              </>
            ) : (
              <>
                <Moon className="w-3.5 h-3.5 text-indigo-500" /> Dark Mode
              </>
            )}
          </button>

          <button
            onClick={() => {
              if (
                window.confirm(
                  "Reset all quiz progress, bookmarks, and exam history?",
                )
              ) {
                onResetProgress();
              }
            }}
            title="Reset all progress"
            className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-rose-500/10 hover:border-rose-500/30 hover:text-rose-500 text-slate-500 dark:text-slate-400 transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </aside>
    </>
  );
}
