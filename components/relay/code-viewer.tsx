import type { ReactNode } from "react";

import { CODE } from "@/components/relay/mock-data";

const KEYWORDS = new Set([
  "and",
  "as",
  "assert",
  "async",
  "await",
  "break",
  "class",
  "continue",
  "def",
  "del",
  "elif",
  "else",
  "except",
  "finally",
  "for",
  "from",
  "global",
  "if",
  "import",
  "in",
  "is",
  "lambda",
  "nonlocal",
  "not",
  "or",
  "pass",
  "raise",
  "return",
  "try",
  "while",
  "with",
  "yield",
  "False",
  "None",
  "True",
]);

const TOKEN = /("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|#[^\n]*|\b\d+(?:\.\d+)?\b|\b[A-Za-z_]\w*\b)/g;

function tokenKind(token: string, before: string): string {
  if (token.startsWith("#")) return "cmt";
  if (token.startsWith('"') || token.startsWith("'")) return "str";
  if (/^\d/.test(token)) return "num";
  if (KEYWORDS.has(token)) return "kw";
  if (/(^|\s)def\s$/.test(before)) return "fn";
  return "pl";
}

/** A small Python highlighter: strings, comments, keywords, numbers, and the name after `def`. */
function highlight(line: string): ReactNode {
  if (line.trimStart().startsWith('"""')) {
    return <span className="rs-tok-str">{line}</span>;
  }
  const parts: ReactNode[] = [];
  let last = 0;
  let match = TOKEN.exec(line);
  while (match) {
    if (match.index > last) parts.push(line.slice(last, match.index));
    const token = match[0];
    parts.push(
      <span className={`rs-tok-${tokenKind(token, line.slice(0, match.index))}`} key={match.index}>
        {token}
      </span>,
    );
    last = match.index + token.length;
    match = TOKEN.exec(line);
  }
  TOKEN.lastIndex = 0;
  if (last < line.length) parts.push(line.slice(last));
  return parts;
}

/** The dark editor: one file tab, a line-number gutter, and the script the agent wrote. */
export function CodeViewer({
  file = CODE.file,
  script = CODE.script,
}: {
  file?: string;
  script?: string;
}) {
  const lines = script.split("\n");

  return (
    <div className="rs-code-stage">
      <div className="rs-code-window">
        <div className="rs-code-tabs">
          <span className="rs-code-tab">
            <span aria-hidden="true" className="rs-code-tab-dot" />
            {file}
          </span>
          <span className="rs-code-readonly">Read-only</span>
        </div>
        <div className="rs-code-scroll">
          <div className="rs-code-body">
            {lines.map((line, i) => (
              <div className="rs-code-line" key={i}>
                <span aria-hidden="true" className="rs-code-n">
                  {i + 1}
                </span>
                <code className="rs-code-text">{highlight(line)}</code>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
