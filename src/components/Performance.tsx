"use client";

import { PieChart, Pie, ResponsiveContainer } from "recharts";
import { useDarkMode } from "./ThemeToggle";

const Performance = () => {
  const isDark = useDarkMode();
  const data = [
    { name: "Achieved", value: 92, fill: isDark ? "#38bdf8" : "#0284c7" },
    { name: "Remaining", value: 8, fill: isDark ? "#1e293b" : "#e2e8f0" },
  ];

  return (
    <div className="bg-white dark:bg-[#0f172a] border border-slate-200/85 dark:border-slate-800/90 p-4 sm:p-5 rounded-2xl h-72 sm:h-80 relative flex flex-col">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-semibold text-slate-900 dark:text-slate-50">
          Performance
        </h2>
        <span className="text-xs text-slate-500 dark:text-slate-400">
          Academic index
        </span>
      </div>
      <div className="flex-1 min-h-0">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              dataKey="value"
              startAngle={180}
              endAngle={0}
              data={data}
              cx="50%"
              cy="65%"
              innerRadius="62%"
              outerRadius="84%"
              stroke="none"
            />
          </PieChart>
        </ResponsiveContainer>
      </div>
      <div className="pointer-events-none absolute top-[54%] left-1/2 -translate-x-1/2 -translate-y-1/2 text-center">
        <p className="text-3xl font-semibold tracking-tight text-slate-900 dark:text-slate-50 tabular-nums">
          9.2
        </p>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          of 10 max score
        </p>
      </div>
      <p className="text-xs font-medium text-slate-500 dark:text-slate-400 text-center pb-1">
        1st Semester – 2nd Semester
      </p>
    </div>
  );
};

export default Performance;