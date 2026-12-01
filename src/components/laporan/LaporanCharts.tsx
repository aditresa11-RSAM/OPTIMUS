import React from "react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  LabelList,
} from "recharts";
import { MonthColumn } from "./laporanAggregation";

interface InmChartProps {
  title: string;
  prevYear: string;
  currYear: string;
  monthCols: MonthColumn[];
  prevValues: Array<number | null>;
  currValues: Array<number | null>;
  targetNum: number;
  useBar?: boolean;
}

export const InmComparisonChart: React.FC<InmChartProps> = ({
  title,
  prevYear,
  currYear,
  monthCols,
  prevValues,
  currValues,
  targetNum,
}) => {
  const data = monthCols.map((m, idx) => ({
    name: m.short,
    [prevYear]: prevValues[idx] ?? 0,
    [currYear]: currValues[idx] ?? 0,
    Standar: targetNum,
  }));

  const maxVal = Math.max(
    100,
    targetNum,
    ...prevValues.map((v) => v ?? 0),
    ...currValues.map((v) => v ?? 0),
  );
  const yDomain: [number, number] = [0, Math.ceil(maxVal / 10) * 10];

  return (
    <div
      contentEditable={false}
      className="border border-slate-300/90 rounded-xl bg-gradient-to-b from-[#f8fafc] to-[#eef2f6] px-4 py-3 my-2.5 shadow-xs break-inside-avoid select-none"
    >
      <p className="text-center text-[10.5pt] font-bold text-slate-900 uppercase mb-2 leading-[1.35]">
        {title}
      </p>
      <div className="w-full h-[215px]">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 22, right: 22, left: 0, bottom: 4 }}>
            <defs>
              <filter id="inmLineShadow3d" x="-10%" y="-10%" width="120%" height="140%">
                <feDropShadow dx="0" dy="2.5" stdDeviation="2" floodColor="#0f172a" floodOpacity="0.2" />
              </filter>
            </defs>
            <CartesianGrid vertical={false} stroke="#e2e8f0" />
            <XAxis
              dataKey="name"
              interval={0}
              axisLine={{ stroke: "#64748b", strokeWidth: 1.5 }}
              tickLine={false}
              tick={{ fontSize: 10.5, fill: "#0f172a", fontWeight: 700, fontFamily: "Arial" }}
            />
            <YAxis
              domain={yDomain}
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 10, fill: "#64748b", fontWeight: 700, fontFamily: "Arial" }}
            />
            <Tooltip
              contentStyle={{ fontSize: "11px", fontFamily: "Arial", borderRadius: "8px" }}
            />
            <Legend wrapperStyle={{ fontSize: "11px", fontFamily: "Arial", paddingTop: "4px" }} />
            <Line
              type="monotone"
              dataKey={prevYear}
              stroke="#0f172a"
              strokeWidth={2.5}
              dot={{ r: 3.5, fill: "#0f172a", stroke: "#ffffff", strokeWidth: 1.5 }}
              activeDot={{ r: 5 }}
              isAnimationActive={false}
              filter="url(#inmLineShadow3d)"
            />
            <Line
              type="monotone"
              dataKey={currYear}
              stroke="#10a37f"
              strokeWidth={3}
              dot={{ r: 4, fill: "#10a37f", stroke: "#ffffff", strokeWidth: 1.5 }}
              activeDot={{ r: 5.5 }}
              isAnimationActive={false}
              filter="url(#inmLineShadow3d)"
            >
              <LabelList
                dataKey={currYear}
                position="top"
                offset={7}
                style={{ fontSize: 9.5, fill: "#0f172a", fontWeight: 700, fontFamily: "Arial" }}
              />
            </Line>
            <Line
              type="monotone"
              dataKey="Standar"
              stroke="#f59e0b"
              strokeWidth={2.5}
              strokeDasharray="6 4"
              dot={{ r: 3.5, fill: "#f59e0b", stroke: "#ffffff", strokeWidth: 1.5 }}
              isAnimationActive={false}
            >
              <LabelList
                dataKey="Standar"
                position="top"
                offset={7}
                style={{ fontSize: 9, fill: "#b45309", fontWeight: 700, fontFamily: "Arial" }}
              />
            </Line>
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

