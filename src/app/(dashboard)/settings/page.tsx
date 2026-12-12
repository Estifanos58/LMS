import ThemeToggle from "@/components/ThemeToggle";
import { getCurrentUser } from "@/lib/auth";
import Link from "next/link";

const SettingsPage = async () => {
  const user = await getCurrentUser();
  const role = (user?.publicMetadata?.role as string) || "admin";

  return (
    <div className="p-4 lg:p-6">
      <div className="bg-white dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800/80 rounded-2xl p-6 max-w-2xl shadow-sm shadow-slate-900/[0.02] dark:shadow-none">
        <h1 className="text-xl font-semibold text-slate-900 dark:text-slate-100">
          Workspace Settings
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Customize workspace appearance, review your active role, and manage your session.
        </p>

        <div className="mt-6 space-y-5 pt-6 border-t border-slate-100 dark:border-slate-800 text-sm">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="font-medium text-slate-900 dark:text-slate-100">
                Color Theme
              </p>
              <p className="text-slate-500 dark:text-slate-400">
                Switch between light and dark mode across portals and tables.
              </p>
            </div>
            <ThemeToggle />
          </div>

          <div className="flex items-center justify-between gap-4 pt-4 border-t border-slate-100 dark:border-slate-800">
            <div>
              <p className="font-medium text-slate-900 dark:text-slate-100">
                Active Role
              </p>
              <p className="text-slate-500 dark:text-slate-400">
                Determines available dashboard and list permissions.
              </p>
            </div>
            <span className="px-2.5 py-1 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-medium capitalize">
              {role}
            </span>
          </div>

          <div className="flex items-center justify-between gap-4 pt-4 border-t border-slate-100 dark:border-slate-800">
            <div>
              <p className="font-medium text-slate-900 dark:text-slate-100">
                Session Controls
              </p>
              <p className="text-slate-500 dark:text-slate-400">
                Sign out to switch accounts or roles.
              </p>
            </div>
            <Link
              href="/logout"
              className="px-3.5 py-2 rounded-xl border border-slate-200/90 dark:border-slate-800 text-slate-700 dark:text-slate-200 font-medium hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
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
