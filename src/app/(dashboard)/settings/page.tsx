import { ThemeSegmentedControl } from "@/components/ThemeToggle";
import { getCurrentUser } from "@/lib/auth";
import Link from "next/link";

const SettingsPage = async () => {
  const user = await getCurrentUser();
  const role = (user?.publicMetadata?.role as string) || "admin";

  return (
    <div className="p-3 sm:p-4 lg:p-6 flex flex-col gap-5 sm:gap-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-50">
          Workspace Settings
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          Customize workspace appearance, review your active role, and manage your session
        </p>
      </div>

      <div className="bg-white dark:bg-[#0f172a] border border-slate-200/85 dark:border-slate-800/90 rounded-2xl p-4 sm:p-6 max-w-2xl">
        <div className="divide-y divide-slate-100 dark:divide-slate-800/80 text-sm">
          <div className="pb-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4">
            <div>
              <p className="font-medium text-slate-900 dark:text-slate-100">
                Color Theme
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Switch between light and dark mode across portals and tables.
              </p>
            </div>
            <ThemeSegmentedControl />
          </div>

          <div className="py-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 sm:gap-4">
            <div>
              <p className="font-medium text-slate-900 dark:text-slate-100">
                Active Role
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Determines available dashboard and directory permissions.
              </p>
            </div>
            <span className="text-xs font-semibold text-slate-900 dark:text-slate-100 capitalize shrink-0">
              {role}
            </span>
          </div>

          <div className="pt-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4">
            <div>
              <p className="font-medium text-slate-900 dark:text-slate-100">
                Session Controls
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Sign out to switch accounts or preview another portal role.
              </p>
            </div>
            <Link
              href="/logout"
              className="h-9 px-3.5 inline-flex items-center justify-center rounded-xl border border-slate-200/85 dark:border-slate-800/90 bg-white dark:bg-[#0f172a] text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/70 transition-colors duration-150 whitespace-nowrap shrink-0 self-start sm:self-auto focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500/40"
            >
              Sign out
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SettingsPage;
