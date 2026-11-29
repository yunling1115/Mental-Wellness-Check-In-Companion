import React from "react";
import { Check, Sparkles } from "lucide-react";
import type { CheckInEntry } from "../types/wellness";
import { formatEntryTimestamp } from "../utils/storage";
import { MoodStatusIndicator } from "./MoodStatusIndicator";

interface ReflectionPanelProps {
  activeEntry: CheckInEntry | null;
  isAnalyzing: boolean;
  hasAnyEntries: boolean;
  onToggleTip: (entryId: string, tipId: string) => void;
  onLoadSampleWeek: () => void;
}

export const ReflectionPanel: React.FC<ReflectionPanelProps> = ({
  activeEntry,
  isAnalyzing,
  hasAnyEntries,
  onToggleTip,
  onLoadSampleWeek,
}) => {
  if (isAnalyzing) {
    return (
      <section
        aria-label="Analyzing reflection"
        className="glass-surface rounded-2xl p-6 sm:p-7 flex flex-col justify-between"
      >
        <div className="space-y-5 animate-pulse">
          <div className="flex items-center justify-between">
            <div className="h-9 w-44 rounded-xl bg-white/10" />
            <div className="h-4 w-24 rounded bg-white/10" />
          </div>
          <div className="space-y-2.5">
            <div className="h-4 w-full rounded bg-white/10" />
            <div className="h-4 w-5/6 rounded bg-white/10" />
          </div>
          <div className="border-t border-white/[0.08] pt-5 space-y-4">
            <div className="h-4 w-40 rounded bg-white/10" />
            {[1, 2, 3].map((n) => (
              <div key={n} className="space-y-2 py-2">
                <div className="h-4 w-48 rounded bg-white/10" />
                <div className="h-3.5 w-full rounded bg-white/[0.06]" />
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (!activeEntry) {
    return (
      <section
        aria-label="Check-in guidance"
        className="glass-surface rounded-2xl p-6 sm:p-7 flex flex-col justify-between"
      >
        <div>
          <p className="text-xs font-medium tracking-wide text-slate-400">
            Emotional Tone & Coping Guide
          </p>
          <h2 className="mt-2 font-display text-xl font-semibold text-slate-100">
            Your reflection appears here
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-300/90">
            Once you share a check-in, MindCheck identifies your overall
            emotional state and tailors three practical coping steps to how you
            are feeling right now.
          </p>

          <div className="mt-6 border-t border-white/[0.08] divide-y divide-white/[0.07]">
            <div className="py-3.5 flex items-baseline gap-3">
              <span className="font-mono text-xs text-teal-300 tabular-nums shrink-0">
                01.
              </span>
              <div>
                <p className="text-sm font-medium text-slate-100">
                  Clear Status Signal
                </p>
                <p className="mt-0.5 text-xs leading-relaxed text-slate-400">
                  🟢 Balanced, 🟡 Strained, or 🔴 Overwhelmed — grounded in your
                  own words.
                </p>
              </div>
            </div>
            <div className="py-3.5 flex items-baseline gap-3">
              <span className="font-mono text-xs text-teal-300 tabular-nums shrink-0">
                02.
              </span>
              <div>
                <p className="text-sm font-medium text-slate-100">
                  Three Personalized Coping Tips
                </p>
                <p className="mt-0.5 text-xs leading-relaxed text-slate-400">
                  Short, concrete exercises with realistic timeframes you can
                  check off as you go.
                </p>
              </div>
            </div>
            <div className="py-3.5 flex items-baseline gap-3">
              <span className="font-mono text-xs text-teal-300 tabular-nums shrink-0">
                03.
              </span>
              <div>
                <p className="text-sm font-medium text-slate-100">
                  Private Local Journal
                </p>
                <p className="mt-0.5 text-xs leading-relaxed text-slate-400">
                  Entries stay saved in your browser so you can generate your
                  weekly emotional summary anytime.
                </p>
              </div>
            </div>
          </div>
        </div>

        {!hasAnyEntries && (
          <div className="mt-6 border-t border-white/[0.08] pt-4 flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs text-slate-400">
              Want to preview a full week right away?
            </span>
            <button
              type="button"
              onClick={onLoadSampleWeek}
              className="min-h-[38px] inline-flex items-center gap-1.5 rounded-xl border border-white/[0.1] bg-white/[0.04] px-3.5 py-2 text-xs font-medium text-slate-200 transition-colors hover:bg-white/[0.09] hover:text-white whitespace-nowrap shrink-0"
            >
              <Sparkles className="h-3.5 w-3.5 text-teal-300" aria-hidden="true" />
              <span>Load Sample Week</span>
            </button>
          </div>
        )}
      </section>
    );
  }

  return (
    <section
      aria-label="Latest mood reflection"
      className="glass-surface rounded-2xl p-6 sm:p-7 flex flex-col justify-between"
    >
      <div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <MoodStatusIndicator
            status={activeEntry.status}
            statusLabel={activeEntry.statusLabel}
          />
          <span className="font-mono text-xs text-slate-400 tabular-nums">
            {formatEntryTimestamp(activeEntry.createdAt)}
          </span>
        </div>

        {activeEntry.primaryEmotions.length > 0 && (
          <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-slate-300">
            <span className="text-slate-400">Tone detected:</span>
            {activeEntry.primaryEmotions.map((emotion, idx) => (
              <React.Fragment key={emotion}>
                {idx > 0 && (
                  <span className="text-slate-600" aria-hidden="true">
                    ·
                  </span>
                )}
                <span className="font-medium text-slate-100">{emotion}</span>
              </React.Fragment>
            ))}
          </div>
        )}

        <p className="mt-3 text-[15px] leading-relaxed text-slate-200">
          {activeEntry.emotionalTone}
        </p>

        {activeEntry.supportNote && (
          <div className="mt-4 rounded-xl border border-rose-400/20 bg-rose-400/[0.06] px-4 py-3 text-xs leading-relaxed text-rose-200">
            {activeEntry.supportNote}
          </div>
        )}

        <div className="mt-6 border-t border-white/[0.08] pt-5">
          <div className="flex items-center justify-between gap-2 mb-2">
            <h2 className="font-display text-sm font-semibold text-slate-100">
              Three Personalized Coping Tips
            </h2>
            <span className="font-mono text-xs text-slate-400 tabular-nums">
              {activeEntry.copingTips.filter((t) => t.completed).length} /{" "}
              {activeEntry.copingTips.length} tried
            </span>
          </div>

          <ol className="divide-y divide-white/[0.07]">
            {activeEntry.copingTips.map((tip, idx) => (
              <li key={tip.id} className="py-3.5 first:pt-2 last:pb-0">
                <div className="flex items-start justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => onToggleTip(activeEntry.id, tip.id)}
                    aria-pressed={tip.completed}
                    className="group flex items-start gap-3 text-left w-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400/60 rounded-lg"
                  >
                    <span
                      className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors ${
                        tip.completed
                          ? "border-teal-400 bg-teal-400 text-slate-950"
                          : "border-white/20 bg-white/[0.04] text-transparent group-hover:border-teal-400/60"
                      }`}
                    >
                      <Check className="h-3.5 w-3.5 stroke-[2.5]" aria-hidden="true" />
                    </span>

                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <span
                          className={`text-sm font-semibold transition-colors ${
                            tip.completed
                              ? "text-slate-400 line-through"
                              : "text-slate-100"
                          }`}
                        >
                          <span className="font-mono text-xs text-teal-300/90 mr-2 tabular-nums">
                            0{idx + 1}.
                          </span>
                          {tip.title}
                        </span>
                        <span className="font-mono text-xs text-slate-400 tabular-nums shrink-0">
                          {tip.duration}
                        </span>
                      </div>
                      <p
                        className={`mt-1 text-xs leading-relaxed ${
                          tip.completed ? "text-slate-500" : "text-slate-300/90"
                        }`}
                      >
                        {tip.description}
                      </p>
                    </div>
                  </button>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
};
