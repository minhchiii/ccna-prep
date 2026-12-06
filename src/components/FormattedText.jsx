import React from "react";

/**
 * Render inline **bold** and `code` tokens cleanly without HTML injection.
 */
function renderInlineTokens(line, keyPrefix) {
  const parts = [];
  const tokenRegex = /(\*\*[^*]+\*\*|`[^`]+`)/g;
  let lastIndex = 0;
  let match;
  let idx = 0;

  while ((match = tokenRegex.exec(line)) !== null) {
    if (match.index > lastIndex) {
      parts.push(line.slice(lastIndex, match.index));
    }
    const token = match[0];
    if (token.startsWith("**") && token.endsWith("**")) {
      parts.push(
        <strong key={`${keyPrefix}-b-${idx++}`} className="font-semibold text-slate-950 dark:text-white">
          {token.slice(2, -2)}
        </strong>
      );
    } else if (token.startsWith("`") && token.endsWith("`")) {
      parts.push(
        <code
          key={`${keyPrefix}-c-${idx++}`}
          className="rounded bg-slate-200/80 px-1 py-0.5 font-mono text-[0.88em] text-[#004a7c] dark:bg-slate-800 dark:text-sky-300"
        >
          {token.slice(1, -1)}
        </code>
      );
    }
    lastIndex = match.index + token.length;
  }

  if (lastIndex < line.length) {
    parts.push(line.slice(lastIndex));
  }
  return parts.length > 0 ? parts : line;
}

/**
 * Render multi-paragraph Boson ExSim-style explanations with bullet lists,
 * inline **bold** emphasis, and `CLI/code` formatting.
 */
export default function FormattedText({ text, className = "" }) {
  if (!text) return null;

  const blocks = String(text)
    .split(/\n{2,}/)
    .map((b) => b.trim())
    .filter(Boolean);

  return (
    <div className={`space-y-2 ${className}`}>
      {blocks.map((block, bIdx) => {
        const lines = block.split("\n").map((l) => l.trimEnd()).filter(Boolean);
        return (
          <div key={bIdx} className="space-y-1.5">
            {lines.map((line, lIdx) => {
              const trimmed = line.trim();
              const isBullet = trimmed.startsWith("•") || trimmed.startsWith("- ");
              if (isBullet) {
                const marker = trimmed.startsWith("•") ? "•" : "•";
                const content = trimmed.replace(/^(?:•|-)\s*/, "");
                return (
                  <div key={lIdx} className="flex items-start gap-2 pl-1">
                    <span className="mt-0.5 shrink-0 font-bold text-[#004a7c] dark:text-sky-400">
                      {marker}
                    </span>
                    <span className="flex-1 leading-relaxed">
                      {renderInlineTokens(content, `${bIdx}-${lIdx}`)}
                    </span>
                  </div>
                );
              }
              return (
                <p key={lIdx} className="leading-relaxed">
                  {renderInlineTokens(trimmed, `${bIdx}-${lIdx}`)}
                </p>
              );
            })}
          </div>
        );
      })}
    </div>
  );
}