interface SingleTargetChartProps {
  title: string;
  labels: string[];
  values: Array<number | null>;
  targetNum: number;
  compact?: boolean;
  size?: "compact" | "normal" | "large";
}

export const SingleTargetLineChart: React.FC<SingleTargetChartProps> = ({
  title,
  labels,
  values,
  targetNum,
  compact = false,
  size,
}) => {
  const resolvedSize: "compact" | "normal" | "large" =
    size || (compact ? "compact" : "normal");
  const isAnnual = labels.length > 6;

  const data = labels.map((lbl, idx) => ({
    name: lbl,
    Capaian: values[idx] ?? 0,
    Standar: targetNum,
  }));

  const maxVal = Math.max(100, targetNum, ...values.map((v) => v ?? 0));
  const yDomain: [number, number] = [0, Math.ceil(maxVal / 10) * 10];

  const heightClass =
    resolvedSize === "large"
      ? isAnnual
        ? "w-full h-[265px]"
        : "w-full h-[230px]"
      : resolvedSize === "compact"
        ? "w-full h-[155px]"
        : "w-full h-[215px]";

  const boxClass =
    resolvedSize === "large"
      ? "border border-slate-300/90 rounded-xl bg-gradient-to-b from-[#f8fafc] to-[#eef2f6] px-4 py-3.5 my-2.5 shadow-xs break-inside-avoid select-none"
      : resolvedSize === "compact"
        ? "border border-slate-300/90 rounded-lg bg-gradient-to-b from-[#f8fafc] to-[#eef2f6] p-2 shadow-xs break-inside-avoid select-none"
        : "border border-slate-300/90 rounded-xl bg-gradient-to-b from-[#f8fafc] to-[#eef2f6] px-4 py-3 my-2.5 shadow-xs break-inside-avoid select-none";

  const titleClass =
    resolvedSize === "large"
      ? "text-center font-bold text-slate-900 uppercase mb-2.5 text-[11pt] leading-[1.35]"
      : resolvedSize === "compact"
        ? "text-center font-bold text-slate-800 uppercase mb-1.5 text-[9.5px] line-clamp-2"
        : "text-center font-bold text-slate-900 uppercase mb-2 text-[10.5pt] leading-[1.35]";

  const tickSize = resolvedSize === "large" ? 10.5 : resolvedSize === "compact" ? 9 : 10.5;
  const labelFontSize = resolvedSize === "large" ? 10 : resolvedSize === "compact" ? 8.5 : 9.5;

  return (
    <div contentEditable={false} className={boxClass}>
      <p className={titleClass}>{title}</p>
      <div className={heightClass}>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart
            data={data}
            margin={
              resolvedSize === "large"
                ? { top: 22, right: 22, left: 0, bottom: 6 }
                : { top: 22, right: 20, left: 0, bottom: 4 }
            }
          >
            <defs>
              <filter id="singleTargetLineShadow3d" x="-10%" y="-10%" width="120%" height="140%">
                <feDropShadow dx="0" dy="2.5" stdDeviation="2" floodColor="#0f172a" floodOpacity="0.2" />
              </filter>
            </defs>
            <CartesianGrid vertical={false} stroke="#e2e8f0" />
            <XAxis
              dataKey="name"
              interval={0}
              axisLine={{ stroke: "#64748b", strokeWidth: 1.5 }}
              tickLine={false}
              tick={{ fontSize: tickSize, fill: "#0f172a", fontWeight: 700, fontFamily: "Arial" }}
            />
            <YAxis
              domain={yDomain}
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 10, fill: "#64748b", fontWeight: 700, fontFamily: "Arial" }}
            />
            <Tooltip
              contentStyle={{ fontSize: "11px", fontFamily: "Arial", borderRadius: "8px" }}
            />
            <Legend
              wrapperStyle={{
                fontSize: resolvedSize === "large" ? "11.5px" : "11px",
                paddingTop: "4px",
                fontFamily: "Arial",
              }}
            />
            <Line
              type="monotone"
              dataKey="Standar"
              stroke="#f59e0b"
              strokeWidth={resolvedSize === "large" ? 2.5 : 2.2}
              strokeDasharray="6 4"
              dot={{
                r: resolvedSize === "large" ? 3.5 : 3,
                fill: "#f59e0b",
                stroke: "#ffffff",
                strokeWidth: 1.5,
              }}
              isAnimationActive={false}
            >
              <LabelList
                dataKey="Standar"
                position="top"
                offset={7}
                style={{
                  fontSize: labelFontSize,
                  fill: "#b45309",
                  fontWeight: 700,
                  fontFamily: "Arial",
                }}
              />
            </Line>
            <Line
              type="monotone"
              dataKey="Capaian"
              stroke="#10a37f"
              strokeWidth={resolvedSize === "large" ? 3 : 2.8}
              dot={{
                r: resolvedSize === "large" ? 4.5 : 4,
                fill: "#10a37f",
                stroke: "#ffffff",
                strokeWidth: 1.5,
              }}
              activeDot={{ r: 5.5 }}
              isAnimationActive={false}
              filter="url(#singleTargetLineShadow3d)"
            >
              <LabelList
                dataKey="Capaian"
                position="top"
                offset={7}
                style={{
                  fontSize: labelFontSize,
                  fill: "#0f172a",
                  fontWeight: 700,
                  fontFamily: "Arial",
                }}
              />
            </Line>
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export const IkpPieChartBox: React.FC<{
  title: string;
  items: Array<{ name: string; value: number; color: string }>;
}> = ({ title, items }) => {
  const total = items.reduce((acc, x) => acc + x.value, 0);
  const chartData = total > 0 ? items : [{ name: "Nihil (0)", value: 1, color: "#cbd5e1" }];

  return (
    <div
      contentEditable={false}
      className="border border-slate-300/90 rounded-xl bg-gradient-to-b from-[#f8fafc] to-[#eef2f6] p-3 my-3 shadow-xs break-inside-avoid select-none"
    >
      <p className="text-center text-[11px] font-bold text-slate-800 uppercase mb-2">{title}</p>
      <div className="w-full h-[210px]">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={chartData}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              outerRadius={68}
              isAnimationActive={false}
              label={({ name, value }) => (total > 0 ? `${name}: ${value}` : "0 Laporan")}
            >
              {chartData.map((entry, idx) => (
                <Cell key={idx} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip contentStyle={{ fontSize: "11px" }} />
            <Legend wrapperStyle={{ fontSize: "10.5px" }} />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export const IkpTrendLineChart: React.FC<{
  title: string;
  rows: Array<{
    monthUpper: string;
    knc: number;
    ktc: number;
    ktd: number;
    kpc: number;
    sentinel: number;
  }>;
}> = ({ title, rows }) => {
  return (
    <div
      contentEditable={false}
      className="border border-slate-300/90 rounded-xl bg-gradient-to-b from-[#f8fafc] to-[#eef2f6] px-4 py-3 my-3 shadow-xs break-inside-avoid select-none"
    >
      <p className="text-center text-[10.5pt] font-bold text-slate-900 uppercase mb-2">{title}</p>
      <div className="w-full h-[215px]">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={rows} margin={{ top: 22, right: 20, left: 0, bottom: 4 }}>
            <defs>
              <filter id="ikpTrendLineShadow3d" x="-10%" y="-10%" width="120%" height="140%">
                <feDropShadow dx="0" dy="2" stdDeviation="1.8" floodColor="#0f172a" floodOpacity="0.18" />
              </filter>
            </defs>
            <CartesianGrid vertical={false} stroke="#e2e8f0" />
            <XAxis
              dataKey="monthUpper"
              interval={0}
              axisLine={{ stroke: "#64748b", strokeWidth: 1.5 }}
              tickLine={false}
              tick={{ fontSize: 10, fill: "#0f172a", fontWeight: 700, fontFamily: "Arial" }}
            />
            <YAxis
              allowDecimals={false}
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 10, fill: "#64748b", fontWeight: 700, fontFamily: "Arial" }}
            />
            <Tooltip
              contentStyle={{ fontSize: "11px", fontFamily: "Arial", borderRadius: "8px" }}
            />
            <Legend wrapperStyle={{ fontSize: "10.5px", fontFamily: "Arial", paddingTop: "4px" }} />
            <Line
              type="monotone"
              dataKey="knc"
              name="KNC"
              stroke="#2563eb"
              strokeWidth={2.5}
              dot={{ r: 3.5, fill: "#2563eb", stroke: "#ffffff", strokeWidth: 1.5 }}
              isAnimationActive={false}
              filter="url(#ikpTrendLineShadow3d)"
            />
            <Line
              type="monotone"
              dataKey="ktc"
              name="KTC"
              stroke="#10a37f"
              strokeWidth={2.5}
              dot={{ r: 3.5, fill: "#10a37f", stroke: "#ffffff", strokeWidth: 1.5 }}
              isAnimationActive={false}
              filter="url(#ikpTrendLineShadow3d)"
            />
            <Line
              type="monotone"
              dataKey="ktd"
              name="KTD"
              stroke="#f59e0b"
              strokeWidth={2.5}
              dot={{ r: 3.5, fill: "#f59e0b", stroke: "#ffffff", strokeWidth: 1.5 }}
              isAnimationActive={false}
              filter="url(#ikpTrendLineShadow3d)"
            />
            <Line
              type="monotone"
              dataKey="kpc"
              name="KPC"
              stroke="#06b6d4"
              strokeWidth={2.5}
              dot={{ r: 3.5, fill: "#06b6d4", stroke: "#ffffff", strokeWidth: 1.5 }}
              isAnimationActive={false}
              filter="url(#ikpTrendLineShadow3d)"
            />
            <Line
              type="monotone"
              dataKey="sentinel"
              name="SENTINEL"
              stroke="#dc2626"
              strokeWidth={2.5}
              dot={{ r: 3.5, fill: "#dc2626", stroke: "#ffffff", strokeWidth: 1.5 }}
              isAnimationActive={false}
              filter="url(#ikpTrendLineShadow3d)"
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export const IkpGroupedBarChart: React.FC<{
  title: string;
  categories: string[];
  monthNames: string[];
  matrix: number[][]; // [categoryIdx][monthIdx]
}> = ({ title, categories, monthNames, matrix }) => {
  const palette = [
    "#f59e0b",
    "#0f172a",
    "#10a37f",
    "#ef4444",
    "#06b6d4",
    "#7c3aed",
    "#2563eb",
    "#f97316",
  ];
  const data = categories.map((cat, cIdx) => {
    const row: Record<string, any> = {
      kategori: cat.length > 18 ? `${cat.slice(0, 16)}…` : cat,
    };
    monthNames.forEach((m, mIdx) => {
      row[m] = matrix[cIdx]?.[mIdx] ?? 0;
    });
    return row;
  });

  if (data.length === 0) {
    return null;
  }

  return (
    <div
      contentEditable={false}
      className="border border-slate-300/90 rounded-xl bg-gradient-to-b from-[#f8fafc] to-[#eef2f6] px-4 py-3.5 my-3 shadow-xs break-inside-avoid select-none"
    >
      <p className="text-center text-[11px] font-bold text-slate-800 uppercase mb-2">{title}</p>
      <div className="w-full h-[230px]">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 22, right: 18, left: -4, bottom: 12 }}>
            <CartesianGrid vertical={false} stroke="#e2e8f0" />
            <XAxis
              dataKey="kategori"
              interval={0}
              axisLine={{ stroke: "#64748b", strokeWidth: 1.5 }}
              tickLine={false}
              tick={{ fontSize: 9.5, fill: "#0f172a", fontWeight: 700, fontFamily: "Arial" }}
            />
            <YAxis
              allowDecimals={false}
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 10, fill: "#64748b", fontWeight: 700, fontFamily: "Arial" }}
            />
            <Tooltip
              contentStyle={{ fontSize: "11px", fontFamily: "Arial", borderRadius: "8px" }}
            />
            <Legend wrapperStyle={{ fontSize: "10.5px", fontFamily: "Arial", paddingTop: "6px" }} />
            {monthNames.map((m, idx) => (
              <Line
                key={m}
                type="monotone"
                dataKey={m}
                stroke={palette[idx % palette.length]}
                strokeWidth={2.5}
                dot={{ r: 3.5, fill: palette[idx % palette.length], stroke: "#ffffff", strokeWidth: 1.5 }}
                isAnimationActive={false}
              >
                <LabelList
                  dataKey={m}
                  position="top"
                  offset={6}
                  style={{ fontSize: 9, fill: "#0f172a", fontWeight: 700, fontFamily: "Arial" }}
                />
              </Line>
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
