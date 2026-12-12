import Announcements from "@/components/Announcements";
import BigCalendarContainer from "@/components/BigCalendarContainer";
import { getAuthSession } from "@/lib/auth";
import Link from "next/link";

const TeacherPage = async () => {
  const { userId } = await getAuthSession();

  return (
    <div className="p-4 lg:p-6 flex flex-col gap-6">
      {/* PAGE HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
            Teacher Workspace
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            2024–2025 Academic Term · Weekly teaching timetable and class notices
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <Link
            href="/list/exams"
            className="h-9 px-3.5 inline-flex items-center text-xs font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
          >
            Exams
          </Link>
          <Link
            href="/list/assignments"
            className="h-9 px-3.5 inline-flex items-center text-xs font-medium text-white dark:text-slate-950 bg-slate-900 dark:bg-slate-100 rounded-lg hover:bg-slate-800 dark:hover:bg-slate-200 transition-colors whitespace-nowrap shrink-0"
          >
            Assignments
          </Link>
        </div>
      </div>

      {/* MAIN GRID */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
          <div className="flex items-center justify-between gap-4 mb-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                Teaching Schedule
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Current week classes and room blocks
              </p>
            </div>
            <Link
              href="/list/lessons"
              className="text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white underline underline-offset-4 decoration-slate-300 dark:decoration-slate-600 hover:decoration-slate-900 dark:hover:decoration-slate-200 whitespace-nowrap shrink-0"
            >
              All lessons
            </Link>
          </div>
          <BigCalendarContainer type="teacherId" id={userId!} />
        </div>

        <div className="xl:col-span-4 flex flex-col gap-6">
          <Announcements />
        </div>
      </div>
    </div>
  );
};

export default TeacherPage;