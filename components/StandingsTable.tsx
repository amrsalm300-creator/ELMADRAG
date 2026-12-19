import type { ReactNode } from "react";
import type { StandingsRow } from "@/sanity/lib/types";

const ar = new Intl.NumberFormat("ar-EG");

type Column = { key: keyof StandingsRow; label: string; align?: "start" | "end" };

export function StandingsTable({ rows, caption }: { rows: StandingsRow[]; caption: string }) {
  const optional: Column[] = [
    { key: "played", label: "لعب" },
    { key: "won", label: "فاز" },
    { key: "drawn", label: "تعادل" },
    { key: "lost", label: "خسر" },
    { key: "goalsFor", label: "له" },
    { key: "goalsAgainst", label: "عليه" },
  ];
  const columns: Column[] = [
    { key: "position", label: "المركز" },
    { key: "team", label: "الفريق" },
    ...optional.filter((column) => rows.some((row) => row[column.key] !== undefined)),
    { key: "points", label: "النقاط", align: "end" },
  ];

  const renderValue = (key: keyof StandingsRow, row: StandingsRow): ReactNode => {
    const value = row[key];
    if (key === "team") return value;
    if (typeof value === "number") return ar.format(value);
    return "—";
  };

  return (
    <div className="overflow-x-auto rounded-lg border border-line">
      <table className="w-full min-w-[380px] text-sm">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr className="border-b border-line bg-surface-sunken text-xs text-ink-muted">
            {columns.map((column) => <th key={column.key} scope="col" className={`px-2 py-2 font-semibold ${column.align === "end" ? "text-end" : "text-start"}`}>{column.label}</th>)}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={`${row.position}-${row.team}`} className="border-b border-line/60 last:border-0">
              {columns.map((column) => <td key={column.key} className={`px-2 py-2 ${column.key === "team" ? "font-semibold" : "tabular-nums"} ${column.align === "end" ? "text-end font-bold" : "text-start"}`}>{renderValue(column.key, row)}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
