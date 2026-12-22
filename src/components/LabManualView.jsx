import React, { useState } from "react";
import { Terminal, Copy, Check, BookOpen, ArrowLeft } from "lucide-react";

export default function LabManualView({ labManual, onNavigate }) {
  const [copiedId, setCopiedId] = useState(null);
  const [filterChapter, setFilterChapter] = useState("all");

  const copyCode = (id, text) => {
    navigator.clipboard?.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  const experiments =
    filterChapter === "all"
      ? labManual.experiments
      : labManual.experiments.filter(
          (e) => String(e.chapterLink) === filterChapter,
        );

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
          <div className="text-xs font-bold uppercase tracking-wider text-cyan-600 dark:text-cyan-400">
            Practical Reference · {labManual.sourceFile}
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">
            {labManual.title}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            {labManual.overview}
          </p>
        </div>

        <select
          value={filterChapter}
          onChange={(e) => setFilterChapter(e.target.value)}
          className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-700 dark:text-slate-200"
        >
          <option value="all">All 12 Experiments</option>
          <option value="1">Linked to Ch. 1 (Fonts/Setup)</option>
          <option value="2">Linked to Ch. 2 (2D Transforms)</option>
          <option value="3">Linked to Ch. 3 (Rasterization/Curves)</option>
          <option value="4">Linked to Ch. 4 (3D/Animation)</option>
        </select>
      </div>

      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-5 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
            <Terminal className="w-4 h-4 text-cyan-500" />
            Standard C / graphics.h Program Structure
          </div>
          <button
            onClick={() => copyCode("setup", labManual.setupCode)}
            className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-cyan-500"
          >
            {copiedId === "setup" ? (
              <Check className="w-3.5 h-3.5" />
            ) : (
              <Copy className="w-3.5 h-3.5" />
            )}
            {copiedId === "setup" ? "Copied" : "Copy"}
          </button>
        </div>
        <pre className="p-4 rounded-xl bg-slate-950 text-slate-100 text-xs font-mono overflow-x-auto leading-relaxed">
          {labManual.setupCode}
        </pre>
      </div>

      {/* Experiments Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {experiments.map((exp) => (
          <div
            key={exp.number}
            className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-5 flex flex-col justify-between space-y-4"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-cyan-600 dark:text-cyan-400">
                  Experiment {exp.number}
                </span>
                <button
                  onClick={() =>
                    onNavigate({
                      type: "chapter",
                      chapterId: `chapter${exp.chapterLink}`,
                      tab: "notes",
                    })
                  }
                  className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-500/20"
                >
                  <BookOpen className="w-3 h-3" />
                  Ch. {exp.chapterLink} Theory
                </button>
              </div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                {exp.title}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                <strong className="text-slate-700 dark:text-slate-300">
                  Aim:
                </strong>{" "}
                {exp.aim}
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                {exp.keyIdea}
              </p>
            </div>

            <div className="relative">
              <button
                onClick={() => copyCode(`exp-${exp.number}`, exp.snippet)}
                className="absolute top-2.5 right-2.5 p-1.5 rounded-lg bg-slate-800/80 text-slate-300 hover:text-white"
                title="Copy snippet"
              >
                {copiedId === `exp-${exp.number}` ? (
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
              </button>
              <pre className="p-3.5 rounded-xl bg-slate-950 text-cyan-100 text-xs font-mono overflow-x-auto leading-relaxed">
                {exp.snippet}
              </pre>
            </div>
          </div>
        ))}
      </div>

      {/* graphics.h Reference */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-5">
        <h2 className="text-base font-bold text-slate-900 dark:text-white mb-3">
          Essential <code className="font-mono text-cyan-500">graphics.h</code>{" "}
          Functions
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {labManual.functions.map((fn, idx) => (
            <div
              key={idx}
              className="p-3 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60"
            >
              <div className="font-mono text-xs font-bold text-cyan-600 dark:text-cyan-400">
                {fn.name}
              </div>
              <div className="text-xs text-slate-600 dark:text-slate-300 mt-1">
                {fn.desc}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
