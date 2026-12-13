import prisma from "@/lib/prisma";
import Link from "next/link";

const CARD_META: Record<
  "admin" | "teacher" | "student" | "parent",
  { label: string; subtitle: string; href?: string; iconTone: string }
> = {
  admin: {
    label: "Administrators",
    subtitle: "System & campus ops",
    iconTone: "bg-sky-50 text-sky-600 dark:bg-sky-500/10 dark:text-sky-400",
  },
  teacher: {
    label: "Teachers",
    subtitle: "Active faculty",
    href: "/list/teachers",
    iconTone: "bg-indigo-50 text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-400",
  },
  student: {
    label: "Students",
    subtitle: "Enrolled learners",
    href: "/list/students",
    iconTone: "bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400",
  },
  parent: {
    label: "Parents",
    subtitle: "Registered guardians",
    href: "/list/parents",
    iconTone: "bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400",
  },
};

const RoleIcon = ({ type }: { type: "admin" | "teacher" | "student" | "parent" }) => {
  const props = {
    className: "w-4 h-4 shrink-0",
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "1.8",
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true as const,
  };

  switch (type) {
    case "admin":
      return (
        <svg {...props}>
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z" />
        </svg>
      );
    case "teacher":
      return (
        <svg {...props}>
          <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
          <circle cx="9" cy="7" r="4" />
          <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
          <path d="M16 3.13a4 4 0 0 1 0 7.75" />
        </svg>
      );
    case "student":
      return (
        <svg {...props}>
          <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
          <path d="M6 12v5c3 3 9 3 12 0v-5" />
        </svg>
      );
    case "parent":
      return (
        <svg {...props}>
          <circle cx="9" cy="7" r="3.5" />
          <path d="M3 20v-1.5a4.5 4.5 0 0 1 9 0V20" />
          <circle cx="17.5" cy="9.5" r="2.5" />
          <path d="M14.5 20v-1a3.5 3.5 0 0 1 6.5-1.75" />
        </svg>
      );
  }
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
    <div className="bg-white dark:bg-[#0f172a] border border-slate-200/85 dark:border-slate-800/90 hover:border-slate-300 dark:hover:border-slate-700 rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-4 transition-colors duration-150">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${meta.iconTone}`}>
            <RoleIcon type={type} />
          </span>
          <span className="text-xs font-semibold text-slate-600 dark:text-slate-300 truncate">
            {meta.label}
          </span>
        </div>
        <span className="text-[11px] font-mono tabular-nums text-slate-400 dark:text-slate-500 shrink-0">
          2024/25
        </span>
      </div>

      <div className="flex items-baseline justify-between gap-2">
        <span className="text-3xl font-semibold tracking-tight text-slate-900 dark:text-slate-50 tabular-nums">
          {count}
        </span>
        {meta.href ? (
          <Link
            href={meta.href}
            className="text-xs font-medium text-sky-600 dark:text-sky-400 hover:text-sky-700 dark:hover:text-sky-300 transition-colors whitespace-nowrap shrink-0"
          >
            Directory →
          </Link>
        ) : (
          <span className="text-xs text-slate-400 dark:text-slate-500 whitespace-nowrap">
            Core access
          </span>
        )}
      </div>

      <p className="text-xs text-slate-500 dark:text-slate-400 border-t border-slate-100 dark:border-slate-800/80 pt-3">
        {meta.subtitle}
      </p>
    </div>
  );
};

export default UserCard;