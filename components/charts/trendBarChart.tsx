"use client";

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

type TrendPoint = { label: string; value: number };

function formatPoint(value: number, unit?: string): string {
  const formatted = value.toLocaleString();
  if (!unit) return formatted;
  return `${formatted} ${unit}${value === 1 ? "" : "s"}`;
}

function TrendTooltip({
  active,
  payload,
  unit,
}: {
  active?: boolean;
  payload?: readonly { payload?: TrendPoint }[];
  unit?: string;
}) {
  const point = payload?.[0]?.payload;
  if (!active || !point) return null;
  return (
    <div className="rounded-lg border border-border bg-surface px-3 py-2 text-sm shadow-md">
      <p className="text-ink-secondary">{point.label}</p>
      <p className="font-semibold text-ink-primary">{formatPoint(point.value, unit)}</p>
    </div>
  );
}

export function TrendBarChart({ data, unit }: { data: TrendPoint[]; unit?: string }) {
  return (
    <ResponsiveContainer width="100%" height={240}>
      <BarChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }} barSize={28}>
        <CartesianGrid vertical={false} stroke="var(--color-gridline)" strokeDasharray="0" />
        <XAxis
          dataKey="label"
          axisLine={{ stroke: "var(--color-baseline)" }}
          tickLine={false}
          tick={{ fill: "var(--color-ink-muted)", fontSize: 12 }}
        />
        <YAxis
          axisLine={false}
          tickLine={false}
          tick={{ fill: "var(--color-ink-muted)", fontSize: 12 }}
          width={40}
        />
        <Tooltip
          cursor={{ fill: "var(--color-page)" }}
          content={(props) => <TrendTooltip {...props} unit={unit} />}
        />
        <Bar dataKey="value" fill="var(--color-accent-500)" radius={[4, 4, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}
