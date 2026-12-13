import Announcements from "@/components/Announcements";
import BigCalendarContainer from "@/components/BigCalendarContainer";
import FormContainer from "@/components/FormContainer";
import Performance from "@/components/Performance";
import StudentAttendanceCard from "@/components/StudentAttendanceCard";
import prisma from "@/lib/prisma";
import { getAuthSession } from "@/lib/auth";
import { Class, Student } from "@prisma/client";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

const SingleStudentPage = async ({
  params: { id },
}: {
  params: { id: string };
}) => {
  const { sessionClaims } = await getAuthSession();
  const role = (sessionClaims?.metadata as { role?: string })?.role;

  const student:
    | (Student & {
        class: Class & { _count: { lessons: number } };
      })
    | null = await prisma.student.findUnique({
    where: { id },
    include: {
      class: { include: { _count: { select: { lessons: true } } } },
    },
  });

  if (!student) {
    return notFound();
  }

  return (
    <div className="p-3 sm:p-4 lg:p-6 flex flex-col gap-5 sm:gap-6 xl:flex-row items-start">
      {/* LEFT */}
      <div className="w-full xl:w-2/3 flex flex-col gap-5 sm:gap-6 min-w-0">
        {/* TOP */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* USER INFO CARD */}
          <div className="lg:col-span-7 bg-white dark:bg-[#0f172a] border border-slate-200/85 dark:border-slate-800/90 p-4 sm:p-5 rounded-2xl flex flex-col sm:flex-row gap-4 sm:gap-5">
            <Image
              src={student.img || "/noAvatar.png"}
              alt={`${student.name} ${student.surname}`}
              width={112}
              height={112}
              className="w-20 h-20 sm:w-28 sm:h-28 mx-auto sm:mx-0 rounded-full object-cover ring-1 ring-slate-200 dark:ring-slate-700 shrink-0"
            />
            <div className="flex-1 min-w-0 flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-center justify-between gap-3">
                  <h1 className="text-xl font-semibold tracking-tight text-slate-900 dark:text-slate-50 truncate">
                    {student.name} {student.surname}
                  </h1>
                  {role === "admin" && (
                    <div className="shrink-0">
                      <FormContainer table="student" type="update" data={student} />
                    </div>
                  )}
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 break-words">
                  Enrolled Student · Class {student.class.name} · @{student.username}
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs text-slate-600 dark:text-slate-300 pt-3 border-t border-slate-100 dark:border-slate-800/80">
                <div className="flex items-center gap-2">
                  <span className="text-slate-400 dark:text-slate-500">Blood:</span>
                  <span className="font-medium text-slate-900 dark:text-slate-100">
                    {student.bloodType}
                  </span>
                </div>
                <div className="flex items-center gap-2 tabular-nums">
                  <span className="text-slate-400 dark:text-slate-500">DOB:</span>
                  <span className="font-medium text-slate-900 dark:text-slate-100">
                    {new Intl.DateTimeFormat("en-GB").format(student.birthday)}
                  </span>
                </div>
                <div className="flex items-center gap-2 min-w-0">
                  <span className="text-slate-400 dark:text-slate-500 shrink-0">Email:</span>
                  <span className="font-medium text-slate-900 dark:text-slate-100 truncate">
                    {student.email || "-"}
                  </span>
                </div>
                <div className="flex items-center gap-2 tabular-nums">
                  <span className="text-slate-400 dark:text-slate-500 shrink-0">Phone:</span>
                  <span className="font-medium text-slate-900 dark:text-slate-100">
                    {student.phone || "-"}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* METRIC CARDS */}
          <div className="lg:col-span-5 grid grid-cols-1 min-[380px]:grid-cols-2 gap-3 sm:gap-4">
            <div className="bg-white dark:bg-[#0f172a] border border-slate-200/85 dark:border-slate-800/90 p-3.5 sm:p-4 rounded-2xl flex items-start gap-2.5 sm:gap-3 min-w-0">
              <div className="h-9 w-9 rounded-xl bg-emerald-500/10 dark:bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="m9 12 2 2 4-4" />
                  <circle cx="12" cy="12" r="9" />
                </svg>
              </div>
              <Suspense
                fallback={
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    Loading...
                  </span>
                }
              >
                <StudentAttendanceCard id={student.id} />
              </Suspense>
            </div>
            <div className="bg-white dark:bg-[#0f172a] border border-slate-200/85 dark:border-slate-800/90 p-3.5 sm:p-4 rounded-2xl flex items-start gap-2.5 sm:gap-3 min-w-0">
              <div className="h-9 w-9 rounded-xl bg-sky-500/10 dark:bg-sky-500/15 text-sky-600 dark:text-sky-400 flex items-center justify-center shrink-0">
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
                  <path d="M6 12v5c3 3 9 3 12 0v-5" />
                </svg>
              </div>
              <div className="min-w-0">
                <h2 className="text-lg sm:text-xl font-semibold text-slate-900 dark:text-slate-50 tabular-nums truncate">
                  Grade {student.class?.name?.charAt(0) || student.gradeId}
                </h2>
                <span className="text-xs text-slate-500 dark:text-slate-400 block truncate">
                  Level
                </span>
              </div>
            </div>
            <div className="bg-white dark:bg-[#0f172a] border border-slate-200/85 dark:border-slate-800/90 p-3.5 sm:p-4 rounded-2xl flex items-start gap-2.5 sm:gap-3 min-w-0">
              <div className="h-9 w-9 rounded-xl bg-indigo-500/10 dark:bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <rect width="18" height="14" x="3" y="4" rx="2" />
                  <path d="M8 20h8" />
                  <path d="M12 18v2" />
                </svg>
              </div>
              <div className="min-w-0">
                <h2 className="text-lg sm:text-xl font-semibold text-slate-900 dark:text-slate-50 tabular-nums truncate">
                  {student.class._count.lessons}
                </h2>
                <span className="text-xs text-slate-500 dark:text-slate-400 block truncate">
                  Lessons
                </span>
              </div>
            </div>
            <div className="bg-white dark:bg-[#0f172a] border border-slate-200/85 dark:border-slate-800/90 p-3.5 sm:p-4 rounded-2xl flex items-start gap-2.5 sm:gap-3 min-w-0">
              <div className="h-9 w-9 rounded-xl bg-amber-500/10 dark:bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <rect width="7" height="7" x="3" y="3" rx="1.5" />
                  <rect width="7" height="7" x="14" y="3" rx="1.5" />
                  <rect width="7" height="7" x="14" y="14" rx="1.5" />
                  <rect width="7" height="7" x="3" y="14" rx="1.5" />
                </svg>
              </div>
              <div className="min-w-0">
                <h2 className="text-lg sm:text-xl font-semibold text-slate-900 dark:text-slate-50 truncate">
                  {student.class.name}
                </h2>
                <span className="text-xs text-slate-500 dark:text-slate-400 block truncate">
                  Class
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* SCHEDULE */}
        <div className="bg-white dark:bg-[#0f172a] border border-slate-200/85 dark:border-slate-800/90 rounded-2xl p-4 sm:p-5">
          <div className="mb-4">
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-50">
              Student Schedule
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Weekly class timetable for {student.class.name}
            </p>
          </div>
          <BigCalendarContainer type="classId" id={student.class.id} />
        </div>
      </div>

      {/* RIGHT */}
      <div className="w-full xl:w-1/3 flex flex-col gap-5 sm:gap-6 min-w-0">
        <div className="bg-white dark:bg-[#0f172a] border border-slate-200/85 dark:border-slate-800/90 p-4 sm:p-5 rounded-2xl">
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-50">
            Quick Directory Links
          </h2>
          <div className="mt-4 flex gap-2 flex-wrap text-xs">
            <Link
              className="px-3 py-2 rounded-xl border border-slate-200/85 dark:border-slate-800 bg-slate-50/90 dark:bg-[#080c14] text-slate-700 dark:text-slate-200 hover:border-sky-300 dark:hover:border-sky-500/40 hover:text-sky-700 dark:hover:text-sky-300 transition-colors duration-150 font-medium"
              href={`/list/lessons?classId=${student.class.id}`}
            >
              Student&apos;s Lessons
            </Link>
            <Link
              className="px-3 py-2 rounded-xl border border-slate-200/85 dark:border-slate-800 bg-slate-50/90 dark:bg-[#080c14] text-slate-700 dark:text-slate-200 hover:border-sky-300 dark:hover:border-sky-500/40 hover:text-sky-700 dark:hover:text-sky-300 transition-colors duration-150 font-medium"
              href={`/list/teachers?classId=${student.class.id}`}
            >
              Student&apos;s Teachers
            </Link>
            <Link
              className="px-3 py-2 rounded-xl border border-slate-200/85 dark:border-slate-800 bg-slate-50/90 dark:bg-[#080c14] text-slate-700 dark:text-slate-200 hover:border-sky-300 dark:hover:border-sky-500/40 hover:text-sky-700 dark:hover:text-sky-300 transition-colors duration-150 font-medium"
              href={`/list/exams?classId=${student.class.id}`}
            >
              Student&apos;s Exams
            </Link>
            <Link
              className="px-3 py-2 rounded-xl border border-slate-200/85 dark:border-slate-800 bg-slate-50/90 dark:bg-[#080c14] text-slate-700 dark:text-slate-200 hover:border-sky-300 dark:hover:border-sky-500/40 hover:text-sky-700 dark:hover:text-sky-300 transition-colors duration-150 font-medium"
              href={`/list/assignments?classId=${student.class.id}`}
            >
              Student&apos;s Assignments
            </Link>
            <Link
              className="px-3 py-2 rounded-xl border border-slate-200/85 dark:border-slate-800 bg-slate-50/90 dark:bg-[#080c14] text-slate-700 dark:text-slate-200 hover:border-sky-300 dark:hover:border-sky-500/40 hover:text-sky-700 dark:hover:text-sky-300 transition-colors duration-150 font-medium"
              href={`/list/results?studentId=${student.id}`}
            >
              Student&apos;s Results
            </Link>
          </div>
        </div>
        <Performance />
        <Announcements />
      </div>
    </div>
  );
};

export default SingleStudentPage;