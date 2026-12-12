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
    <div className="p-4 lg:p-6">
      <div className="bg-white dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800/80 rounded-2xl p-6 max-w-2xl shadow-sm shadow-slate-900/[0.02] dark:shadow-none">
        <div className="flex items-center gap-4">
          <Image
            src="/avatar.png"
            alt={fullName}
            width={64}
            height={64}
            className="rounded-full ring-1 ring-slate-200 dark:ring-slate-700"
          />
          <div>
            <h1 className="text-xl font-semibold text-slate-900 dark:text-slate-100">
              {fullName}
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 capitalize">
              {role} · @{username}
            </p>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4 pt-6 border-t border-slate-100 dark:border-slate-800 text-sm">
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Account Role
            </p>
            <p className="mt-1 font-medium text-slate-900 dark:text-slate-100 capitalize">
              {role}
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Username
            </p>
            <p className="mt-1 font-medium text-slate-900 dark:text-slate-100">
              {username}
            </p>
          </div>
        </div>

        <div className="mt-6 pt-6 border-t border-slate-100 dark:border-slate-800/80 flex flex-wrap items-center gap-3">
          <Link
            href={`/${role}`}
            className="px-4 py-2 rounded-xl bg-slate-900 dark:bg-sky-500 text-white dark:text-slate-950 text-sm font-semibold hover:bg-slate-800 dark:hover:bg-sky-400 shadow-sm transition-colors"
          >
            Back to Dashboard
          </Link>
          <Link
            href="/settings"
            className="px-4 py-2 rounded-xl border border-slate-200/90 dark:border-slate-800 text-slate-700 dark:text-slate-200 text-sm font-medium hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
          >
            Account Settings
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
