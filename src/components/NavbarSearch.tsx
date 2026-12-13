"use client";

import { usePathname, useRouter } from "next/navigation";
import { FormEvent, useEffect, useRef, useState } from "react";

const NavbarSearch = ({ role }: { role: string }) => {
  const router = useRouter();
  const pathname = usePathname();
  const [query, setQuery] = useState("");
  const [mobileOpen, setMobileOpen] = useState(false);
  const mobileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  const targetPath =
    role === "admin" || role === "teacher"
      ? "/list/students"
      : "/list/assignments";

  const placeholder =
    role === "admin" || role === "teacher"
      ? "Search students..."
      : "Search assignments...";

  useEffect(() => {
    if (!mobileOpen) return;
    mobileInputRef.current?.focus();
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMobileOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [mobileOpen]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    setMobileOpen(false);
    if (!trimmed) {
      router.push(targetPath);
      return;
    }
    router.push(`${targetPath}?search=${encodeURIComponent(trimmed)}&page=1`);
  };

  return (
    <>
      {/* Desktop / Tablet inline search */}
      <form
        onSubmit={handleSubmit}
        className="hidden md:flex items-center gap-2 h-9 w-64 lg:w-80 rounded-xl border border-slate-200/90 dark:border-slate-800 bg-slate-50/90 dark:bg-[#080c14] px-3 focus-within:bg-white dark:focus-within:bg-slate-900 focus-within:ring-2 focus-within:ring-sky-500/30 focus-within:border-sky-500/70 dark:focus-within:border-sky-400/70 transition-all duration-150"
      >
        <svg
          className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 shrink-0"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <circle cx="11" cy="11" r="8" />
          <path d="m21 21-4.3-4.3" />
        </svg>
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={placeholder}
          aria-label={placeholder}
          className="w-full bg-transparent text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 outline-none"
        />
      </form>

      {/* Mobile search trigger + dropdown bar */}
      <button
        type="button"
        onClick={() => setMobileOpen((prev) => !prev)}
        aria-expanded={mobileOpen}
        aria-label={mobileOpen ? "Close search" : placeholder}
        title={placeholder}
        className="md:hidden touch-manipulation h-9 w-9 rounded-xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-100/80 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-slate-100 flex items-center justify-center transition-colors duration-150 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500/40"
      >
        <svg
          className="w-4 h-4"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.85"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <circle cx="11" cy="11" r="8" />
          <path d="m21 21-4.3-4.3" />
        </svg>
      </button>

      {mobileOpen && (
        <div className="md:hidden absolute left-0 right-0 top-16 z-30 bg-white/95 dark:bg-[#0f172a]/95 backdrop-blur-md border-b border-slate-200/85 dark:border-slate-800/90 px-3 py-2.5 shadow-lg">
          <form onSubmit={handleSubmit} className="flex items-center gap-2">
            <div className="flex-1 flex items-center gap-2 h-10 rounded-xl border border-slate-200/90 dark:border-slate-800 bg-slate-50 dark:bg-[#080c14] px-3 focus-within:bg-white dark:focus-within:bg-slate-900 focus-within:ring-2 focus-within:ring-sky-500/30 focus-within:border-sky-500/70">
              <svg
                className="w-4 h-4 text-slate-400 dark:text-slate-500 shrink-0"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <circle cx="11" cy="11" r="8" />
                <path d="m21 21-4.3-4.3" />
              </svg>
              <input
                ref={mobileInputRef}
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={placeholder}
                aria-label={placeholder}
                className="w-full bg-transparent text-base sm:text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 outline-none"
              />
            </div>
            <button
              type="submit"
              className="touch-manipulation h-10 px-3.5 rounded-xl bg-slate-900 dark:bg-sky-500 text-white dark:text-slate-950 text-xs font-semibold whitespace-nowrap shrink-0"
            >
              Search
            </button>
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              aria-label="Close search bar"
              className="touch-manipulation h-10 w-10 rounded-xl border border-slate-200/85 dark:border-slate-800 bg-white dark:bg-[#080c14] text-slate-500 dark:text-slate-400 flex items-center justify-center shrink-0"
            >
              <svg
                className="w-4 h-4"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M18 6 6 18" />
                <path d="m6 6 12 12" />
              </svg>
            </button>
          </form>
        </div>
      )}
    </>
  );
};

export default NavbarSearch;
