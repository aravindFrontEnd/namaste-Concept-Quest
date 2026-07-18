import { useMemo, useState } from "react";
import type { SimulationEvent } from "../../types/simulation";

const filters = ["All", "Requests", "Responses", "Warnings", "Failures", "Retries"] as const;
type Filter = (typeof filters)[number];

export function EventConsole({ events }: { events: SimulationEvent[] }) {
  const [filter, setFilter] = useState<Filter>("All");
  const visibleEvents = useMemo(
    () =>
      events.filter((event) => {
        if (filter === "All") return true;
        if (filter === "Requests") return event.type === "request-started";
        if (filter === "Responses") return event.type === "response-success";
        if (filter === "Warnings") return event.severity === "warning";
        if (filter === "Failures") return event.severity === "error";
        return event.type === "retry-scheduled";
      }),
    [events, filter],
  );

  return (
    <section className="panel rounded-lg p-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <h2 className="font-black text-white">Event log / incident console</h2>
        <div className="flex flex-wrap gap-2">
          {filters.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setFilter(item)}
              className={`rounded px-3 py-1 text-xs font-bold ${
                filter === item ? "bg-cyan-300 text-slate-950" : "border border-slate-600 text-slate-300"
              }`}
            >
              {item}
            </button>
          ))}
        </div>
      </div>
      <div className="terminal-scroll mt-4 max-h-64 overflow-auto rounded border border-slate-700 bg-black/60 p-4 font-mono text-sm">
        {visibleEvents.length === 0 ? (
          <p className="text-slate-500">No matching events yet.</p>
        ) : (
          visibleEvents.map((event) => (
            <p key={event.id} className={colorForSeverity(event.severity)}>
              {formatTime(event.timestamp)} {event.message}
            </p>
          ))
        )}
      </div>
    </section>
  );
}

function formatTime(timestamp: number): string {
  const seconds = Math.floor(timestamp / 1_000);
  return `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
}

function colorForSeverity(severity: SimulationEvent["severity"]): string {
  if (severity === "success") return "text-emerald-300";
  if (severity === "warning") return "text-amber-300";
  if (severity === "error") return "text-rose-300";
  return "text-cyan-100";
}
