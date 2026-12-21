import React, { useState, useMemo } from "react";
import { Search, Bookmark, XCircle, Play, ArrowLeft } from "lucide-react";
import MathText from "./MathText";

export default function SearchAndReviewView({
  chapters,
  initialTab = "search",
  state,
  onToggleBookmark,
  onStartQuiz,
  onNavigate,
}) {
  const [tab, setTab] = useState(initialTab);
  const [query, setQuery] = useState("");
  const [filterChapter, setFilterChapter] = useState("all");

  const allQuestions = useMemo(
    () => chapters.flatMap((c) => c.questions),
    [chapters],
  );

  const searchResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allQuestions
      .filter((item) => {
        if (filterChapter !== "all" && String(item.chapter) !== filterChapter)
          return false;
        if (!q) return true;
        return (
          item.question.toLowerCase().includes(q) ||
          item.topic.toLowerCase().includes(q) ||
          item.explanation.toLowerCase().includes(q)
        );
      })
      .slice(0, 60);
  }, [allQuestions, query, filterChapter]);

  const bookmarkedList = useMemo(
    () => allQuestions.filter((q) => state.bookmarks.includes(q.id)),
    [allQuestions, state.bookmarks],
  );

  const missedList = useMemo(
    () =>
      allQuestions.filter((q) => {
        const rec = state.answers[q.id];
        return rec && !rec.correct;
      }),
    [allQuestions, state.answers],
  );

  const launchReview = (list, label) => {
    if (list.length === 0) return;
    onStartQuiz({
      title: label,
      subtitle: `${list.length} questions`,
      chapterId: "review",
      mode: "practice",
      questions: list,
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <button
            onClick={() => onNavigate({ type: "dashboard" })}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-indigo-500 mb-2"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Dashboard
          </button>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
            Search &amp; Review Queue
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Search across all 500 questions or drill your bookmarked and missed
            items.
          </p>
        </div>

        <div className="inline-flex rounded-xl p-1 bg-slate-200/70 dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700">
          <button
            onClick={() => setTab("search")}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold ${
              tab === "search"
                ? "bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-xs"
                : "text-slate-600 dark:text-slate-300"
            }`}
          >
            Search (500)
          </button>
          <button
            onClick={() => setTab("bookmarks")}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold ${
              tab === "bookmarks"
                ? "bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-xs"
                : "text-slate-600 dark:text-slate-300"
            }`}
          >
            Bookmarks &amp; Missed
          </button>
        </div>
      </div>

      {tab === "search" ? (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search keywords, formulas, topics (e.g., Bresenham, quaternion, Phong, framebuffer)..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <select
              value={filterChapter}
              onChange={(e) => setFilterChapter(e.target.value)}
              className="px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-700 dark:text-slate-200"
            >
              <option value="all">All Chapters</option>
              {chapters.map((c) => (
                <option key={c.id} value={String(c.number)}>
                  Chapter {c.number}: {c.title}
                </option>
              ))}
            </select>
          </div>

          <div className="text-xs text-slate-500 dark:text-slate-400">
            Showing {searchResults.length} matching questions
          </div>

          <div className="space-y-3">
            {searchResults.map((item) => {
              const isBookmarked = state.bookmarks.includes(item.id);
              return (
                <div
                  key={item.id}
                  className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-4 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-xs">
                      <span className="font-bold text-indigo-600 dark:text-indigo-400">
                        Ch. {item.chapter}
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-medium">
                        {item.type.toUpperCase()}
                      </span>
                      <span className="text-slate-500">{item.topic}</span>
                    </div>
                    <button
                      onClick={() => onToggleBookmark(item.id)}
                      className={`p-1.5 rounded-lg ${
                        isBookmarked
                          ? "text-amber-500"
                          : "text-slate-400 hover:text-amber-500"
                      }`}
                    >
                      <Bookmark
                        className="w-4 h-4"
                        fill={isBookmarked ? "currentColor" : "none"}
                      />
                    </button>
                  </div>
                  <div className="text-sm font-medium text-slate-900 dark:text-white">
                    <MathText text={item.question} />
                  </div>
                  <div className="text-xs text-emerald-600 dark:text-emerald-400 font-medium">
                    Answer:{" "}
                    {item.type === "mcq"
                      ? item.options[item.answer]
                      : String(item.answer)}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 font-bold text-sm text-slate-900 dark:text-white">
                <Bookmark className="w-4 h-4 text-amber-500" />
                Bookmarked ({bookmarkedList.length})
              </div>
              <button
                onClick={() =>
                  launchReview(bookmarkedList, "Bookmarked Questions Review")
                }
                disabled={bookmarkedList.length === 0}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white text-xs font-semibold"
              >
                <Play className="w-3.5 h-3.5" />
                Practice All
              </button>
            </div>
            {bookmarkedList.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                No bookmarked questions yet. Click the bookmark icon on any
                question during a quiz.
              </p>
            ) : (
              <div className="space-y-2.5 max-h-96 overflow-y-auto pr-1">
                {bookmarkedList.map((item) => (
                  <div
                    key={item.id}
                    className="p-3 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 text-xs space-y-1"
                  >
                    <div className="flex items-center justify-between text-slate-500">
                      <span>
                        Ch. {item.chapter} · {item.topic}
                      </span>
                      <button
                        onClick={() => onToggleBookmark(item.id)}
                        className="text-amber-500 hover:underline"
                      >
                        Remove
                      </button>
                    </div>
                    <div className="font-medium text-slate-800 dark:text-slate-200">
                      <MathText text={item.question} />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Missed */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 font-bold text-sm text-slate-900 dark:text-white">
                <XCircle className="w-4 h-4 text-rose-500" />
                Previously Missed ({missedList.length})
              </div>
              <button
                onClick={() =>
                  launchReview(missedList, "Missed Questions Review")
                }
                disabled={missedList.length === 0}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-500 disabled:opacity-40 text-white text-xs font-semibold"
              >
                <Play className="w-3.5 h-3.5" />
                Retry Missed
              </button>
            </div>
            {missedList.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                No missed questions recorded yet.
              </p>
            ) : (
              <div className="space-y-2.5 max-h-96 overflow-y-auto pr-1">
                {missedList.map((item) => (
                  <div
                    key={item.id}
                    className="p-3 rounded-xl border border-rose-500/20 bg-rose-500/5 text-xs space-y-1"
                  >
                    <div className="text-slate-500">
                      Ch. {item.chapter} · {item.topic}
                    </div>
                    <div className="font-medium text-slate-800 dark:text-slate-200">
                      <MathText text={item.question} />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
