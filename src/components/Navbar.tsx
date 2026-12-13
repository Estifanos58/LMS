import { getCurrentUser, isClerkConfigured } from "@/lib/auth";
import { UserButton } from "@clerk/nextjs";
import Image from "next/image";
import Link from "next/link";
import { MobileMenuButton } from "./MobileNavProvider";
import NavbarSearch from "./NavbarSearch";
import ThemeToggle from "./ThemeToggle";

const Navbar = async () => {
  const user = await getCurrentUser();
  const role = (user?.publicMetadata?.role as string) || "admin";
  const displayName =
    user?.firstName && user?.lastName
      ? `${user.firstName} ${user.lastName}`
      : "Admin User";
  const roleLabel = role.charAt(0).toUpperCase() + role.slice(1);

  return (
    <header className="sticky top-0 z-20 h-16 bg-white/85 dark:bg-[#0f172a]/85 backdrop-blur-md border-b border-slate-200/85 dark:border-slate-800/90 px-3 sm:px-4 lg:px-6 flex items-center justify-between gap-2 sm:gap-4 shrink-0">
      <div className="flex items-center gap-2 sm:gap-3 min-w-0">
        <MobileMenuButton />
        <Link
          href={`/${role}`}
          className="md:hidden text-sm font-semibold tracking-tight text-slate-900 dark:text-slate-100 truncate"
        >
          Kaldis<span className="hidden min-[380px]:inline"> Academy</span>
        </Link>
        <NavbarSearch role={role} />
      </div>

      <div className="flex items-center gap-1.5 sm:gap-2.5 justify-end ml-auto shrink-0">
        <ThemeToggle />
        <Link
          href="/list/messages"
          title="Messages"
          aria-label="Messages"
          className="h-9 w-9 rounded-xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-100/80 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-slate-100 flex items-center justify-center transition-colors duration-150 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500/40"
        >
          <svg
            className="w-4 h-4"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
          </svg>
        </Link>
        <Link
          href="/list/announcements"
          title="Announcements"
          aria-label="Announcements"
          className="h-9 w-9 rounded-xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-100/80 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-slate-100 flex items-center justify-center transition-colors duration-150 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500/40"
        >
          <svg
            className="w-4 h-4"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
            <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
          </svg>
        </Link>

        <div className="h-6 w-px bg-slate-200 dark:bg-slate-800 hidden sm:block mx-0.5" aria-hidden="true" />

        {isClerkConfigured() ? (
          <div className="flex items-center gap-3">
            <div className="hidden sm:flex flex-col text-right">
              <span className="text-xs font-semibold text-slate-900 dark:text-slate-100 leading-tight whitespace-nowrap">
                {displayName}
              </span>
              <span className="text-[11px] text-slate-500 dark:text-slate-400 leading-tight whitespace-nowrap">
                {roleLabel}
              </span>
            </div>
            <UserButton />
          </div>
        ) : (
          <Link
            href="/profile"
            title="Profile & account"
            className="flex items-center gap-2.5 pl-2 pr-1 py-1 rounded-xl hover:bg-slate-100/80 dark:hover:bg-slate-800/70 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500/40"
          >
            <div className="hidden sm:flex flex-col text-right">
              <span className="text-xs font-semibold text-slate-900 dark:text-slate-100 leading-tight whitespace-nowrap">
                {displayName}
              </span>
              <span className="text-[11px] text-slate-500 dark:text-slate-400 leading-tight whitespace-nowrap">
                {roleLabel}
              </span>
            </div>
            <Image
              src="/avatar.png"
              alt="User avatar"
              width={34}
              height={34}
              className="rounded-full ring-1 ring-slate-200 dark:ring-slate-700 shrink-0"
            />
          </Link>
        )}
      </div>
    </header>
  );
};

export default Navbar;