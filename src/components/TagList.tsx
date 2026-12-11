type TagListProps = {
  tags: readonly string[];
  className?: string;
  size?: "sm" | "md";
};

export function TagList({ tags, className = "", size = "sm" }: TagListProps) {
  const pad = size === "sm" ? "px-2.5 py-1 text-[11px]" : "px-3 py-1.5 text-xs";
  return (
    <ul className={`flex flex-wrap gap-1.5 ${className}`}>
      {tags.map((tag) => (
        <li
          key={tag}
          className={`rounded-full border border-line font-display font-bold uppercase tracking-tight text-fg/80 ${pad}`}
        >
          {tag}
        </li>
      ))}
    </ul>
  );
}
