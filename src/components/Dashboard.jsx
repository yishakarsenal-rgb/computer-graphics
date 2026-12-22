import React from "react";
import {
  CheckCircle2,
  Target,
  Bookmark,
  AlertTriangle,
  Play,
  BookOpen,
  Terminal,
  Trophy,
  ArrowRight,
  Sparkles,
} from "lucide-react";
import { getChapterStats, getGlobalStats } from "../utils/storage";

export default function Dashboard({
  chapters,
  labManual,
  state,
  onNavigate,
  onStartQuiz,
}) {
  const global = getGlobalStats(chapters, state);

  const launchMixedMockExam = () => {
    const selected = chapters.flatMap((ch) => {
      const shuffled = [...ch.questions].sort(() => Math.random() - 0.5);
      return shuffled.slice(0, 10);
    });
    onStartQuiz({
      title: "Full Exit Exam Simulation (50 Questions)",
      subtitle: "10 questions from each of Chapters 1–5",
      chapterId: "mixed",
      mode: "exam",
      questions: selected,
      timeLimitSec: 50 * 60,
    });
  };

  const launchWeakReview = () => {
    const missedOrBookmarked = chapters
      .flatMap((ch) => ch.questions)
      .filter((q) => {
        const rec = state.answers[q.id];
        return state.bookmarks.includes(q.id) || (rec && !rec.correct);
      });
    if (missedOrBookmarked.length === 0) return;
    onStartQuiz({
      title: "Review: Bookmarked & Missed Questions",
      subtitle: `${missedOrBookmarked.length} questions targeted for review`,
      chapterId: "review",
      mode: "practice",
      questions: missedOrBookmarked,
    });
  };

  const masteryBadge = (mastery) => {
    switch (mastery) {
      case "Mastered":
        return "bg-emerald-500/15 text-emerald-500 border-emerald-500/30";
      case "Proficient":
        return "bg-cyan-500/15 text-cyan-500 border-cyan-500/30";
      case "Developing":
        return "bg-amber-500/15 text-amber-500 border-amber-500/30";
      case "Needs Review":
        return "bg-rose-500/15 text-rose-500 border-rose-500/30";
      default:
        return "bg-slate-500/15 text-slate-400 border-slate-500/20";
    }
  };

  return (
    <div className="space-y-8">
      {/* Hero Banner */}
      <div className="relative overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-gradient-to-br from-indigo-600/15 via-slate-900/5 to-cyan-500/10 dark:from-indigo-950/60 dark:via-slate-900 dark:to-cyan-950/40 p-6 sm:p-8">
        <div className="max-w-3xl space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-indigo-500/15 text-indigo-600 dark:text-indigo-300 border border-indigo-500/20">
            <Sparkles className="w-3.5 h-3.5" />
            Computer Graphics Exit Exam Prep
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Master Graphics Systems, Math, Rasterization, OpenGL &amp; Lighting
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
            500 exam-grade questions grounded directly in your Chapters 1–5
            lecture notes plus the 12-experiment Lab Manual. Practice with
            step-by-step worked solutions or test yourself under timed exam
            conditions.
          </p>
          <div className="pt-2 flex flex-wrap gap-3">
            <button
              onClick={launchMixedMockExam}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold shadow-md shadow-indigo-500/20 transition-all"
            >
              <Play className="w-4 h-4" />
              Start 50-Q Mock Exit Exam
            </button>
            {(global.bookmarkCount > 0 || global.missedCount > 0) && (
              <button
                onClick={launchWeakReview}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white/80 dark:bg-slate-800/80 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 text-sm font-semibold transition-all"
              >
                <Bookmark className="w-4 h-4 text-amber-500" />
                Review Flagged ({global.bookmarkCount + global.missedCount})
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Global Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-5">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs font-medium">
            <span>Questions Answered</span>
            <CheckCircle2 className="w-4 h-4 text-indigo-500" />
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">
            {global.totalAnswered}{" "}
            <span className="text-sm font-normal text-slate-400">
              / {global.totalQuestions}
            </span>
          </div>
          <div className="mt-2 h-1.5 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
            <div
              className="h-full bg-indigo-500 rounded-full transition-all"
              style={{
                width: `${Math.round((global.totalAnswered / global.totalQuestions) * 100)}%`,
              }}
            />
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-5">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs font-medium">
            <span>Overall Accuracy</span>
            <Target className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">
            {global.totalAnswered > 0 ? `${global.overallAccuracy}%` : "—"}
          </div>
          <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {global.totalCorrect} correct · {global.missedCount} missed
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-5">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs font-medium">
            <span>Bookmarked Questions</span>
            <Bookmark className="w-4 h-4 text-amber-500" />
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">
            {global.bookmarkCount}
          </div>
          <button
            onClick={() => onNavigate({ type: "search", tab: "bookmarks" })}
            className="mt-1 text-xs text-indigo-600 dark:text-indigo-400 hover:underline font-medium"
          >
            Open Review Queue →
          </button>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-5">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs font-medium">
            <span>Weak Areas (&lt;75%)</span>
            <AlertTriangle className="w-4 h-4 text-rose-500" />
          </div>
          {global.weakTopics.length === 0 ? (
            <div className="mt-2 text-xs text-slate-500 dark:text-slate-400">
              {global.totalAnswered === 0
                ? "Answer questions to detect weak topics."
                : "No weak topics detected yet! Keep it up."}
            </div>
          ) : (
            <ul className="mt-2 space-y-1">
              {global.weakTopics.slice(0, 3).map((t, i) => (
                <li
                  key={i}
                  className="flex items-center justify-between text-xs text-slate-700 dark:text-slate-300"
                >
                  <span className="truncate pr-2">
                    Ch.{t.chapter} {t.topic}
                  </span>
                  <span className="font-mono text-rose-500 font-semibold">
                    {t.accuracy}%
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Chapter Cards */}
      <div>
        <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-4">
          Chapters 1–5 &amp; Lab Manual
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {chapters.map((ch) => {
            const stats = getChapterStats(ch, state);
            return (
              <div
                key={ch.id}
                className="group flex flex-col justify-between rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-5 hover:border-indigo-500/50 transition-all"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                      Chapter {ch.number}
                    </span>
                    <span
                      className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${masteryBadge(
                        stats.mastery,
                      )}`}
                    >
                      {stats.mastery}
                    </span>
                  </div>
                  <h3 className="mt-2 text-base font-bold text-slate-900 dark:text-white">
                    {ch.title}
                  </h3>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
                    {ch.subtitle}
                  </p>

                  {/* Progress Bar */}
                  <div className="mt-4 space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-500 dark:text-slate-400">
                        Progress ({stats.answered}/{stats.total})
                      </span>
                      <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">
                        {stats.completionPct}%
                      </span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-indigo-500 to-cyan-500 rounded-full transition-all"
                        style={{ width: `${stats.completionPct}%` }}
                      />
                    </div>
                  </div>

                  <div className="mt-3 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                    <span>
                      Accuracy:{" "}
                      <strong className="text-slate-800 dark:text-slate-200">
                        {stats.answered > 0 ? `${stats.accuracyPct}%` : "—"}
                      </strong>
                    </span>
                    <span className="flex items-center gap-1">
                      <Trophy className="w-3.5 h-3.5 text-amber-500" />
                      Best:{" "}
                      <strong className="text-slate-800 dark:text-slate-200">
                        {stats.bestScore !== null ? `${stats.bestScore}%` : "—"}
                      </strong>
                    </span>
                  </div>
                </div>

                <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center gap-2">
                  <button
                    onClick={() =>
                      onNavigate({
                        type: "chapter",
                        chapterId: ch.id,
                        tab: "notes",
                      })
                    }
                    className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 transition-colors"
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    Notes &amp; Formulas
                  </button>
                  <button
                    onClick={() =>
                      onNavigate({
                        type: "chapter",
                        chapterId: ch.id,
                        tab: "quiz",
                      })
                    }
                    className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white transition-colors"
                  >
                    Quiz (100)
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}

          {/* Lab Manual Card */}
          <div className="flex flex-col justify-between rounded-2xl border border-slate-200 dark:border-slate-800 bg-gradient-to-br from-slate-50 to-cyan-50/40 dark:from-slate-900/90 dark:to-cyan-950/20 p-5 hover:border-cyan-500/50 transition-all">
            <div>
              <div className="flex items-start justify-between gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-cyan-600 dark:text-cyan-400">
                  Practical Lab
                </span>
                <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full border bg-cyan-500/15 text-cyan-600 dark:text-cyan-400 border-cyan-500/30">
                  {labManual.experiments.length} Experiments
                </span>
              </div>
              <h3 className="mt-2 text-base font-bold text-slate-900 dark:text-white">
                {labManual.title}
              </h3>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                {labManual.subtitle}
              </p>
              <p className="mt-3 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                Includes C / <code className="font-mono">graphics.h</code>{" "}
                implementations for DDA, Bresenham, Midpoint Circle, Ellipse,
                2D/3D Transforms, Flood Fill, Bézier Curves, and Keyframe
                Animation.
              </p>
            </div>
            <div className="mt-5 pt-4 border-t border-slate-200/70 dark:border-slate-800">
              <button
                onClick={() => onNavigate({ type: "lab" })}
                className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold bg-cyan-600 hover:bg-cyan-500 text-white transition-colors"
              >
                <Terminal className="w-3.5 h-3.5" />
                Open Lab Manual Reference
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
