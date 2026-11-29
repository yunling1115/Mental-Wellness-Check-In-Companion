import { useEffect, useRef, useState } from "react";
import { CheckInComposer } from "./components/CheckInComposer";
import { ReflectionPanel } from "./components/ReflectionPanel";
import { TimelineSection } from "./components/TimelineSection";
import { TopBar } from "./components/TopBar";
import { WeeklySummarySection } from "./components/WeeklySummarySection";
import type {
  CheckInEntry,
  EnergyLevel,
  WeeklySummary,
  WellnessStatus,
} from "./types/wellness";
import {
  buildSampleWeekEntries,
  formatDateRangeLabel,
  getRecentWeekEntries,
  loadCheckIns,
  loadWeeklySummary,
  saveCheckIns,
  saveWeeklySummary,
} from "./utils/storage";

interface CheckInApiResponse {
  status: WellnessStatus;
  statusLabel: string;
  emotionalTone: string;
  primaryEmotions: string[];
  copingTips: Array<{
    title: string;
    duration: string;
    description: string;
  }>;
  supportNote?: string;
  error?: string;
}

interface WeeklyApiResponse {
  headline: string;
  narrative: string;
  dominantTheme: string;
  brightSpot: string;
  gentleFocus: string;
  shifts: string[];
  error?: string;
}

