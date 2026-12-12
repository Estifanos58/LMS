"use client";

import {
  RadialBarChart,
  RadialBar,
  ResponsiveContainer,
} from "recharts";
import { useDarkMode } from "./ThemeToggle";

const CountChart = ({ boys, girls }: { boys: number; girls: number }) => {
  const isDark = useDarkMode();
  const total = boys + girls;
  const data = [
    {
      name: "Total",
      count: total,
      fill: isDark ? "#0f172a" : "#f8fafc",
    },
    {
      name: "Girls",
      count: girls,
      fill: "#fbbf24",
    },
    {
      name: "Boys",
      count: boys,
      fill: "#0ea5e9",
    },
  ];

  return (
    <div className="relative w-full h-64">
      <ResponsiveContainer width="100%" height="100%">
        <RadialBarChart
          cx="50%"
          cy="50%"
          innerRadius="48%"
          outerRadius="96%"
          barSize={24}
          data={data}
        >
          <RadialBar
            background={{ fill: isDark ? "#1e293b" : "#f1f5f9" }}
            dataKey="count"
            cornerRadius={6}
          />
        </RadialBarChart>
      </ResponsiveContainer>
      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-100 tabular-nums">
          {total}
        </span>
        <span className="text-[11px] text-slate-500 dark:text-slate-400">
          Students
        </span>
      </div>
    </div>
  );
};

export default CountChart;