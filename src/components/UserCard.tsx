import prisma from "@/lib/prisma";
import Link from "next/link";

const CARD_META: Record<
  "admin" | "teacher" | "student" | "parent",
  { label: string; subtitle: string; href?: string }
> = {
  admin: { label: "Administrators", subtitle: "System & campus ops" },
  teacher: { label: "Teachers", subtitle: "Active faculty", href: "/list/teachers" },
  student: { label: "Students", subtitle: "Enrolled learners", href: "/list/students" },
  parent: { label: "Parents", subtitle: "Registered guardians", href: "/list/parents" },
};

const UserCard = async ({
  type,
}: {
  type: "admin" | "teacher" | "student" | "parent";
}) => {
  const modelMap: Record<typeof type, any> = {
    admin: prisma.admin,
    teacher: prisma.teacher,
    student: prisma.student,
    parent: prisma.parent,
  };

  const count = await modelMap[type].count();
  const meta = CARD_META[type];

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex flex-col justify-between gap-4">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
          {meta.label}
        </span>
        <span className="text-xs font-mono tabular-nums text-slate-400 dark:text-slate-500">
          2024/25
        </span>
      </div>

      <div className="flex items-baseline justify-between gap-2">
        <span className="text-3xl font-semibold tracking-tight text-slate-900 dark:text-slate-100 tabular-nums">
          {count}
        </span>
        {meta.href ? (
          <Link
            href={meta.href}
            className="text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white underline underline-offset-4 decoration-slate-300 dark:decoration-slate-600 hover:decoration-slate-900 dark:hover:decoration-slate-200 transition-colors whitespace-nowrap shrink-0"
          >
            Directory
          </Link>
        ) : (
          <span className="text-xs text-slate-400 dark:text-slate-500 whitespace-nowrap">
            Core access
          </span>
        )}
      </div>

      <p className="text-xs text-slate-500 dark:text-slate-400 border-t border-slate-100 dark:border-slate-800 pt-3">
        {meta.subtitle}
      </p>
    </div>
  );
};

export default UserCard;