export default function App() {
  const [entries, setEntries] = useState<CheckInEntry[]>(() => loadCheckIns());
  const [activeEntryId, setActiveEntryId] = useState<string | null>(() => {
    const initial = loadCheckIns();
    return initial.length > 0 ? initial[0].id : null;
  });
  const [weeklySummary, setWeeklySummary] = useState<WeeklySummary | null>(() =>
    loadWeeklySummary()
  );

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [checkInError, setCheckInError] = useState<string | null>(null);

  const [isGeneratingWeekly, setIsGeneratingWeekly] = useState(false);
  const [weeklyError, setWeeklyError] = useState<string | null>(null);

  const composerTextareaRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    saveCheckIns(entries);
  }, [entries]);

  useEffect(() => {
    saveWeeklySummary(weeklySummary);
  }, [weeklySummary]);

  const activeEntry =
    entries.find((item) => item.id === activeEntryId) ??
    (entries.length > 0 ? entries[0] : null);

  const handleNavigate = (sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const handleFocusComposer = () => {
    handleNavigate("check-in");
    window.setTimeout(() => {
      composerTextareaRef.current?.focus();
    }, 220);
  };

  const handleAnalyzeCheckIn = async (
    entryText: string,
    energyLevel: EnergyLevel
  ): Promise<boolean> => {
    setIsAnalyzing(true);
    setCheckInError(null);

    try {
      const response = await fetch("/api/check-in", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ entry: entryText, energyLevel }),
      });

      const data = (await response.json()) as CheckInApiResponse;

      if (!response.ok) {
        throw new Error(data.error || "Unable to analyze check-in right now.");
      }

      const id =
        typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
          ? crypto.randomUUID()
          : `entry-${Date.now()}`;

      const newEntry: CheckInEntry = {
        id,
        createdAt: new Date().toISOString(),
        entry: entryText,
        energyLevel,
        status: data.status,
        statusLabel: data.statusLabel,
        emotionalTone: data.emotionalTone,
        primaryEmotions: data.primaryEmotions || [],
        copingTips: (data.copingTips || []).map((tip, index) => ({
          id: `${id}-tip-${index + 1}`,
          title: tip.title,
          duration: tip.duration,
          description: tip.description,
          completed: false,
        })),
        supportNote: data.supportNote || undefined,
      };

      setEntries((prev) => [newEntry, ...prev]);
      setActiveEntryId(newEntry.id);
      return true;
    } catch (err) {
      setCheckInError(
        err instanceof Error
          ? err.message
          : "Unable to connect to MindCheck analysis."
      );
      return false;
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleToggleTip = (entryId: string, tipId: string) => {
    setEntries((prev) =>
      prev.map((entry) => {
        if (entry.id !== entryId) return entry;
        return {
          ...entry,
          copingTips: entry.copingTips.map((tip) =>
            tip.id === tipId ? { ...tip, completed: !tip.completed } : tip
          ),
        };
      })
    );
  };

  const handleGenerateWeeklySummary = async () => {
    const recent = getRecentWeekEntries(entries);
    if (recent.length === 0) return;

    setIsGeneratingWeekly(true);
    setWeeklyError(null);

    try {
      const response = await fetch("/api/weekly-summary", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ entries: recent }),
      });

      const data = (await response.json()) as WeeklyApiResponse;

      if (!response.ok) {
        throw new Error(data.error || "Unable to generate weekly summary.");
      }

      const summary: WeeklySummary = {
        generatedAt: new Date().toISOString(),
        entryCount: recent.length,
        dateRangeLabel: formatDateRangeLabel(recent),
        headline: data.headline,
        narrative: data.narrative,
        dominantTheme: data.dominantTheme,
        brightSpot: data.brightSpot,
        gentleFocus: data.gentleFocus,
        shifts: data.shifts || [],
      };

      setWeeklySummary(summary);
    } catch (err) {
      setWeeklyError(
        err instanceof Error
          ? err.message
          : "Unable to generate your weekly summary."
      );
    } finally {
      setIsGeneratingWeekly(false);
    }
  };

  const handleDeleteEntry = (id: string) => {
    setEntries((prev) => {
      const next = prev.filter((item) => item.id !== id);
      if (activeEntryId === id) {
        setActiveEntryId(next.length > 0 ? next[0].id : null);
      }
      if (next.length === 0) {
        setWeeklySummary(null);
      }
      return next;
    });
  };

  const handleClearAll = () => {
    setEntries([]);
    setActiveEntryId(null);
    setWeeklySummary(null);
    setWeeklyError(null);
  };

  const handleLoadSampleWeek = () => {
    const sample = buildSampleWeekEntries();
    setEntries(sample);
    setActiveEntryId(sample[0].id);
    setWeeklySummary(null);
    setWeeklyError(null);
  };

  const handleSelectEntry = (entry: CheckInEntry) => {
    setActiveEntryId(entry.id);
    handleNavigate("check-in");
  };

  return (
    <div className="relative min-h-screen bg-[#080C14] text-slate-100">
      {/* Subtle nocturnal ambient gradients */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 overflow-hidden"
      >
        <div className="absolute -top-40 left-1/4 h-[520px] w-[520px] rounded-full bg-teal-500/[0.07] blur-[140px]" />
        <div className="absolute top-1/3 -right-32 h-[460px] w-[460px] rounded-full bg-sky-500/[0.06] blur-[140px]" />
      </div>

      <TopBar
        onNavigate={handleNavigate}
        onFocusComposer={handleFocusComposer}
      />

      <main className="relative z-10 mx-auto max-w-6xl px-6 py-8 sm:py-10 space-y-8">
        <div
          id="check-in"
          className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch scroll-mt-24"
        >
          <div className="lg:col-span-6 flex">
            <div className="w-full flex flex-col [&>section]:flex-1">
              <CheckInComposer
                textareaRef={composerTextareaRef}
                isSubmitting={isAnalyzing}
                errorMessage={checkInError}
                onSubmit={handleAnalyzeCheckIn}
                onDismissError={() => setCheckInError(null)}
              />
            </div>
          </div>

          <div className="lg:col-span-6 flex">
            <div className="w-full flex flex-col [&>section]:flex-1">
              <ReflectionPanel
                activeEntry={activeEntry}
                isAnalyzing={isAnalyzing}
                hasAnyEntries={entries.length > 0}
                onToggleTip={handleToggleTip}
                onLoadSampleWeek={handleLoadSampleWeek}
              />
            </div>
          </div>
        </div>

        <WeeklySummarySection
          entries={entries}
          summary={weeklySummary}
          isGenerating={isGeneratingWeekly}
          errorMessage={weeklyError}
          onGenerateSummary={handleGenerateWeeklySummary}
        />

        <TimelineSection
          entries={entries}
          activeEntryId={activeEntry?.id ?? null}
          onSelectEntry={handleSelectEntry}
          onDeleteEntry={handleDeleteEntry}
          onClearAll={handleClearAll}
          onLoadSampleWeek={handleLoadSampleWeek}
        />
      </main>

      <footer className="relative z-10 border-t border-white/[0.06] mt-8">
        <div className="mx-auto max-w-6xl px-6 py-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-slate-500">
          <p>
            MindCheck · Check-ins are stored privately in your browser&apos;s
            local storage.
          </p>
          <p>
            MindCheck offers reflective wellness support and is not a substitute
            for clinical care.
          </p>
        </div>
      </footer>
    </div>
  );
}
