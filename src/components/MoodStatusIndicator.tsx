import React from "react";
import { CheckCircle2, AlertTriangle, HeartHandshake } from "lucide-react";
import type { WellnessStatus } from "../types/wellness";

interface StatusMeta {
  emoji: string;
  tierName: string;
  textColor: string;
  surfaceAccent: string;
  Icon: React.ComponentType<{ className?: string }>;
}

export const STATUS_META: Record<WellnessStatus, StatusMeta> = {
  green: {
    emoji: "🟢",
    tierName: "Balanced",
    textColor: "text-emerald-300",
    surfaceAccent: "border-emerald-400/25 bg-emerald-400/[0.07]",
    Icon: CheckCircle2,
  },
  yellow: {
    emoji: "🟡",
    tierName: "Strained",
    textColor: "text-amber-300",
    surfaceAccent: "border-amber-400/25 bg-amber-400/[0.07]",
    Icon: AlertTriangle,
  },
  red: {
    emoji: "🔴",
    tierName: "Overwhelmed",
    textColor: "text-rose-300",
    surfaceAccent: "border-rose-400/25 bg-rose-400/[0.07]",
    Icon: HeartHandshake,
  },
};

interface MoodStatusIndicatorProps {
  status: WellnessStatus;
  statusLabel?: string;
  compact?: boolean;
}

export const MoodStatusIndicator: React.FC<MoodStatusIndicatorProps> = ({
  status,
  statusLabel,
  compact = false,
}) => {
  const meta = STATUS_META[status];
  const { Icon } = meta;

  if (compact) {
    return (
      <span
        className={`inline-flex items-center gap-1.5 text-xs font-medium ${meta.textColor} whitespace-nowrap`}
      >
        <span aria-hidden="true">{meta.emoji}</span>
        <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>{statusLabel || meta.tierName}</span>
      </span>
    );
  }

  return (
    <div
      className={`inline-flex items-center gap-2.5 rounded-xl border px-3.5 py-2 ${meta.surfaceAccent}`}
    >
      <span className="text-base leading-none" aria-hidden="true">
        {meta.emoji}
      </span>
      <Icon className={`h-4 w-4 shrink-0 ${meta.textColor}`} aria-hidden="true" />
      <div className="flex items-baseline gap-2">
        <span className={`text-sm font-semibold ${meta.textColor}`}>
          {meta.tierName}
        </span>
        {statusLabel && (
          <>
            <span className="text-slate-500" aria-hidden="true">
              ·
            </span>
            <span className="text-xs font-medium text-slate-200">
              {statusLabel}
            </span>
          </>
        )}
      </div>
    </div>
  );
};
