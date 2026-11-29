export type WellnessStatus = "green" | "yellow" | "red";

export type EnergyLevel = "low" | "moderate" | "high" | "unspecified";

export interface CopingTip {
  id: string;
  title: string;
  duration: string;
  description: string;
  completed: boolean;
}

export interface CheckInEntry {
  id: string;
  createdAt: string;
  entry: string;
  energyLevel: EnergyLevel;
  status: WellnessStatus;
  statusLabel: string;
  emotionalTone: string;
  primaryEmotions: string[];
  copingTips: CopingTip[];
  supportNote?: string;
}

export interface WeeklySummary {
  generatedAt: string;
  entryCount: number;
  dateRangeLabel: string;
  headline: string;
  narrative: string;
  dominantTheme: string;
  brightSpot: string;
  gentleFocus: string;
  shifts: string[];
}
