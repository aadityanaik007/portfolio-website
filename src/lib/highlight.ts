/**
 * A tiny syntax highlighter for the SQL and Cypher snippets on detail pages.
 * Runs at build time on the server, so no highlighting library ships to the browser.
 */

export type TokenType = "keyword" | "string" | "number" | "comment" | "function" | "label" | "plain";
export type Token = { type: TokenType; text: string };

const KEYWORDS: Record<"sql" | "cypher", Set<string>> = {
  sql: new Set(
    "select from where and or not null insert into values on conflict do update set returning delete create table index primary key unique references join left right inner outer group by order limit offset as with begin commit rollback is in distinct case when then else end nothing".split(
      " ",
    ),
  ),
  cypher: new Set(
    "match optional return where and or not merge create set delete detach with unwind as order by limit skip distinct exists null true false on call yield".split(
      " ",
    ),
  ),
};

const TOKEN =
  /(--[^\n]*|\/\/[^\n]*)|('(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*")|(\b\d+(?:\.\d+)?\b)|(:[A-Za-z_][A-Za-z0-9_]*)|([A-Za-z_][A-Za-z0-9_]*)(?=\s*\()|([A-Za-z_][A-Za-z0-9_]*)|(\s+|.)/g;

export function highlight(code: string, language: "sql" | "cypher"): Token[] {
  const keywords = KEYWORDS[language];
  const tokens: Token[] = [];
  for (const match of code.matchAll(TOKEN)) {
    const [text, comment, string, number, label, fn, word] = match;
    const type: TokenType = comment
      ? "comment"
      : string
        ? "string"
        : number
          ? "number"
          : label && language === "cypher"
            ? "label"
            : fn
              ? "function"
              : word && keywords.has(word.toLowerCase())
                ? "keyword"
                : "plain";
    const previous = tokens[tokens.length - 1];
    // Merge runs of plain text to keep the markup small.
    if (type === "plain" && previous?.type === "plain") previous.text += text;
    else tokens.push({ type, text });
  }
  return tokens;
}
