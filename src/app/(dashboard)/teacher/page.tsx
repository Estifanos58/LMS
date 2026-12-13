import Announcements from "@/components/Announcements";
import BigCalendarContainer from "@/components/BigCalendarContainer";
import { getAuthSession } from "@/lib/auth";
import Link from "next/link";

const TeacherPage = async () => {
  const { userId } = await getAuthSession();

  return (
    <div className="p-3 sm:p-4 lg:p-6 flex flex-col gap-5 sm:gap-6">
      {/* PAGE HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-1">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-50">
            Teacher Workspace
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            2024–2025 Academic Term · Weekly teaching timetable and class notices
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <Link
            href="/list/exams"
            className="h-9 px-3.5 inline-flex items-center text-xs font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-[#0f172a] border border-slate-200/85 dark:border-slate-800/90 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/70 transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500/40"
          >
            Exams
          </Link>
          <Link
            href="/list/assignments"
            className="h-9 px-3.5 inline-flex items-center text-xs font-semibold text-white dark:text-slate-950 bg-slate-900 dark:bg-sky-500 rounded-xl hover:bg-slate-800 dark:hover:bg-sky-400 transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500/40"
          >
            Assignments
          </Link>
        </div>
      </div>

      {/* MAIN GRID */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 sm:gap-6 items-start">
        <div className="xl:col-span-8 min-w-0 bg-white dark:bg-[#0f172a] border border-slate-200/85 dark:border-slate-800/90 rounded-2xl p-4 sm:p-5">
          <div className="flex items-center justify-between gap-4 mb-4">
            <div className="min-w-0">
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-50">
                Teaching Schedule
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Current week classes and room blocks
              </p>
            </div>
            <Link
              href="/list/lessons"
              className="text-xs font-medium text-sky-600 dark:text-sky-400 hover:text-sky-700 dark:hover:text-sky-300 transition-colors duration-150 whitespace-nowrap shrink-0"
            >
              All lessons →
            </Link>
          </div>
          <BigCalendarContainer type="teacherId" id={userId!} />
        </div>

        <div className="xl:col-span-4 flex flex-col gap-5 sm:gap-6 min-w-0">
          <Announcements />
        </div>
      </div>
    </div>
  );
};

export default TeacherPage;