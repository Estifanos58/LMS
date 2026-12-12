"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { useDarkMode } from "./ThemeToggle";

const AttendanceChart = ({
  data,
}: {
  data: { name: string; present: number; absent: number }[];
}) => {
  const isDark = useDarkMode();

  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} barSize={18} barGap={6}>
        <CartesianGrid
          strokeDasharray="3 3"
          vertical={false}
          stroke={isDark ? "#1e293b" : "#e2e8f0"}
        />
        <XAxis
          dataKey="name"
          axisLine={false}
          tick={{ fill: isDark ? "#94a3b8" : "#64748b", fontSize: 12 }}
          tickLine={false}
        />
        <YAxis
          axisLine={false}
          tick={{ fill: isDark ? "#94a3b8" : "#64748b", fontSize: 12 }}
          tickLine={false}
          allowDecimals={false}
        />
        <Tooltip
          cursor={{ fill: isDark ? "#1e293b" : "#f8fafc" }}
          contentStyle={{
            borderRadius: "8px",
            backgroundColor: isDark ? "#0f172a" : "#ffffff",
            border: `1px solid ${isDark ? "#334155" : "#e2e8f0"}`,
            color: isDark ? "#f1f5f9" : "#0f172a",
            boxShadow: isDark
              ? "0 6px 16px rgba(0, 0, 0, 0.35)"
              : "0 4px 12px rgba(15, 23, 42, 0.06)",
            fontSize: "12px",
          }}
        />
        <Legend
          align="left"
          verticalAlign="top"
          iconType="square"
          iconSize={8}
          wrapperStyle={{
            paddingBottom: "16px",
            fontSize: "12px",
            color: isDark ? "#cbd5e1" : "#475569",
          }}
        />
        <Bar
          name="Present"
          dataKey="present"
          fill={isDark ? "#38bdf8" : "#0f172a"}
          radius={[6, 6, 0, 0]}
        />
        <Bar
          name="Absent"
          dataKey="absent"
          fill={isDark ? "#475569" : "#93c5fd"}
          radius={[6, 6, 0, 0]}
        />
      </BarChart>
    </ResponsiveContainer>
  );
};

export default AttendanceChart;