import { highlight, type TokenType } from "@/lib/highlight";
import { CopyButton } from "../CopyButton";

const TOKEN_CLASS: Record<TokenType, string> = {
  keyword: "text-[var(--code-keyword)] font-semibold",
  string: "text-[var(--code-string)]",
  number: "text-[var(--code-number)]",
  comment: "text-muted italic",
  function: "text-[var(--code-function)]",
  label: "text-[var(--code-label)]",
  plain: "",
};

const LANGUAGE_NAME = { sql: "SQL", cypher: "Cypher" } as const;

type CodeBlockProps = {
  code: string;
  language: "sql" | "cypher";
  caption?: string;
};

/** A syntax-highlighted code block with a copy button. Scrolls sideways instead of wrapping. */
export function CodeBlock({ code, language, caption }: CodeBlockProps) {
  return (
    <figure className="tone-night overflow-hidden rounded-xl border border-line bg-bg text-fg">
      <figcaption className="flex items-center justify-between gap-4 border-b border-line bg-surface-2/60 px-4 py-2">
        <span className="type-caption min-w-0 truncate text-muted">
          {LANGUAGE_NAME[language]}
          {caption && <span className="normal-case tracking-normal"> · {caption}</span>}
        </span>
        <CopyButton text={code} />
      </figcaption>
      <pre
        tabIndex={0}
        className="overflow-x-auto p-4 font-mono text-[13px] leading-relaxed text-fg [scrollbar-width:thin]"
      >
        <code>
          {highlight(code, language).map((token, index) =>
            token.type === "plain" ? (
              token.text
            ) : (
              <span key={index} className={TOKEN_CLASS[token.type]}>
                {token.text}
              </span>
            ),
          )}
        </code>
      </pre>
    </figure>
  );
}
