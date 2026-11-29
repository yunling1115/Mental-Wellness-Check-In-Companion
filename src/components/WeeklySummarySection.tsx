import React, { useState } from "react";
import { Calendar, Loader2, RefreshCw, Sparkles } from "lucide-react";
import type { CheckInEntry, WeeklySummary, WellnessStatus } from "../types/wellness";
import {
  buildSevenDayBuckets,
  formatDateRangeLabel,
  getRecentWeekEntries,
} from "../utils/storage";
import { STATUS_META } from "./MoodStatusIndicator";

interface WeeklySummarySectionProps {
  entries: CheckInEntry[];
  summary: WeeklySummary | null;
  isGenerating: boolean;
  errorMessage: string | null;
  onGenerateSummary: () => Promise<void>;
}

const BACKDROP_PATH = "/src/assets/images/weekly_calm_backdrop_1795936673977.jpg";

export const WeeklySummarySection: React.FC<WeeklySummarySectionProps> = ({
  entries,
  summary,
  isGenerating,
  errorMessage,
  onGenerateSummary,
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  const recentEntries = getRecentWeekEntries(entries);
  const buckets = buildSevenDayBuckets(entries);
  const dateRange = formatDateRangeLabel(recentEntries);

  const counts: Record<WellnessStatus, number> = {
    green: recentEntries.filter((e) => e.status === "green").length,
    yellow: recentEntries.filter((e) => e.status === "yellow").length,
    red: recentEntries.filter((e) => e.status === "red").length,
  };

  return (
    <section
      id="weekly-summary"
      aria-labelledby="weekly-heading"
      className="glass-surface overflow-hidden rounded-2xl"
    >
      {/* Editorial Atmospheric Header */}
      <div className="relative overflow-hidden border-b border-white/[0.08]">
        {!imgFailed ? (
          <img
            src={BACKDROP_PATH}
            alt="Calm moonlit nocturnal ocean horizon"
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="absolute inset-0 h-full w-full object-cover object-center opacity-55"
          />
        ) : (
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_rgba(45,212,191,0.16),_transparent_60%),linear-gradient(180deg,#0E1729_0%,#0B111E_100%)]"
          />
        )}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#0D1422] via-[#0D1422]/75 to-[#0D1422]/45"
        />

        <div className="relative z-10 p-6 sm:p-8 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-300">
              <Calendar className="h-3.5 w-3.5 text-teal-300" aria-hidden="true" />
              <span>Weekly Insight Summary</span>
              <span className="text-slate-500" aria-hidden="true">
                ·
              </span>
              <span className="font-mono tabular-nums text-slate-200">
                {dateRange}
              </span>
              <span className="text-slate-500" aria-hidden="true">
                ·
              </span>
              <span className="font-mono tabular-nums text-slate-300">
                {recentEntries.length}{" "}
                {recentEntries.length === 1 ? "check-in" : "check-ins"}
              </span>
            </div>

            <h2
              id="weekly-heading"
              className="mt-2 font-display text-2xl sm:text-3xl font-semibold tracking-tight text-slate-50 [text-wrap:balance]"
            >
              Your Week in Emotions
            </h2>
          </div>

          <button
            type="button"
            disabled={isGenerating || entries.length === 0}
            onClick={onGenerateSummary}
            className="min-h-[42px] inline-flex items-center justify-center gap-2 rounded-xl bg-white/[0.1] border border-white/[0.16] px-4 py-2.5 text-sm font-semibold text-slate-50 backdrop-blur-md transition-colors hover:bg-white/[0.16] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-45 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-300"
          >
            {isGenerating ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin text-teal-300" aria-hidden="true" />
                <span>Synthesizing Week...</span>
              </>
            ) : summary ? (
              <>
                <RefreshCw className="h-4 w-4 text-teal-300" aria-hidden="true" />
                <span>Refresh Weekly Summary</span>
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4 text-teal-300" aria-hidden="true" />
                <span>Generate Weekly Summary</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* 7-Day Rhythm Strip */}
      <div className="border-b border-white/[0.08] px-6 sm:px-8 py-5 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="grid grid-cols-7 gap-2 sm:gap-3 flex-1 max-w-2xl">
          {buckets.map((day) => {
            const status = day.dominantStatus;
            const meta = status ? STATUS_META[status] : null;
            return (
              <div
                key={day.dateKey}
                className="flex flex-col items-center gap-1.5 rounded-xl border border-white/[0.06] bg-white/[0.02] px-2 py-2.5 text-center"
              >
                <span className="text-[11px] font-medium text-slate-400">
                  {day.dayShort}
                </span>
                <span className="font-mono text-xs font-medium text-slate-200 tabular-nums">
                  {day.dayNum}
                </span>
                <div className="mt-0.5 flex h-6 items-center justify-center">
                  {meta ? (
                    <span
                      title={`${day.entries.length} check-in(s) · ${meta.tierName}`}
                      className="text-sm leading-none"
                    >
                      {meta.emoji}
                    </span>
                  ) : (
                    <span
                      aria-label="No check-in"
                      className="h-1.5 w-1.5 rounded-full bg-white/15"
                    />
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-300 font-mono tabular-nums">
          <span>🟢 {counts.green} Balanced</span>
          <span className="text-slate-600" aria-hidden="true">
            ·
          </span>
          <span>🟡 {counts.yellow} Strained</span>
          <span className="text-slate-600" aria-hidden="true">
            ·
          </span>
          <span>🔴 {counts.red} Overwhelmed</span>
        </div>
      </div>

      {/* Summary Body */}
      <div className="p-6 sm:p-8">
        {errorMessage && (
          <div
            role="alert"
            className="mb-5 rounded-xl border border-rose-400/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200"
          >
            {errorMessage}
          </div>
        )}

        {isGenerating ? (
          <div className="space-y-4 animate-pulse">
            <div className="h-6 w-2/3 rounded bg-white/10" />
            <div className="h-4 w-full rounded bg-white/[0.07]" />
            <div className="h-4 w-5/6 rounded bg-white/[0.07]" />
            <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-6 pt-5 border-t border-white/[0.08]">
              {[1, 2, 3].map((i) => (
                <div key={i} className="space-y-2">
                  <div className="h-3 w-24 rounded bg-white/10" />
                  <div className="h-4 w-full rounded bg-white/[0.07]" />
                </div>
              ))}
            </div>
          </div>
        ) : summary ? (
          <div>
            <div className="flex flex-wrap items-baseline justify-between gap-3">
              <h3 className="font-display text-xl font-semibold text-slate-50 [text-wrap:balance]">
                {summary.headline}
              </h3>
              <span className="font-mono text-xs text-slate-400 tabular-nums">
                Based on {summary.entryCount}{" "}
                {summary.entryCount === 1 ? "entry" : "entries"}
              </span>
            </div>

            <p className="mt-3 text-[15px] leading-relaxed text-slate-300 max-w-3xl">
              {summary.narrative}
            </p>

            <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-6 border-t border-white/[0.08] pt-6">
              <div>
                <p className="text-xs font-medium text-teal-300/90">
                  Dominant Theme
                </p>
                <p className="mt-1.5 text-sm font-medium leading-relaxed text-slate-100">
                  {summary.dominantTheme}
                </p>
              </div>
              <div>
                <p className="text-xs font-medium text-emerald-300/90">
                  Bright Spot
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-200">
                  {summary.brightSpot}
                </p>
              </div>
              <div>
                <p className="text-xs font-medium text-amber-300/90">
                  Gentle Focus Next Week
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-200">
                  {summary.gentleFocus}
                </p>
              </div>
            </div>

            {summary.shifts.length > 0 && (
              <div className="mt-6 border-t border-white/[0.08] pt-5">
                <p className="text-xs font-medium text-slate-400 mb-3">
                  Emotional Patterns Noticed
                </p>
                <ul className="space-y-2">
                  {summary.shifts.map((shift, idx) => (
                    <li
                      key={idx}
                      className="flex items-baseline gap-3 text-sm text-slate-300"
                    >
                      <span className="font-mono text-xs text-teal-300 tabular-nums shrink-0">
                        0{idx + 1}.
                      </span>
                      <span>{shift}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        ) : (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 py-2">
            <div>
              <p className="text-sm font-medium text-slate-200">
                {entries.length === 0
                  ? "Log your first mood check-in to unlock your weekly summary."
                  : `You have ${entries.length} local ${
                      entries.length === 1 ? "check-in" : "check-ins"
                    } ready to synthesize.`}
              </p>
              <p className="mt-1 text-xs text-slate-400">
                Gemini looks across your saved reflections to surface emotional
                arcs, bright spots, and a realistic intention for next week.
              </p>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
