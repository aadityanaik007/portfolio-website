"use client";

import { useEffect, useState } from "react";

/** Copies `text` to the clipboard and briefly confirms it. */
export function CopyButton({ text }: { text: string }) {
  const [status, setStatus] = useState<"idle" | "copied" | "failed">("idle");

  useEffect(() => {
    if (status === "idle") return;
    const timer = window.setTimeout(() => setStatus("idle"), 2000);
    return () => window.clearTimeout(timer);
  }, [status]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setStatus("copied");
    } catch {
      setStatus("failed");
    }
  }

  return (
    <button
      type="button"
      onClick={copy}
      className="type-caption rounded-md border border-line px-3 py-1.5 text-muted transition-colors hover:border-fg hover:text-fg"
    >
      <span aria-live="polite">{status === "copied" ? "Copied" : status === "failed" ? "Copy failed" : "Copy"}</span>
      <span className="sr-only"> code to clipboard</span>
    </button>
  );
}
