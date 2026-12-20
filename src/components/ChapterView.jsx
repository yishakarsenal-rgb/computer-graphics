import React, { useState } from "react";
import katex from "katex";
import {
  BookOpen,
  Play,
  Clock,
  Bookmark,
  CheckCircle2,
  ListChecks,
  Calculator,
  HelpCircle,
  Shuffle,
  ArrowLeft,
} from "lucide-react";
import MathText from "./MathText";
import { getChapterStats } from "../utils/storage";

export default function ChapterView({
  chapter,
  initialTab = "notes",
  state,
  onNavigate,
  onStartQuiz,
}) {
  const [tab, setTab] = useState(initialTab);
  const [selectedType, setSelectedType] = useState("all");
  const [selectedMode, setSelectedMode] = useState("practice");
  const [shuffle, setShuffle] = useState(false);

  const stats = getChapterStats(chapter, state);

  const typeCounts = {
    all: chapter.questions.length,
    tf: chapter.questions.filter((q) => q.type === "tf").length,
    mcq: chapter.questions.filter((q) => q.type === "mcq").length,
    fill: chapter.questions.filter((q) => q.type === "fill").length,
    calc: chapter.questions.filter((q) => q.type === "calc").length,
  };

  const typeTabs = [
    {
      id: "all",
      label: "All Questions",
      count: typeCounts.all,
      icon: ListChecks,
    },
    {
      id: "tf",
      label: "True / False",
      count: typeCounts.tf,
      icon: CheckCircle2,
    },
    {
      id: "mcq",
      label: "Multiple Choice",
      count: typeCounts.mcq,
      icon: HelpCircle,
    },
    {
      id: "fill",
      label: "Fill in the Blank",
      count: typeCounts.fill,
      icon: BookOpen,
    },
    {
      id: "calc",
      label: "Calculations",
      count: typeCounts.calc,
      icon: Calculator,
    },
  ];

  const getFilteredQuestions = () => {
    let list =
      selectedType === "all"
        ? [...chapter.questions]
        : chapter.questions.filter((q) => q.type === selectedType);

    if (selectedMode === "review") {
      list = list.filter((q) => {
        const rec = state.answers[q.id];
        return state.bookmarks.includes(q.id) || (rec && !rec.correct);
      });
    }

    if (shuffle) {
      list = [...list].sort(() => Math.random() - 0.5);
    }
    return list;
  };

  const filteredQuestions = getFilteredQuestions();

  const handleLaunch = () => {
    if (filteredQuestions.length === 0) return;
    const typeLabel =
      typeTabs.find((t) => t.id === selectedType)?.label || "Questions";
    onStartQuiz({
      title: `Chapter ${chapter.number}: ${typeLabel}`,
      subtitle: chapter.title,
      chapterId: chapter.id,
      mode: selectedMode === "exam" ? "exam" : "practice",
      questions: filteredQuestions,
      timeLimitSec:
        selectedMode === "exam"
          ? Math.max(300, filteredQuestions.length * 60)
          : null,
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
          <div className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
            Chapter {chapter.number} · {chapter.sourceFile}
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">
            {chapter.title}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            {chapter.subtitle}
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <div className="text-right hidden sm:block">
            <div className="text-xs text-slate-500 dark:text-slate-400">
              Mastery
            </div>
            <div className="text-sm font-bold text-slate-900 dark:text-white">
              {stats.answered}/{stats.total} ({stats.completionPct}%)
            </div>
          </div>
          <div className="inline-flex rounded-xl p-1 bg-slate-200/70 dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700">
            <button
              onClick={() => setTab("notes")}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                tab === "notes"
                  ? "bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-xs"
                  : "text-slate-600 dark:text-slate-300"
              }`}
            >
              Notes &amp; Formulas
            </button>
            <button
              onClick={() => setTab("quiz")}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                tab === "quiz"
                  ? "bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-xs"
                  : "text-slate-600 dark:text-slate-300"
              }`}
            >
              Quiz Launcher (100)
            </button>
          </div>
        </div>
      </div>

      {/* Tab Content */}
      {tab === "notes" ? (
        <div className="space-y-6">
          {/* Overview */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-6">
            <h2 className="text-base font-bold text-slate-900 dark:text-white mb-2">
              Chapter Overview
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {chapter.summary.overview}
            </p>
          </div>

          {/* Key Formulas */}
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white mb-3">
              Key Formulas &amp; Equations
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {chapter.summary.formulas.map((f, idx) => (
                <div
                  key={idx}
                  className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-5"
                >
                  <div className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                    {f.name}
                  </div>
                  <div
                    className="my-3 overflow-x-auto text-slate-900 dark:text-slate-100"
                    dangerouslySetInnerHTML={{
                      __html: katex.renderToString(f.latex, {
                        displayMode: true,
                        throwOnError: false,
                        strict: false,
                      }),
                    }}
                  />
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                    {f.description}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Structured Summary Sections */}
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white mb-3">
              Summary Notes
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {chapter.summary.sections.map((sec, idx) => (
                <div
                  key={idx}
                  className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-5 space-y-2.5"
                >
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    {sec.title}
                  </h3>
                  <ul className="space-y-2">
                    {sec.points.map((pt, pIdx) => (
                      <li
                        key={pIdx}
                        className="flex items-start gap-2 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed"
                      >
                        <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-indigo-500 shrink-0" />
                        <MathText text={pt} />
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>

          <div className="flex justify-end">
            <button
              onClick={() => setTab("quiz")}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold shadow-md shadow-indigo-500/20"
            >
              <Play className="w-4 h-4" />
              Practice Chapter {chapter.number} Questions
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Type Filter */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-6 space-y-5">
            <div>
              <h2 className="text-sm font-bold text-slate-900 dark:text-white mb-3">
                1. Select Question Category
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
                {typeTabs.map((t) => {
                  const Icon = t.icon;
                  const active = selectedType === t.id;
                  return (
                    <button
                      key={t.id}
                      onClick={() => setSelectedType(t.id)}
                      className={`flex flex-col items-start p-3 rounded-xl border text-left transition-all ${
                        active
                          ? "border-indigo-500 bg-indigo-500/10 text-indigo-600 dark:text-indigo-300"
                          : "border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 text-slate-700 dark:text-slate-300"
                      }`}
                    >
                      <div className="flex items-center justify-between w-full mb-1">
                        <Icon className="w-4 h-4" />
                        <span className="text-xs font-mono font-bold">
                          {t.count}
                        </span>
                      </div>
                      <span className="text-xs font-semibold">{t.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Mode Selection */}
            <div>
              <h2 className="text-sm font-bold text-slate-900 dark:text-white mb-3">
                2. Select Study Mode
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <button
                  onClick={() => setSelectedMode("practice")}
                  className={`p-4 rounded-xl border text-left transition-all ${
                    selectedMode === "practice"
                      ? "border-indigo-500 bg-indigo-500/10"
                      : "border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700"
                  }`}
                >
                  <div className="flex items-center gap-2 font-semibold text-sm text-slate-900 dark:text-white">
                    <Play className="w-4 h-4 text-indigo-500" />
                    Practice Mode
                  </div>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    Instant feedback after every question with expandable
                    step-by-step solutions.
                  </p>
                </button>

                <button
                  onClick={() => setSelectedMode("exam")}
                  className={`p-4 rounded-xl border text-left transition-all ${
                    selectedMode === "exam"
                      ? "border-indigo-500 bg-indigo-500/10"
                      : "border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700"
                  }`}
                >
                  <div className="flex items-center gap-2 font-semibold text-sm text-slate-900 dark:text-white">
                    <Clock className="w-4 h-4 text-cyan-500" />
                    Exam Mode (Timed)
                  </div>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    Timed mock test with no hints until submission, followed by
                    a full review sheet.
                  </p>
                </button>

                <button
                  onClick={() => setSelectedMode("review")}
                  className={`p-4 rounded-xl border text-left transition-all ${
                    selectedMode === "review"
                      ? "border-indigo-500 bg-indigo-500/10"
                      : "border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700"
                  }`}
                >
                  <div className="flex items-center gap-2 font-semibold text-sm text-slate-900 dark:text-white">
                    <Bookmark className="w-4 h-4 text-amber-500" />
                    Review Mode
                  </div>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    Focus only on bookmarked or previously missed questions in
                    this category.
                  </p>
                </button>
              </div>
            </div>

            {/* Footer Action */}
            <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-600 dark:text-slate-300 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={shuffle}
                  onChange={(e) => setShuffle(e.target.checked)}
                  className="rounded border-slate-400 text-indigo-600 focus:ring-indigo-500"
                />
                <Shuffle className="w-3.5 h-3.5" />
                Shuffle question order
              </label>

              <button
                onClick={handleLaunch}
                disabled={filteredQuestions.length === 0}
                className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 disabled:cursor-not-allowed text-white text-sm font-semibold shadow-md shadow-indigo-500/20 transition-all"
              >
                <Play className="w-4 h-4" />
                Start {selectedMode === "exam" ? "Timed Exam" : "Quiz"} (
                {filteredQuestions.length} Questions)
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
