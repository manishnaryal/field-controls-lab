"use client";

type SliderControlProps = {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  unit?: string;
  compact?: boolean;
  onChange: (value: number) => void;
};

export function SliderControl({ label, value, min, max, step, unit = "", compact = false, onChange }: SliderControlProps) {
  return (
    <label className={`block rounded-lg border border-slate-200 bg-white ${compact ? "p-3" : "p-4"}`}>
      <div className="flex items-center justify-between gap-4">
        <span className="text-sm font-semibold text-ink">{label}</span>
        <span className="rounded-md bg-slate-100 px-2 py-1 text-xs font-semibold tabular-nums text-slate-700">
          {value.toFixed(step < 0.1 ? 2 : 1)}{unit}
        </span>
      </div>
      <input
        className={`${compact ? "mt-2" : "mt-4"} w-full`}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
      />
    </label>
  );
}
