import React, { useState } from "react";
import { ArrowRight, Loader2, RotateCcw } from "lucide-react";
import type { EnergyLevel } from "../types/wellness";

const REFLECTION_PROMPTS = [
  "Work deadlines feel heavy today and my mind keeps jumping ahead.",
  "Slept deeply and took a slow morning walk; feeling clear and steady.",
  "Feeling drained after back-to-back calls and struggling to switch off.",
  "A little anxious about tomorrow, though talking with a friend helped.",
];

const ENERGY_OPTIONS: Array<{ value: EnergyLevel; label: string }> = [
  { value: "low", label: "Low energy" },
  { value: "moderate", label: "Moderate" },
  { value: "high", label: "Rested" },
];

interface CheckInComposerProps {
  textareaRef: React.RefObject<HTMLTextAreaElement | null>;
  isSubmitting: boolean;
  errorMessage: string | null;
  onSubmit: (entry: string, energyLevel: EnergyLevel) => Promise<boolean>;
  onDismissError: () => void;
}

export const CheckInComposer: React.FC<CheckInComposerProps> = ({
  textareaRef,
  isSubmitting,
  errorMessage,
  onSubmit,
  onDismissError,
}) => {
  const [entry, setEntry] = useState("");
  const [energyLevel, setEnergyLevel] = useState<EnergyLevel>("unspecified");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!entry.trim() || isSubmitting) return;
    const succeeded = await onSubmit(entry.trim(), energyLevel);
    if (succeeded) {
      setEntry("");
      setEnergyLevel("unspecified");
    }
  };

  const handleApplyPrompt = (prompt: string) => {
    onDismissError();
    setEntry(prompt);
    textareaRef.current?.focus();
  };

  const remaining = 3000 - entry.length;

  return (
    <section
      aria-labelledby="checkin-heading"
      className="glass-surface rounded-2xl p-6 sm:p-7 flex flex-col justify-between"
    >
      <div>
        <div className="flex items-center justify-between gap-4">
          <p className="text-xs font-medium tracking-wide text-teal-300/90">
            Daily Mood Check-In
          </p>
          <span className="font-mono text-xs text-slate-400 tabular-nums">
            {entry.length} / 3000
          </span>
        </div>

        <h1
          id="checkin-heading"
          className="mt-2 font-display text-2xl sm:text-3xl font-semibold tracking-tight text-slate-50 [text-wrap:balance]"
        >
          How are you feeling right now?
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-300/90 max-w-xl">
          Write freely about your day, tension, or small wins. Gemini reads the
          emotional tone and returns a grounded wellness check plus three tailored
          coping practices.
        </p>

        <form onSubmit={handleSubmit} className="mt-5 space-y-5">
          <div>
            <label htmlFor="mood-entry" className="sr-only">
              Describe how you feel today
            </label>
            <textarea
              ref={textareaRef}
              id="mood-entry"
              value={entry}
              onChange={(e) => {
                if (errorMessage) onDismissError();
                setEntry(e.target.value.slice(0, 3000));
              }}
              placeholder="Take a quiet minute to put words to what's on your mind..."
              rows={5}
              disabled={isSubmitting}
              className="glass-input w-full resize-y rounded-xl px-4 py-3.5 text-[15px] leading-relaxed text-slate-100 placeholder:text-slate-500 transition-colors disabled:opacity-60"
            />
            {remaining < 200 && (
              <p className="mt-1.5 text-right font-mono text-xs text-amber-300 tabular-nums">
                {remaining} characters remaining
              </p>
            )}
          </div>

          <div>
            <p className="text-xs font-medium text-slate-400 mb-2">
              Need a starting line?
            </p>
            <div className="flex flex-wrap gap-2">
              {REFLECTION_PROMPTS.map((prompt, index) => (
                <button
                  key={index}
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => handleApplyPrompt(prompt)}
                  className="min-h-[36px] rounded-lg border border-white/[0.08] bg-white/[0.03] px-3 py-1.5 text-left text-xs text-slate-300 transition-colors hover:border-teal-400/35 hover:bg-white/[0.07] hover:text-slate-100 disabled:opacity-50"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>

          <div className="border-t border-white/[0.08] pt-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-xs font-medium text-slate-400 mr-1.5">
                Energy:
              </span>
              <div
                role="group"
                aria-label="Current energy level"
                className="inline-flex items-center gap-1 rounded-xl border border-white/[0.08] bg-black/25 p-1"
              >
                {ENERGY_OPTIONS.map((opt) => {
                  const active = energyLevel === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      disabled={isSubmitting}
                      onClick={() =>
                        setEnergyLevel(active ? "unspecified" : opt.value)
                      }
                      className={`min-h-[32px] rounded-lg px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                        active
                          ? "bg-teal-400/20 text-teal-200 border border-teal-400/30"
                          : "text-slate-400 hover:text-slate-200"
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              {entry.length > 0 && !isSubmitting && (
                <button
                  type="button"
                  onClick={() => {
                    setEntry("");
                    setEnergyLevel("unspecified");
                    onDismissError();
                  }}
                  aria-label="Clear draft"
                  className="min-h-[42px] inline-flex items-center gap-1.5 rounded-xl border border-white/[0.08] px-3.5 py-2 text-xs font-medium text-slate-300 transition-colors hover:bg-white/[0.06] hover:text-white whitespace-nowrap shrink-0"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Reset</span>
                </button>
              )}

              <button
                type="submit"
                disabled={isSubmitting || entry.trim().length < 3}
                className="min-h-[42px] inline-flex items-center justify-center gap-2 rounded-xl bg-teal-400 px-5 py-2.5 text-sm font-semibold text-slate-950 transition-all hover:bg-teal-300 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-45 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-300"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    <span>Analyzing Mood...</span>
                  </>
                ) : (
                  <>
                    <span>Analyze Mood</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </>
                )}
              </button>
            </div>
          </div>

          {errorMessage && (
            <div
              role="alert"
              className="rounded-xl border border-rose-400/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200"
            >
              {errorMessage}
            </div>
          )}
        </form>
      </div>
    </section>
  );
};
