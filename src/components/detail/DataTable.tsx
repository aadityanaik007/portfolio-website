import { InlineText } from "../InlineText";

type DataTableProps = {
  caption: string;
  columns: string[];
  rows: string[][];
};

/** A styled table that scrolls sideways on narrow screens. Text cells support `inline code`. */
export function DataTable({ caption, columns, rows }: DataTableProps) {
  return (
    <div
      role="region"
      aria-label={`${caption} (scrolls sideways on small screens)`}
      tabIndex={0}
      className="overflow-x-auto rounded-2xl border border-line [scrollbar-width:thin]"
    >
      <table className="w-full min-w-[560px] border-collapse text-left text-sm">
        <caption className="sr-only">{caption}</caption>
        <thead className="bg-surface-2/70">
          <tr>
            {columns.map((column) => (
              <th
                key={column}
                scope="col"
                className="type-caption px-4 py-3 text-muted"
              >
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {rows.map((row, rowIndex) => (
            <tr key={rowIndex} className="align-top transition-colors hover:bg-surface-2/40">
              {row.map((cell, cellIndex) =>
                cellIndex === 0 ? (
                  <th key={cellIndex} scope="row" className="px-4 py-3 font-medium text-fg">
                    <InlineText text={cell} />
                  </th>
                ) : (
                  <td key={cellIndex} className="px-4 py-3 leading-relaxed text-muted">
                    <InlineText text={cell} />
                  </td>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
