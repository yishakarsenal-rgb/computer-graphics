import React, { useState, useEffect, useCallback } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  CheckCircle2,
  XCircle,
  Clock,
  ChevronDown,
  ChevronUp,
  Flag,
  RotateCcw,
} from "lucide-react";
import MathText from "./MathText";
import { checkQuestionAnswer } from "../utils/answerChecker";

export default function QuizEngine({
  session,
  bookmarks,
  onToggleBookmark,
  onRecordAnswer,
  onRecordExam,
  onExit,
}) {
  const { title, subtitle, chapterId, mode, questions, timeLimitSec } = session;
  const isExam = mode === "exam";

  const [currentIdx, setCurrentIdx] = useState(0);
  const [responses, setResponses] = useState({}); // { [qId]: userAnswer }
  const [checked, setChecked] = useState({}); // { [qId]: boolean } (Practice mode)
  const [showSteps, setShowSteps] = useState({}); // { [qId]: boolean }
  const [examSubmitted, setExamSubmitted] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(timeLimitSec || 0);
  const [elapsedSec, setElapsedSec] = useState(0);

  const q = questions[currentIdx];

  useEffect(() => {
    if (!isExam || examSubmitted) return;
    const timer = setInterval(() => {
      setElapsedSec((e) => e + 1);
      if (timeLimitSec) {
        setSecondsLeft((prev) => {
          if (prev <= 1) {
            clearInterval(timer);
            return 0;
          }
          return prev - 1;
        });
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [isExam, examSubmitted, timeLimitSec]);

  const submitExam = useCallback(() => {
    if (examSubmitted) return;
    let score = 0;
    questions.forEach((item) => {
      const userAns = responses[item.id];
      const ok = checkQuestionAnswer(item, userAns);
      if (ok) score++;
      if (userAns !== undefined && userAns !== "") {
        onRecordAnswer(item.id, ok, userAns);
      }
    });
    const pct = Math.round((score / questions.length) * 100);
    onRecordExam({
      id: `exam-${Date.now()}`,
      label: title,
      chapterId,
      score,
      total: questions.length,
      percentage: pct,
      timeSpentSec: elapsedSec,
      date: new Date().toISOString(),
    });
    setExamSubmitted(true);
  }, [
    examSubmitted,
    questions,
    responses,
    onRecordAnswer,
    onRecordExam,
    title,
    chapterId,
    elapsedSec,
  ]);

  useEffect(() => {
    if (isExam && timeLimitSec && secondsLeft === 0 && !examSubmitted) {
      submitExam();
    }
  }, [isExam, timeLimitSec, secondsLeft, examSubmitted, submitExam]);

  const handleSelectOption = (val) => {
    if (isExam && examSubmitted) return;
    if (!isExam && checked[q.id]) return;
    setResponses((prev) => ({ ...prev, [q.id]: val }));

    if (!isExam && (q.type === "tf" || q.type === "mcq")) {
      const ok = checkQuestionAnswer(q, val);
      setChecked((prev) => ({ ...prev, [q.id]: true }));
      onRecordAnswer(q.id, ok, val);
    }
  };

  const handleCheckText = () => {
    if (!q) return;
    const val = responses[q.id];
    if (val === undefined || String(val).trim() === "") return;
    const ok = checkQuestionAnswer(q, val);
    setChecked((prev) => ({ ...prev, [q.id]: true }));
    onRecordAnswer(q.id, ok, val);
  };

  useEffect(() => {
    const onKey = (e) => {
      if (examSubmitted) return;
      const tag = document.activeElement?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") {
        if (e.key === "Enter" && !isExam && !checked[q?.id]) {
          e.preventDefault();
          handleCheckText();
        }
        return;
      }
      if (e.key === "ArrowRight") {
        setCurrentIdx((i) => Math.min(questions.length - 1, i + 1));
      } else if (e.key === "ArrowLeft") {
        setCurrentIdx((i) => Math.max(0, i - 1));
      } else if (q?.type === "mcq" && ["1", "2", "3", "4"].includes(e.key)) {
        handleSelectOption(Number(e.key) - 1);
      } else if (
        q?.type === "tf" &&
        (e.key.toLowerCase() === "t" || e.key.toLowerCase() === "f")
      ) {
        handleSelectOption(e.key.toLowerCase() === "t");
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const formatTime = (sec) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  };

  if (!q) return null;

  if (isExam && examSubmitted) {
    let score = 0;
    questions.forEach((item) => {
      if (checkQuestionAnswer(item, responses[item.id])) score++;
    });
    const pct = Math.round((score / questions.length) * 100);

    return (
      <div className="space-y-6">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/80 p-6 sm:p-8 text-center space-y-4">
          <div className="text-xs font-bold uppercase tracking-wider text-indigo-500">
            Exam Completed
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
            {score} / {questions.length} ({pct}%)
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {title} · Time spent: {formatTime(elapsedSec)}
          </p>
          <div className="flex justify-center gap-3 pt-2">
            <button
              onClick={onExit}
              className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              Return to Chapter
            </button>
            <button
              onClick={() => {
                setResponses({});
                setChecked({});
                setExamSubmitted(false);
                setCurrentIdx(0);
                setElapsedSec(0);
                setSecondsLeft(timeLimitSec || 0);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold"
            >
              <RotateCcw className="w-4 h-4" />
              Retake Exam
            </button>
          </div>
        </div>

        <div className="space-y-4">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            Detailed Review Sheet
          </h2>
          {questions.map((item, idx) => {
            const userAns = responses[item.id];
            const ok = checkQuestionAnswer(item, userAns);
            const isBookmarked = bookmarks.includes(item.id);
            return (
              <div
                key={item.id}
                className={`rounded-2xl border p-5 space-y-3 ${
                  ok
                    ? "border-emerald-500/30 bg-emerald-500/5"
                    : "border-rose-500/30 bg-rose-500/5"
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2 text-xs font-semibold">
                    {ok ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                    ) : (
                      <XCircle className="w-4 h-4 text-rose-500" />
                    )}
                    <span className="text-slate-500 dark:text-slate-400">
                      Q{idx + 1} · {item.type.toUpperCase()} · {item.topic}
                    </span>
                  </div>
                  <button
                    onClick={() => onToggleBookmark(item.id)}
                    className={`p-1 rounded-lg ${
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

                <div className="text-xs space-y-1">
                  <div>
                    <span className="text-slate-500">Your answer: </span>
                    <span
                      className={
                        ok
                          ? "text-emerald-500 font-semibold"
                          : "text-rose-500 font-semibold"
                      }
                    >
                      {userAns === undefined || userAns === ""
                        ? "Unanswered"
                        : item.type === "mcq"
                          ? item.options[userAns]
                          : String(userAns)}
                    </span>
                  </div>
                  {!ok && (
                    <div>
                      <span className="text-slate-500">Correct answer: </span>
                      <span className="text-emerald-500 font-semibold">
                        {item.type === "mcq"
                          ? item.options[item.answer]
                          : String(item.answer)}
                      </span>
                    </div>
                  )}
                </div>

                <div className="text-xs text-slate-600 dark:text-slate-300 pt-2 border-t border-slate-200/50 dark:border-slate-800/70">
                  <MathText text={item.explanation} />
                </div>

                {item.steps && item.steps.length > 0 && (
                  <div className="bg-slate-100 dark:bg-slate-900/90 rounded-xl p-3 space-y-1">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-indigo-500">
                      Worked Solution
                    </div>
                    {item.steps.map((st, sIdx) => (
                      <div
                        key={sIdx}
                        className="text-xs text-slate-700 dark:text-slate-300"
                      >
                        <MathText text={st} />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  const userAns = responses[q.id];
  const isChecked = !isExam && Boolean(checked[q.id]);
  const isCorrect = isChecked ? checkQuestionAnswer(q, userAns) : false;
  const isBookmarked = bookmarks.includes(q.id);
  const typeLabel = {
    tf: "True / False",
    mcq: "Multiple Choice",
    fill: "Fill in the Blank",
    calc: "Calculation",
  }[q.type];

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            onClick={onExit}
            className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <h1 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
              {title}
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {subtitle}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {isExam && timeLimitSec && (
            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-600 dark:text-cyan-400 text-xs font-mono font-bold">
              <Clock className="w-3.5 h-3.5" />
              {formatTime(secondsLeft)}
            </div>
          )}
          <div className="text-xs font-mono font-semibold text-slate-500 dark:text-slate-400">
            {currentIdx + 1} / {questions.length}
          </div>
          {isExam && (
            <button
              onClick={submitExam}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold"
            >
              <Flag className="w-3.5 h-3.5" />
              Submit Exam
            </button>
          )}
        </div>
      </div>

      {/* Progress Bar */}
      <div className="h-1.5 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
        <div
          className="h-full bg-indigo-500 transition-all duration-300"
          style={{ width: `${((currentIdx + 1) / questions.length) * 100}%` }}
        />
      </div>

      {/* Question Card */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/80 p-6 sm:p-7 space-y-6">
        <div className="flex items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-500/15 text-indigo-600 dark:text-indigo-300">
              {typeLabel}
            </span>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
              {q.topic}
            </span>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-medium capitalize bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400">
              {q.difficulty}
            </span>
          </div>

          <button
            onClick={() => onToggleBookmark(q.id)}
            title="Bookmark question"
            className={`p-2 rounded-xl border transition-colors ${
              isBookmarked
                ? "border-amber-500/40 bg-amber-500/10 text-amber-500"
                : "border-slate-200 dark:border-slate-800 text-slate-400 hover:text-amber-500"
            }`}
          >
            <Bookmark
              className="w-4 h-4"
              fill={isBookmarked ? "currentColor" : "none"}
            />
          </button>
        </div>

        {/* Question Prompt */}
        <div className="text-base sm:text-lg font-medium text-slate-900 dark:text-white leading-relaxed">
          <MathText text={q.question} />
        </div>

        {/* Answer Input Area */}
        {q.type === "tf" && (
          <div className="grid grid-cols-2 gap-3">
            {[true, false].map((val) => {
              const selected = userAns === val;
              let style =
                "border-slate-200 dark:border-slate-700 hover:border-indigo-500/50 text-slate-800 dark:text-slate-200";
              if (isChecked) {
                if (val === q.answer) {
                  style =
                    "border-emerald-500 bg-emerald-500/15 text-emerald-500";
                } else if (selected && val !== q.answer) {
                  style = "border-rose-500 bg-rose-500/15 text-rose-500";
                }
              } else if (selected) {
                style =
                  "border-indigo-500 bg-indigo-500/15 text-indigo-600 dark:text-indigo-300";
              }
              return (
                <button
                  key={String(val)}
                  onClick={() => handleSelectOption(val)}
                  className={`p-4 rounded-xl border-2 font-semibold text-sm transition-all ${style}`}
                >
                  {val ? "True (T)" : "False (F)"}
                </button>
              );
            })}
          </div>
        )}

        {q.type === "mcq" && (
          <div className="space-y-2.5">
            {q.options.map((opt, idx) => {
              const letter = ["A", "B", "C", "D"][idx];
              const selected = userAns === idx;
              let style =
                "border-slate-200 dark:border-slate-800 hover:border-indigo-500/50 text-slate-800 dark:text-slate-200";
              if (isChecked) {
                if (idx === q.answer) {
                  style =
                    "border-emerald-500 bg-emerald-500/15 text-emerald-600 dark:text-emerald-300";
                } else if (selected && idx !== q.answer) {
                  style =
                    "border-rose-500 bg-rose-500/15 text-rose-600 dark:text-rose-300";
                }
              } else if (selected) {
                style =
                  "border-indigo-500 bg-indigo-500/15 text-indigo-600 dark:text-indigo-300";
              }
              return (
                <button
                  key={idx}
                  onClick={() => handleSelectOption(idx)}
                  className={`w-full flex items-start gap-3 p-3.5 rounded-xl border-2 text-left text-sm transition-all ${style}`}
                >
                  <span className="w-6 h-6 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-xs font-bold shrink-0">
                    {letter}
                  </span>
                  <span className="pt-0.5">
                    <MathText text={opt} />
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {(q.type === "fill" || q.type === "calc") && (
          <div className="flex flex-col sm:flex-row gap-2.5">
            <input
              type="text"
              value={userAns ?? ""}
              disabled={isChecked}
              onChange={(e) =>
                setResponses((prev) => ({ ...prev, [q.id]: e.target.value }))
              }
              placeholder={
                q.type === "calc"
                  ? "Enter final answer (e.g., 8.29 MB or (4, 5))"
                  : "Type your answer..."
              }
              className="flex-1 px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            {!isExam && !isChecked && (
              <button
                onClick={handleCheckText}
                className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold shrink-0"
              >
                Check Answer
              </button>
            )}
          </div>
        )}

        {/* Practice Feedback & Worked Solution */}
        {isChecked && (
          <div
            className={`rounded-xl border p-4 space-y-3 ${
              isCorrect
                ? "border-emerald-500/30 bg-emerald-500/10"
                : "border-rose-500/30 bg-rose-500/10"
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm font-bold">
                {isCorrect ? (
                  <>
                    <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                    <span className="text-emerald-600 dark:text-emerald-400">
                      Correct!
                    </span>
                  </>
                ) : (
                  <>
                    <XCircle className="w-5 h-5 text-rose-500" />
                    <span className="text-rose-600 dark:text-rose-400">
                      Incorrect — Answer:{" "}
                      {q.type === "mcq"
                        ? q.options[q.answer]
                        : String(q.answer)}
                    </span>
                  </>
                )}
              </div>

              {q.steps && q.steps.length > 0 && (
                <button
                  onClick={() =>
                    setShowSteps((prev) => ({ ...prev, [q.id]: !prev[q.id] }))
                  }
                  className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
                >
                  {showSteps[q.id] ? "Hide Steps" : "Show Worked Steps"}
                  {showSteps[q.id] ? (
                    <ChevronUp className="w-3.5 h-3.5" />
                  ) : (
                    <ChevronDown className="w-3.5 h-3.5" />
                  )}
                </button>
              )}
            </div>

            <div className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
              <MathText text={q.explanation} />
            </div>

            {q.steps && q.steps.length > 0 && showSteps[q.id] && (
              <div className="rounded-lg bg-white/80 dark:bg-slate-950/70 p-3.5 space-y-1.5 border border-slate-200 dark:border-slate-800">
                <div className="text-[11px] font-bold uppercase tracking-wider text-indigo-500">
                  Step-by-Step Worked Solution
                </div>
                {q.steps.map((st, sIdx) => (
                  <div
                    key={sIdx}
                    className="text-xs sm:text-sm text-slate-700 dark:text-slate-300"
                  >
                    <MathText text={st} />
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Navigation Footer */}
      <div className="flex items-center justify-between gap-4">
        <button
          onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
          disabled={currentIdx === 0}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-800 disabled:opacity-40 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          <ArrowLeft className="w-4 h-4" />
          Previous
        </button>

        <div className="hidden sm:block text-[11px] text-slate-400">
          Shortcuts: ←/→ navigate · 1–4 MCQ · T/F True/False · Enter check
        </div>

        <button
          onClick={() =>
            setCurrentIdx((i) => Math.min(questions.length - 1, i + 1))
          }
          disabled={currentIdx === questions.length - 1}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white text-sm font-semibold"
        >
          Next
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
