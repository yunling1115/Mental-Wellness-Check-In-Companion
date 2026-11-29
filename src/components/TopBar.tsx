import React from "react";

interface TopBarProps {
  onNavigate: (sectionId: string) => void;
  onFocusComposer: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  onNavigate,
  onFocusComposer,
}) => {
  return (
    <header className="sticky top-0 z-30 border-b border-white/[0.08] bg-[#080C14]/75 backdrop-blur-xl">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-6 py-4">
        <a
          href="#check-in"
          onClick={(e) => {
            e.preventDefault();
            onNavigate("check-in");
          }}
          className="font-display text-lg font-bold tracking-tight text-slate-50 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400/70 rounded"
        >
          MindCheck
        </a>

        <nav
          aria-label="Primary navigation"
          className="hidden sm:flex items-center gap-7 text-sm font-medium text-slate-400"
        >
          <a
            href="#check-in"
            onClick={(e) => {
              e.preventDefault();
              onNavigate("check-in");
            }}
            className="hover:text-slate-100 hover:underline underline-offset-8 decoration-teal-400/60 transition-colors whitespace-nowrap shrink-0"
          >
            Check-In
          </a>
          <a
            href="#weekly-summary"
            onClick={(e) => {
              e.preventDefault();
              onNavigate("weekly-summary");
            }}
            className="hover:text-slate-100 hover:underline underline-offset-8 decoration-teal-400/60 transition-colors whitespace-nowrap shrink-0"
          >
            Weekly Summary
          </a>
          <a
            href="#timeline"
            onClick={(e) => {
              e.preventDefault();
              onNavigate("timeline");
            }}
            className="hover:text-slate-100 hover:underline underline-offset-8 decoration-teal-400/60 transition-colors whitespace-nowrap shrink-0"
          >
            Timeline
          </a>
        </nav>

        <div className="shrink-0">
          <button
            type="button"
            onClick={onFocusComposer}
            className="min-h-[40px] rounded-xl bg-teal-400 px-4 py-2 text-xs font-semibold text-slate-950 transition-colors hover:bg-teal-300 active:scale-[0.98] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-300"
          >
            New Check-In
          </button>
        </div>
      </div>
    </header>
  );
};
