"use client";

import * as React from "react";
import {
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
} from "recharts";

export type RadarDatum = {
  label: string;
  score: number;
};

function formatLabel(label: string) {
  const l = label.trim();
  if (l === "Proposta de Valor") return "Proposta";
  if (l === "Decisão Estratégica do Ciclo") return "Decisão";
  if (l === "Critério de Escolha") return "Critério";
  return l;
}

export function NorthRadar({
  data,
  heightClass = "h-72",
  compactLabels = false,
  fixedSize,
  startAngle,
  endAngle,
  axisOrder,
}: {
  data: RadarDatum[];
  heightClass?: string;
  compactLabels?: boolean;
  fixedSize?: { width: number; height: number };
  startAngle?: number;
  endAngle?: number;
  axisOrder?: string[];
}) {
  // Evita renderizar o gráfico antes do layout estar pronto (reduz warning do Recharts).
  const [mounted, setMounted] = React.useState(false);
  React.useEffect(() => setMounted(true), []);

  const tickFontSize = compactLabels ? 10 : 12;
  const tickFormatter = (v: unknown) =>
    compactLabels ? formatLabel(String(v)) : String(v);

  const orderedData = React.useMemo(() => {
    if (!axisOrder || axisOrder.length === 0) return data;
    const idx = new Map(axisOrder.map((k, i) => [k, i]));
    return data
      .slice()
      .sort((a, b) => (idx.get(a.label) ?? 999) - (idx.get(b.label) ?? 999));
  }, [data, axisOrder]);

  const chart = (
    <RadarChart
      data={orderedData}
      outerRadius="78%"
      margin={{ top: 18, right: 18, bottom: 18, left: 18 }}
      {...(typeof startAngle === "number" ? { startAngle } : {})}
      {...(typeof endAngle === "number" ? { endAngle } : {})}
      {...(fixedSize ? { width: fixedSize.width, height: fixedSize.height } : {})}
    >
      <PolarGrid />
      <PolarAngleAxis
        dataKey="label"
        tick={{ fontSize: tickFontSize }}
        tickFormatter={tickFormatter}
      />
      <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fontSize: compactLabels ? 10 : 11 }} />
      <Radar dataKey="score" stroke="#0a0a0a" fill="#0a0a0a" fillOpacity={0.12} />
    </RadarChart>
  );

  return (
    <div className={`${heightClass} w-full min-h-[12rem]`}>
      {fixedSize ? (
        <div style={{ width: fixedSize.width, height: fixedSize.height }}>
          {mounted ? chart : null}
        </div>
      ) : (
        <ResponsiveContainer width="100%" height="100%">
          {mounted ? chart : null}
        </ResponsiveContainer>
      )}
    </div>
  );
}

