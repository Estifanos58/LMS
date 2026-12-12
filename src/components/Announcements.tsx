import prisma from "@/lib/prisma";
import { getAuthSession } from "@/lib/auth";
import Link from "next/link";

const Announcements = async () => {
  const { userId, sessionClaims } = await getAuthSession();
  const role = (sessionClaims?.metadata as { role?: string })?.role;

  const roleConditions = {
    teacher: { lessons: { some: { teacherId: userId! } } },
    student: { students: { some: { id: userId! } } },
    parent: { students: { some: { parentId: userId! } } },
  };

  const data = await prisma.announcement.findMany({
    take: 4,
    orderBy: { date: "desc" },
    where: {
      ...(role !== "admin" && {
        OR: [
          { classId: null },
          { class: roleConditions[role as keyof typeof roleConditions] || {} },
        ],
      }),
    },
  });

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
      <div className="flex items-center justify-between gap-2 mb-3">
        <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
          Announcements
        </h2>
        <Link
          href="/list/announcements"
          className="text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white underline underline-offset-4 decoration-slate-300 dark:decoration-slate-600 hover:decoration-slate-900 dark:hover:decoration-slate-200 whitespace-nowrap shrink-0"
        >
          View all
        </Link>
      </div>

      {data.length === 0 ? (
        <p className="py-4 text-xs text-slate-500 dark:text-slate-400">
          No announcements posted yet.
        </p>
      ) : (
        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          {data.map((item) => (
            <div key={item.id} className="py-3.5 first:pt-1 last:pb-0">
              <div className="flex items-baseline justify-between gap-3">
                <h3 className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                  {item.title}
                </h3>
                <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400 shrink-0">
                  {new Intl.DateTimeFormat("en-GB", {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                  }).format(item.date)}
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Announcements;