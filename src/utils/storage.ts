import type { CheckInEntry, WeeklySummary, WellnessStatus } from "../types/wellness";

const ENTRIES_STORAGE_KEY = "mindcheck_entries_v1";
const SUMMARY_STORAGE_KEY = "mindcheck_weekly_summary_v1";

export function loadCheckIns(): CheckInEntry[] {
  try {
    const raw = localStorage.getItem(ENTRIES_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is CheckInEntry =>
        Boolean(item) &&
        typeof item.id === "string" &&
        typeof item.createdAt === "string" &&
        typeof item.entry === "string"
    );
  } catch {
    return [];
  }
}

export function saveCheckIns(entries: CheckInEntry[]): void {
  try {
    localStorage.setItem(ENTRIES_STORAGE_KEY, JSON.stringify(entries));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function loadWeeklySummary(): WeeklySummary | null {
  try {
    const raw = localStorage.getItem(SUMMARY_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed.headline !== "string") return null;
    return parsed as WeeklySummary;
  } catch {
    return null;
  }
}

export function saveWeeklySummary(summary: WeeklySummary | null): void {
  try {
    if (!summary) {
      localStorage.removeItem(SUMMARY_STORAGE_KEY);
      return;
    }
    localStorage.setItem(SUMMARY_STORAGE_KEY, JSON.stringify(summary));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function getRecentWeekEntries(entries: CheckInEntry[]): CheckInEntry[] {
  const cutoff = Date.now() - 7 * 24 * 60 * 60 * 1000;
  const recent = entries.filter((item) => new Date(item.createdAt).getTime() >= cutoff);
  return recent.length > 0 ? recent : entries.slice(0, 7);
}

export interface DayBucket {
  dateKey: string;
  dayShort: string;
  dayNum: string;
  entries: CheckInEntry[];
  dominantStatus: WellnessStatus | null;
}

export function buildSevenDayBuckets(entries: CheckInEntry[]): DayBucket[] {
  const buckets: DayBucket[] = [];
  const now = new Date();

  for (let offset = 6; offset >= 0; offset -= 1) {
    const date = new Date(now);
    date.setHours(0, 0, 0, 0);
    date.setDate(date.getDate() - offset);

    const dateKey = [
      date.getFullYear(),
      String(date.getMonth() + 1).padStart(2, "0"),
      String(date.getDate()).padStart(2, "0"),
    ].join("-");

    const dayEntries = entries.filter((entry) => {
      const d = new Date(entry.createdAt);
      const entryKey = [
        d.getFullYear(),
        String(d.getMonth() + 1).padStart(2, "0"),
        String(d.getDate()).padStart(2, "0"),
      ].join("-");
      return entryKey === dateKey;
    });

    let dominantStatus: WellnessStatus | null = null;
    if (dayEntries.length > 0) {
      // Most recent entry of the day represents that day's latest status
      dominantStatus = dayEntries[0].status;
    }

    buckets.push({
      dateKey,
      dayShort: date.toLocaleDateString(undefined, { weekday: "short" }),
      dayNum: String(date.getDate()),
      entries: dayEntries,
      dominantStatus,
    });
  }

  return buckets;
}

export function formatEntryTimestamp(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export function formatDateRangeLabel(entries: CheckInEntry[]): string {
  if (entries.length === 0) return "No entries yet";
  const sorted = [...entries].sort(
    (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
  );
  const first = new Date(sorted[0].createdAt);
  const last = new Date(sorted[sorted.length - 1].createdAt);
  const fmt = (d: Date) =>
    d.toLocaleDateString(undefined, { month: "short", day: "numeric" });
  return fmt(first) === fmt(last) ? fmt(first) : `${fmt(first)} – ${fmt(last)}`;
}

export function buildSampleWeekEntries(): CheckInEntry[] {
  const now = Date.now();
  const dayMs = 24 * 60 * 60 * 1000;

  return [
    {
      id: "sample-1",
      createdAt: new Date(now - 5 * dayMs).toISOString(),
      entry:
        "Started the week a bit scattered with three overlapping deadlines, though taking a 15-minute walk without my phone after lunch helped me settle down.",
      energyLevel: "moderate",
      status: "yellow",
      statusLabel: "Carrying Extra Weight",
      emotionalTone:
        "You felt pulled in multiple directions early on, yet showed strong self-awareness by stepping away for a reset walk.",
      primaryEmotions: ["Scattered", "Pressured", "Intentional"],
      copingTips: [
        {
          id: "sample-1-tip-1",
          title: "Single-Task Focus Block",
          duration: "20 min",
          description:
            "Pick just one deadline task, silence notifications for twenty minutes, and leave the rest written on paper.",
          completed: true,
        },
        {
          id: "sample-1-tip-2",
          title: "Screen-Free Walk Anchor",
          duration: "10 min",
          description:
            "Repeat your midday phone-free walk tomorrow as a predictable mental boundary between work blocks.",
          completed: true,
        },
        {
          id: "sample-1-tip-3",
          title: "Evening Brain Dump",
          duration: "5 min",
          description:
            "Write tomorrow's top two priorities on a sticky note before closing your laptop so your mind can rest.",
          completed: false,
        },
      ],
    },
    {
      id: "sample-2",
      createdAt: new Date(now - 3 * dayMs).toISOString(),
      entry:
        "Slept poorly after staying up too late worrying about Friday's presentation. My chest feels tight and everything seems louder than usual today.",
      energyLevel: "low",
      status: "red",
      statusLabel: "Needs Gentle Care",
      emotionalTone:
        "Running on short sleep has amplified your stress response, leaving your nervous system stretched thin today.",
      primaryEmotions: ["Overwhelmed", "Fatigued", "Tense"],
      copingTips: [
        {
          id: "sample-2-tip-1",
          title: "Physiological Sigh Reset",
          duration: "2 min",
          description:
            "Take two quick inhales through your nose followed by one long, slow exhale through your mouth four times.",
          completed: true,
        },
        {
          id: "sample-2-tip-2",
          title: "Lower Today's Bar",
          duration: "5 min",
          description:
            "Defer one non-urgent commitment today to protect quiet recovery time before tonight.",
          completed: false,
        },
        {
          id: "sample-2-tip-3",
          title: "Warm Wind-Down Hour",
          duration: "Tonight",
          description:
            "Dim overhead lighting an hour before bed and swap screens for calm audio or stretching.",
          completed: true,
        },
      ],
      supportNote:
        "If exhaustion and tension stay heavy for several days, consider checking in with a trusted friend or healthcare professional.",
    },
    {
      id: "sample-3",
      createdAt: new Date(now - 1 * dayMs).toISOString(),
      entry:
        "The presentation went much smoother than I feared! I feel relieved, lighter, and quietly proud that I asked a colleague for feedback beforehand.",
      energyLevel: "high",
      status: "green",
      statusLabel: "Steady & Relieved",
      emotionalTone:
        "There is a palpable sense of relief and grounded confidence here after moving through something challenging.",
      primaryEmotions: ["Relieved", "Proud", "Grounded"],
      copingTips: [
        {
          id: "sample-3-tip-1",
          title: "Savor the Win",
          duration: "3 min",
          description:
            "Pause to note one specific thing you handled well today so your mind registers completion, not just the next task.",
          completed: true,
        },
        {
          id: "sample-3-tip-2",
          title: "Send a Thank-You Note",
          duration: "2 min",
          description:
            "Drop a quick note to the colleague who gave feedback to reinforce supportive connection.",
          completed: false,
        },
        {
          id: "sample-3-tip-3",
          title: "Protect Weekend Margin",
          duration: "10 min",
          description:
            "Block an unscheduled pocket of time tomorrow for rest or something purely restorative.",
          completed: false,
        },
      ],
    },
  ];
}
