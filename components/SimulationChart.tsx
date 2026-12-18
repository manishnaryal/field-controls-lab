"use client";

import { useSyncExternalStore } from "react";
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";
import type { SimulationSample } from "@/lib/simulations/realWorldPid";

type SimulationChartProps = {
  data: SimulationSample[];
  type: "response" | "actuator" | "effort";
  variant?: "card" | "embedded";
  heightClassName?: string;
};

const chartConfig = {
  response: {
    title: "Target vs actual response",
    lines: [
      { dataKey: "target", name: "Target", color: "#101820" },
      { dataKey: "actual", name: "Actual", color: "#b63c21" },
      { dataKey: "measured", name: "Measured", color: "#3f5666" }
    ]
  },
  actuator: {
    title: "Command vs actuator feedback",
    lines: [
      { dataKey: "command", name: "Command", color: "#101820" },
      { dataKey: "actuator", name: "Actuator feedback", color: "#b63c21" }
    ]
  },
  effort: {
    title: "Control effort and load",
    lines: [
      { dataKey: "controlEffort", name: "Raw control effort", color: "#865120" },
      { dataKey: "load", name: "Load disturbance", color: "#3f5666" },
      { dataKey: "secondary", name: "Secondary/coupled state", color: "#52647c" }
    ]
  }
};

export function SimulationChart({ data, type, variant = "card", heightClassName = "h-72" }: SimulationChartProps) {
  const mounted = useSyncExternalStore(
    () => () => undefined,
    () => true,
    () => false
  );
  const config = chartConfig[type];

  return (
    <section className={variant === "card" ? "rounded-lg border border-slate-200 bg-white p-4 shadow-card" : ""}>
      <h3 className="text-sm font-semibold text-ink">{config.title}</h3>
      <div className={`mt-3 ${heightClassName}`}>
        {mounted ? (
          <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={240} initialDimension={{ width: 280, height: 240 }}>
            <LineChart data={data} margin={{ top: 10, right: 16, bottom: 0, left: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="time" tick={{ fontSize: 12 }} tickLine={false} unit="s" />
              <YAxis tick={{ fontSize: 12 }} tickLine={false} width={42} />
              <Tooltip
                contentStyle={{ borderRadius: 8, border: "1px solid #e2e8f0", boxShadow: "0 12px 30px rgba(16, 24, 32, 0.08)" }}
                labelFormatter={(label) => `${label}s`}
              />
              <Legend />
              {config.lines.map((line) => (
                <Line
                  key={line.dataKey}
                  type="monotone"
                  dataKey={line.dataKey}
                  name={line.name}
                  stroke={line.color}
                  strokeWidth={2}
                  dot={false}
                  isAnimationActive={false}
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <div className="h-full rounded-md bg-slate-100" />
        )}
      </div>
    </section>
  );
}
