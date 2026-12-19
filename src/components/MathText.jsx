import React from 'react';
import katex from 'katex';

function renderKatex(tex, displayMode) {
  try {
    return katex.renderToString(tex, {
      displayMode,
      throwOnError: false,
      strict: false,
    });
  } catch {
    return tex;
  }
}

/**
 * Renders text with inline $...$, display $$...$$, and inline `code` spans.
 */
export default function MathText({ text, className = '' }) {
  if (!text) return null;
  const str = String(text);

  // Split on $$...$$, $...$, `...`, or **...**
  const tokenRegex = /(\$\$[\s\S]+?\$\$|\$[^$\n]+?\$|`[^`\n]+?`|\*\*[^*\n]+?\*\*)/g;
  const parts = str.split(tokenRegex);

  return (
    <span className={className}>
      {parts.map((part, idx) => {
        if (!part) return null;
        if (part.startsWith('$$') && part.endsWith('$$')) {
          const math = part.slice(2, -2);
          return (
            <span
              key={idx}
              className="block my-2"
              dangerouslySetInnerHTML={{ __html: renderKatex(math, true) }}
            />
          );
        }
        if (part.startsWith('$') && part.endsWith('$')) {
          const math = part.slice(1, -1);
          return (
            <span
              key={idx}
              dangerouslySetInnerHTML={{ __html: renderKatex(math, false) }}
            />
          );
        }
        if (part.startsWith('`') && part.endsWith('`')) {
          return (
            <code
              key={idx}
              className="px-1.5 py-0.5 mx-0.5 rounded text-[0.9em] font-mono bg-slate-200/80 dark:bg-slate-800 text-indigo-700 dark:text-indigo-300"
            >
              {part.slice(1, -1)}
            </code>
          );
        }
        if (part.startsWith('**') && part.endsWith('**')) {
          return (
            <strong key={idx} className="font-semibold text-slate-900 dark:text-white">
              {part.slice(2, -2)}
            </strong>
          );
        }
        return <React.Fragment key={idx}>{part}</React.Fragment>;
      })}
    </span>
  );
}
