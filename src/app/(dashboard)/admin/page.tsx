import AdminActivityStream from "@/components/AdminActivityStream";
import Announcements from "@/components/Announcements";
import AttendanceChartContainer from "@/components/AttendanceChartContainer";
import CountChartContainer from "@/components/CountChartContainer";
import EventCalendarContainer from "@/components/EventCalendarContainer";
import ExportCsvButton from "@/components/ExportCsvButton";
import FinanceChart from "@/components/FinanceChart";
import UserCard from "@/components/UserCard";
import { getRecentActivities } from "@/lib/activityStream";
import Link from "next/link";

const AdminPage = async ({
  searchParams,
}: {
  searchParams: { [keys: string]: string | undefined };
}) => {
  const initialActivities = await getRecentActivities(18);

  return (
    <div className="p-3 sm:p-4 lg:p-6 flex flex-col gap-5 sm:gap-6">
      {/* PAGE HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-1">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-50">
            Admin Overview
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            2024–2025 Academic Term · Enrollment, attendance, and school operations
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <ExportCsvButton entity="students" label="Export Students CSV" />
          <Link
            href="/list/announcements"
            className="h-9 px-3.5 inline-flex items-center text-xs font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-[#0f172a] border border-slate-200/85 dark:border-slate-800/90 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/70 transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500/40"
          >
            Announcements
          </Link>
          <Link
            href="/list/students"
            className="h-9 px-3.5 inline-flex items-center text-xs font-semibold text-white dark:text-slate-950 bg-slate-900 dark:bg-sky-500 rounded-xl hover:bg-slate-800 dark:hover:bg-sky-400 transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500/40"
          >
            Manage Students
          </Link>
        </div>
      </div>

      {/* MAIN GRID */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 sm:gap-6 items-start">
        {/* LEFT COLUMN */}
        <div className="xl:col-span-8 flex flex-col gap-5 sm:gap-6 min-w-0">
          {/* KPI CARDS */}
          <div className="grid grid-cols-1 min-[420px]:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            <UserCard type="admin" />
            <UserCard type="teacher" />
            <UserCard type="student" />
            <UserCard type="parent" />
          </div>

          {/* MIDDLE CHARTS */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6">
            <div className="lg:col-span-5 min-h-[340px] sm:min-h-[380px] min-w-0">
              <CountChartContainer />
            </div>
            <div className="lg:col-span-7 min-h-[340px] sm:min-h-[380px] min-w-0">
              <AttendanceChartContainer />
            </div>
          </div>

          {/* FINANCE CHART */}
          <div className="w-full h-[340px] sm:h-[400px] min-w-0">
            <FinanceChart />
          </div>
        </div>

        {/* RIGHT SIDEBAR */}
        <div className="xl:col-span-4 flex flex-col gap-5 sm:gap-6 min-w-0">
          <EventCalendarContainer searchParams={searchParams} />
          <Announcements />
        </div>
      </div>

      {/* REAL-TIME ACTIVITY STREAM */}
      <AdminActivityStream initialActivities={initialActivities} />
    </div>
  );
};

export default AdminPage;