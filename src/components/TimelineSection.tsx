import React, { useMemo, useState } from "react";
import { Download, Search, Trash2 } from "lucide-react";
import type { CheckInEntry, WellnessStatus } from "../types/wellness";
import { formatEntryTimestamp } from "../utils/storage";
import { MoodStatusIndicator } from "./MoodStatusIndicator";

interface TimelineSectionProps {
  entries: CheckInEntry[];
  activeEntryId: string | null;
  onSelectEntry: (entry: CheckInEntry) => void;
  onDeleteEntry: (id: string) => void;
  onClearAll: () => void;
  onLoadSampleWeek: () => void;
}

type StatusFilter = "all" | WellnessStatus;

const FILTER_TABS: Array<{ id: StatusFilter; label: string }> = [
  { id: "all", label: "All" },
  { id: "green", label: "🟢 Balanced" },
  { id: "yellow", label: "🟡 Strained" },
  { id: "red", label: "🔴 Overwhelmed" },
];

export const TimelineSection: React.FC<TimelineSectionProps> = ({
  entries,
  activeEntryId,
  onSelectEntry,
  onDeleteEntry,
  onClearAll,
  onLoadSampleWeek,
}) => {
  const [filter, setFilter] = useState<StatusFilter>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [confirmClear, setConfirmClear] = useState(false);

  const filteredEntries = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return entries.filter((item) => {
      if (filter !== "all" && item.status !== filter) return false;
      if (!query) return true;
      return (
        item.entry.toLowerCase().includes(query) ||
        item.emotionalTone.toLowerCase().includes(query) ||
        item.statusLabel.toLowerCase().includes(query) ||
        item.primaryEmotions.some((e) => e.toLowerCase().includes(query))
      );
    });
  }, [entries, filter, searchQuery]);

  const handleExport = () => {
    const payload = JSON.stringify(entries, null, 2);
    const blob = new Blob([payload], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `mindcheck-journal-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <section
      id="timeline"
      aria-labelledby="timeline-heading"
      className="glass-surface rounded-2xl p-6 sm:p-8"
    >
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-white/[0.08] pb-5">
        <div>
          <h2
            id="timeline-heading"
            className="font-display text-xl font-semibold text-slate-50"
          >
            Check-In Timeline
          </h2>
          <p className="mt-1 text-xs text-slate-400">
            Stored locally in your browser · Click any reflection to inspect its
            coping tips.
          </p>
        </div>

        {entries.length > 0 && (
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleExport}
              className="min-h-[38px] inline-flex items-center gap-1.5 rounded-xl border border-white/[0.09] bg-white/[0.03] px-3.5 py-2 text-xs font-medium text-slate-200 transition-colors hover:bg-white/[0.08] whitespace-nowrap shrink-0"
            >
              <Download className="h-3.5 w-3.5 text-teal-300" aria-hidden="true" />
              <span>Export JSON</span>
            </button>

            {!confirmClear ? (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="min-h-[38px] inline-flex items-center gap-1.5 rounded-xl border border-white/[0.09] bg-white/[0.03] px-3.5 py-2 text-xs font-medium text-slate-300 transition-colors hover:border-rose-400/35 hover:text-rose-200 whitespace-nowrap shrink-0"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Clear All</span>
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onClearAll();
                    setConfirmClear(false);
                  }}
                  className="min-h-[38px] rounded-xl bg-rose-500/20 border border-rose-400/40 px-3 py-2 text-xs font-semibold text-rose-200 hover:bg-rose-500/30 whitespace-nowrap shrink-0"
                >
                  Confirm Clear
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="min-h-[38px] rounded-xl border border-white/[0.09] px-3 py-2 text-xs font-medium text-slate-300 hover:bg-white/[0.06] whitespace-nowrap shrink-0"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {entries.length > 0 && (
        <div className="mt-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div
            role="tablist"
            aria-label="Filter check-ins by status"
            className="inline-flex flex-wrap items-center gap-1 rounded-xl border border-white/[0.08] bg-black/25 p-1"
          >
            {FILTER_TABS.map((tab) => {
              const active = filter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setFilter(tab.id)}
                  className={`min-h-[34px] rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? "bg-white/[0.12] text-slate-50"
                      : "text-slate-400 hover:text-slate-200"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="relative w-full md:w-72">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search notes or emotions..."
              aria-label="Search check-ins"
              className="glass-input w-full rounded-xl py-2 pl-9 pr-3 text-xs text-slate-100 placeholder:text-slate-500"
            />
          </div>
        </div>
      )}

      {entries.length === 0 ? (
        <div className="py-10 text-center">
          <p className="text-sm font-medium text-slate-200">
            No check-ins logged yet
          </p>
          <p className="mt-1.5 text-xs text-slate-400 max-w-md mx-auto">
            Write a reflection above to log your first emotional check-in, or
            load sample entries to explore the weekly summary flow.
          </p>
          <button
            type="button"
            onClick={onLoadSampleWeek}
            className="mt-4 min-h-[40px] rounded-xl border border-white/[0.12] bg-white/[0.04] px-4 py-2 text-xs font-medium text-slate-200 transition-colors hover:bg-white/[0.09] whitespace-nowrap"
          >
            Load Sample Week
          </button>
        </div>
      ) : filteredEntries.length === 0 ? (
        <div className="py-10 text-center">
          <p className="text-sm text-slate-300">
            No check-ins match your current filter.
          </p>
        </div>
      ) : (
        <ul className="mt-5 divide-y divide-white/[0.07]">
          {filteredEntries.map((item) => {
            const isSelected = item.id === activeEntryId;
            return (
              <li
                key={item.id}
                className={`py-4 first:pt-2 last:pb-0 transition-colors rounded-xl px-3 -mx-3 ${
                  isSelected ? "bg-white/[0.04]" : "hover:bg-white/[0.025]"
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => onSelectEntry(item)}
                    className="flex-1 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400/60 rounded-lg"
                  >
                    <div className="flex flex-wrap items-center gap-2.5">
                      <MoodStatusIndicator
                        status={item.status}
                        statusLabel={item.statusLabel}
                        compact
                      />
                      <span className="text-slate-600" aria-hidden="true">
                        ·
                      </span>
                      <span className="font-mono text-xs text-slate-400 tabular-nums">
                        {formatEntryTimestamp(item.createdAt)}
                      </span>
                      {item.primaryEmotions.length > 0 && (
                        <>
                          <span className="text-slate-600" aria-hidden="true">
                            ·
                          </span>
                          <span className="text-xs text-slate-400">
                            {item.primaryEmotions.join(", ")}
                          </span>
                        </>
                      )}
                    </div>

                    <p className="mt-2 text-sm leading-relaxed text-slate-200 line-clamp-2">
                      {item.entry}
                    </p>
                  </button>

                  <div className="flex items-center gap-2 shrink-0 self-end sm:self-start">
                    <button
                      type="button"
                      onClick={() => onDeleteEntry(item.id)}
                      aria-label={`Delete check-in from ${formatEntryTimestamp(item.createdAt)}`}
                      className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-white/[0.06] hover:text-rose-300"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
};
