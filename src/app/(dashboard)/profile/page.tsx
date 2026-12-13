import { getCurrentUser } from "@/lib/auth";
import Image from "next/image";
import Link from "next/link";

const ProfilePage = async () => {
  const user = await getCurrentUser();
  const role = (user?.publicMetadata?.role as string) || "admin";
  const fullName =
    [user?.firstName, user?.lastName].filter(Boolean).join(" ") || "Kaldis User";
  const username = user?.username || user?.id || "account";

  return (
    <div className="p-3 sm:p-4 lg:p-6 flex flex-col gap-5 sm:gap-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-50">
          Account Profile
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          Personal identity, portal permissions, and active account handle
        </p>
      </div>

      <div className="bg-white dark:bg-[#0f172a] border border-slate-200/85 dark:border-slate-800/90 rounded-2xl p-4 sm:p-6 max-w-2xl">
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
          <Image
            src="/avatar.png"
            alt={fullName}
            width={64}
            height={64}
            className="w-16 h-16 rounded-full object-cover ring-1 ring-slate-200 dark:ring-slate-700 shrink-0"
          />
          <div className="min-w-0 w-full">
            <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-50 truncate">
              {fullName}
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 capitalize break-words">
              {role} · @{username}
            </p>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4 pt-6 border-t border-slate-100 dark:border-slate-800/80 text-sm">
          <div className="p-3.5 rounded-xl bg-slate-50/90 dark:bg-[#080c14] border border-slate-200/70 dark:border-slate-800/80">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Account Role
            </p>
            <p className="mt-1 font-semibold text-slate-900 dark:text-slate-100 capitalize">
              {role}
            </p>
          </div>
          <div className="p-3.5 rounded-xl bg-slate-50/90 dark:bg-[#080c14] border border-slate-200/70 dark:border-slate-800/80">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Username
            </p>
            <p className="mt-1 font-semibold text-slate-900 dark:text-slate-100 font-mono text-xs break-all">
              @{username}
            </p>
          </div>
        </div>

        <div className="mt-6 pt-6 border-t border-slate-100 dark:border-slate-800/80 flex flex-wrap items-center gap-2.5">
          <Link
            href={`/${role}`}
            className="h-9 px-4 inline-flex items-center rounded-xl bg-slate-900 dark:bg-sky-500 text-white dark:text-slate-950 text-xs font-semibold hover:bg-slate-800 dark:hover:bg-sky-400 transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500/40"
          >
            Back to Dashboard
          </Link>
          <Link
            href="/settings"
            className="h-9 px-4 inline-flex items-center rounded-xl border border-slate-200/85 dark:border-slate-800/90 bg-white dark:bg-[#0f172a] text-slate-700 dark:text-slate-200 text-xs font-medium hover:bg-slate-50 dark:hover:bg-slate-800/70 transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500/40"
          >
            Workspace Settings
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
