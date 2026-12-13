import Announcements from "@/components/Announcements";
import BigCalendarContainer from "@/components/BigCalendarContainer";
import FormContainer from "@/components/FormContainer";
import Performance from "@/components/Performance";
import prisma from "@/lib/prisma";
import { getAuthSession } from "@/lib/auth";
import { Subject, Teacher } from "@prisma/client";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

const SingleTeacherPage = async ({
  params: { id },
}: {
  params: { id: string };
}) => {
  const { sessionClaims } = await getAuthSession();
  const role = (sessionClaims?.metadata as { role?: string })?.role;

  const teacher:
    | (Teacher & {
        subjects: Subject[];
        _count: { subjects: number; lessons: number; classes: number };
      })
    | null = await prisma.teacher.findUnique({
    where: { id },
    include: {
      subjects: true,
      _count: {
        select: {
          subjects: true,
          lessons: true,
          classes: true,
        },
      },
    },
  });

  if (!teacher) {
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
              src={teacher.img || "/noAvatar.png"}
              alt={`${teacher.name} ${teacher.surname}`}
              width={112}
              height={112}
              className="w-20 h-20 sm:w-28 sm:h-28 mx-auto sm:mx-0 rounded-full object-cover ring-1 ring-slate-200 dark:ring-slate-700 shrink-0"
            />
            <div className="flex-1 min-w-0 flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-center justify-between gap-3">
                  <h1 className="text-xl font-semibold tracking-tight text-slate-900 dark:text-slate-50 truncate">
                    {teacher.name} {teacher.surname}
                  </h1>
                  {role === "admin" && (
                    <div className="shrink-0">
                      <FormContainer table="teacher" type="update" data={teacher} />
                    </div>
                  )}
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 break-words">
                  Faculty Member · @{teacher.username} · {teacher._count.subjects} Subject{teacher._count.subjects === 1 ? "" : "s"}
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs text-slate-600 dark:text-slate-300 pt-3 border-t border-slate-100 dark:border-slate-800/80">
                <div className="flex items-center gap-2">
                  <span className="text-slate-400 dark:text-slate-500">Blood:</span>
                  <span className="font-medium text-slate-900 dark:text-slate-100">
                    {teacher.bloodType}
                  </span>
                </div>
                <div className="flex items-center gap-2 tabular-nums">
                  <span className="text-slate-400 dark:text-slate-500">DOB:</span>
                  <span className="font-medium text-slate-900 dark:text-slate-100">
                    {new Intl.DateTimeFormat("en-GB").format(teacher.birthday)}
                  </span>
                </div>
                <div className="flex items-center gap-2 min-w-0">
                  <span className="text-slate-400 dark:text-slate-500 shrink-0">Email:</span>
                  <span className="font-medium text-slate-900 dark:text-slate-100 truncate">
                    {teacher.email || "-"}
                  </span>
                </div>
                <div className="flex items-center gap-2 tabular-nums">
                  <span className="text-slate-400 dark:text-slate-500 shrink-0">Phone:</span>
                  <span className="font-medium text-slate-900 dark:text-slate-100">
                    {teacher.phone || "-"}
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
              <div className="min-w-0">
                <h2 className="text-lg sm:text-xl font-semibold text-slate-900 dark:text-slate-50 tabular-nums truncate">
                  90%
                </h2>
                <span className="text-xs text-slate-500 dark:text-slate-400 block truncate">
                  Attendance
                </span>
              </div>
            </div>
            <div className="bg-white dark:bg-[#0f172a] border border-slate-200/85 dark:border-slate-800/90 p-3.5 sm:p-4 rounded-2xl flex items-start gap-2.5 sm:gap-3 min-w-0">
              <div className="h-9 w-9 rounded-xl bg-sky-500/10 dark:bg-sky-500/15 text-sky-600 dark:text-sky-400 flex items-center justify-center shrink-0">
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20" />
                </svg>
              </div>
              <div className="min-w-0">
                <h2 className="text-lg sm:text-xl font-semibold text-slate-900 dark:text-slate-50 tabular-nums truncate">
                  {teacher._count.subjects}
                </h2>
                <span className="text-xs text-slate-500 dark:text-slate-400 block truncate">
                  Subjects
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
                  {teacher._count.lessons}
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
                <h2 className="text-lg sm:text-xl font-semibold text-slate-900 dark:text-slate-50 tabular-nums truncate">
                  {teacher._count.classes}
                </h2>
                <span className="text-xs text-slate-500 dark:text-slate-400 block truncate">
                  Classes
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* SCHEDULE */}
        <div className="bg-white dark:bg-[#0f172a] border border-slate-200/85 dark:border-slate-800/90 rounded-2xl p-4 sm:p-5">
          <div className="mb-4">
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-50">
              Teaching Schedule
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Weekly teaching blocks and homeroom sessions
            </p>
          </div>
          <BigCalendarContainer type="teacherId" id={teacher.id} />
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
              href={`/list/classes?supervisorId=${teacher.id}`}
            >
              Teacher&apos;s Classes
            </Link>
            <Link
              className="px-3 py-2 rounded-xl border border-slate-200/85 dark:border-slate-800 bg-slate-50/90 dark:bg-[#080c14] text-slate-700 dark:text-slate-200 hover:border-sky-300 dark:hover:border-sky-500/40 hover:text-sky-700 dark:hover:text-sky-300 transition-colors duration-150 font-medium"
              href={`/list/students?teacherId=${teacher.id}`}
            >
              Teacher&apos;s Students
            </Link>
            <Link
              className="px-3 py-2 rounded-xl border border-slate-200/85 dark:border-slate-800 bg-slate-50/90 dark:bg-[#080c14] text-slate-700 dark:text-slate-200 hover:border-sky-300 dark:hover:border-sky-500/40 hover:text-sky-700 dark:hover:text-sky-300 transition-colors duration-150 font-medium"
              href={`/list/lessons?teacherId=${teacher.id}`}
            >
              Teacher&apos;s Lessons
            </Link>
            <Link
              className="px-3 py-2 rounded-xl border border-slate-200/85 dark:border-slate-800 bg-slate-50/90 dark:bg-[#080c14] text-slate-700 dark:text-slate-200 hover:border-sky-300 dark:hover:border-sky-500/40 hover:text-sky-700 dark:hover:text-sky-300 transition-colors duration-150 font-medium"
              href={`/list/exams?teacherId=${teacher.id}`}
            >
              Teacher&apos;s Exams
            </Link>
            <Link
              className="px-3 py-2 rounded-xl border border-slate-200/85 dark:border-slate-800 bg-slate-50/90 dark:bg-[#080c14] text-slate-700 dark:text-slate-200 hover:border-sky-300 dark:hover:border-sky-500/40 hover:text-sky-700 dark:hover:text-sky-300 transition-colors duration-150 font-medium"
              href={`/list/assignments?teacherId=${teacher.id}`}
            >
              Teacher&apos;s Assignments
            </Link>
          </div>
        </div>
        <Performance />
        <Announcements />
      </div>
    </div>
  );
};

export default SingleTeacherPage;