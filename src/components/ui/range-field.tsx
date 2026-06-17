"use client";

import { cn } from "@/lib/utils";

type RangeFieldProps = {
  label: string;
  hint?: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  suffix?: string;
  labels?: string[];
  onChange: (value: number) => void;
};

export function RangeField({
  label,
  hint,
  value,
  min,
  max,
  step = 1,
  suffix,
  labels,
  onChange
}: RangeFieldProps) {
  const displayLabel = labels?.[value - min] ?? `${value}${suffix ? ` ${suffix}` : ""}`;

  return (
    <div className="space-y-2 rounded-xl border border-slate-200/80 bg-muted/40 p-3 dark:border-slate-700/80">
      <div className="flex items-center justify-between gap-2">
        <div>
          <p className="text-sm font-medium">{label}</p>
          {hint ? <p className="text-xs text-muted-foreground">{hint}</p> : null}
        </div>
        <span className="rounded-full bg-primary/15 px-2.5 py-0.5 text-xs font-semibold text-primary">
          {displayLabel}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className={cn(
          "h-2 w-full cursor-pointer appearance-none rounded-full bg-slate-200 accent-primary",
          "dark:bg-slate-700 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:w-4",
          "[&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-primary"
        )}
      />
      {labels ? (
        <div className="flex justify-between text-[10px] text-muted-foreground">
          <span>{labels[0]}</span>
          <span>{labels[labels.length - 1]}</span>
        </div>
      ) : null}
    </div>
  );
}
