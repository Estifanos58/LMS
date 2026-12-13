"use client";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { useDarkMode } from "./ThemeToggle";

const data = [
  { name: "Jan", income: 4000, expense: 2400 },
  { name: "Feb", income: 3000, expense: 1398 },
  { name: "Mar", income: 2000, expense: 9800 },
  { name: "Apr", income: 2780, expense: 3908 },
  { name: "May", income: 1890, expense: 4800 },
  { name: "Jun", income: 2390, expense: 3800 },
  { name: "Jul", income: 3490, expense: 4300 },
  { name: "Aug", income: 3490, expense: 4300 },
  { name: "Sep", income: 3490, expense: 4300 },
  { name: "Oct", income: 3490, expense: 4300 },
  { name: "Nov", income: 3490, expense: 4300 },
  { name: "Dec", income: 3490, expense: 4300 },
];

const FinanceChart = () => {
  const isDark = useDarkMode();

  return (
    <div className="bg-white dark:bg-[#0f172a] border border-slate-200/85 dark:border-slate-800/90 rounded-2xl w-full h-full p-4 sm:p-5 flex flex-col">
      <div className="flex items-start justify-between gap-4 mb-3">
        <div>
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-50">
            Finance Overview
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Monthly tuition income vs. operational expenses
          </p>
        </div>
        <span className="text-xs font-mono tabular-nums text-slate-400 dark:text-slate-500 shrink-0">
          FY 2024/25
        </span>
      </div>
      <div className="flex-1 h-[240px] sm:h-[280px] min-h-[240px]">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart
            data={data}
            margin={{
              top: 8,
              right: 8,
              left: 0,
              bottom: 4,
            }}
          >
            <CartesianGrid
              strokeDasharray="3 3"
              vertical={false}
              stroke={isDark ? "#1e293b" : "#e2e8f0"}
            />
            <XAxis
              dataKey="name"
              axisLine={false}
              interval="preserveStartEnd"
              tick={{ fill: isDark ? "#94a3b8" : "#64748b", fontSize: 11 }}
              tickLine={false}
              tickMargin={8}
            />
            <YAxis
              width={40}
              axisLine={false}
              tick={{ fill: isDark ? "#94a3b8" : "#64748b", fontSize: 11 }}
              tickLine={false}
              tickMargin={6}
              tickFormatter={(value) => `$${Math.round(Number(value) / 1000)}k`}
            />
            <Tooltip
              formatter={(value: number) => `$${Number(value).toLocaleString()}`}
              contentStyle={{
                borderRadius: "12px",
                backgroundColor: isDark ? "#0f172a" : "#ffffff",
                border: `1px solid ${isDark ? "#334155" : "#e2e8f0"}`,
                color: isDark ? "#f8fafc" : "#0f172a",
                boxShadow: isDark
                  ? "0 8px 20px rgba(0, 0, 0, 0.45)"
                  : "0 6px 16px rgba(15, 23, 42, 0.08)",
                fontSize: "12px",
              }}
            />
            <Legend
              align="left"
              verticalAlign="top"
              wrapperStyle={{
                paddingBottom: "16px",
                fontSize: "12px",
                color: isDark ? "#cbd5e1" : "#475569",
              }}
            />
            <Line
              name="Income"
              type="monotone"
              dataKey="income"
              stroke={isDark ? "#38bdf8" : "#0284c7"}
              strokeWidth={2.5}
              dot={false}
              activeDot={{ r: 5 }}
            />
            <Line
              name="Expense"
              type="monotone"
              dataKey="expense"
              stroke={isDark ? "#cbd5e1" : "#0f172a"}
              strokeWidth={2.5}
              dot={false}
              activeDot={{ r: 5 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default FinanceChart;