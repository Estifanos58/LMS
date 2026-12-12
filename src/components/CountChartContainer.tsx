import Link from "next/link";
import CountChart from "./CountChart";
import prisma from "@/lib/prisma";

const CountChartContainer = async () => {
  const data = await prisma.student.groupBy({
    by: ["sex"],
    _count: true,
  });

  const boys = data.find((d) => d.sex === "MALE")?._count || 0;
  const girls = data.find((d) => d.sex === "FEMALE")?._count || 0;
  const total = boys + girls;
  const boysPct = total > 0 ? Math.round((boys / total) * 100) : 0;
  const girlsPct = total > 0 ? Math.round((girls / total) * 100) : 0;

  return (
    <div className="bg-white dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800/80 rounded-2xl w-full h-full p-5 flex flex-col justify-between shadow-sm shadow-slate-900/[0.02] dark:shadow-none">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Student Enrollment
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
            {total} total learners
          </p>
        </div>
        <Link
          href="/list/students"
          className="text-xs font-medium text-sky-600 dark:text-sky-400 hover:text-sky-700 dark:hover:text-sky-300 transition-colors whitespace-nowrap shrink-0"
        >
          View all →
        </Link>
      </div>

      <CountChart boys={boys} girls={girls} />

      <div className="grid grid-cols-2 gap-4 pt-3 border-t border-slate-100 dark:border-slate-800/80">
        <div className="flex items-center gap-2.5">
          <span className="w-2.5 h-2.5 rounded-sm bg-sky-500 shrink-0" aria-hidden="true" />
          <div className="min-w-0">
            <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 tabular-nums leading-tight">
              {boys}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              Boys · {boysPct}%
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2.5">
          <span className="w-2.5 h-2.5 rounded-sm bg-amber-400 shrink-0" aria-hidden="true" />
          <div className="min-w-0">
            <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 tabular-nums leading-tight">
              {girls}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              Girls · {girlsPct}%
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CountChartContainer;