"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export const TableSortButton = () => {
  const router = useRouter();
  const [sortOrder, setSortOrder] = useState<string | null>(null);

  useEffect(() => {
    const sync = () => {
      const params = new URLSearchParams(window.location.search);
      setSortOrder(params.get("sort"));
    };
    sync();
    window.addEventListener("popstate", sync);
    window.addEventListener("kaldis-filters-reset", sync);
    return () => {
      window.removeEventListener("popstate", sync);
      window.removeEventListener("kaldis-filters-reset", sync);
    };
  }, []);

  const toggleSort = () => {
    const params = new URLSearchParams(window.location.search);
    const current = params.get("sort");
    const next = current === "desc" ? "asc" : "desc";
    params.set("sort", next);
    params.set("page", "1");
    setSortOrder(next);
    router.push(`${window.location.pathname}?${params.toString()}`);
  };

  const isActive = sortOrder === "asc" || sortOrder === "desc";

  return (
    <button
      type="button"
      onClick={toggleSort}
      title={sortOrder === "desc" ? "Sorted descending — click for ascending" : "Toggle sort order"}
      aria-label="Toggle sort order"
      aria-pressed={isActive}
      className={`touch-manipulation h-9 w-9 flex items-center justify-center rounded-xl border transition-colors duration-150 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500/40 ${
        isActive
          ? "border-sky-300 dark:border-sky-500/40 bg-sky-50/80 dark:bg-sky-500/15 text-sky-700 dark:text-sky-300"
          : "border-slate-200/85 dark:border-slate-800/90 bg-white dark:bg-[#0f172a] hover:bg-slate-50 dark:hover:bg-slate-800/70 text-slate-600 dark:text-slate-300"
      }`}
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
        <path d="m3 16 4 4 4-4" />
        <path d="M7 20V4" />
        <path d="m21 8-4-4-4 4" />
        <path d="M17 4v16" />
      </svg>
    </button>
  );
};

export const TableResetFilterButton = () => {
  const router = useRouter();

  const resetFilters = () => {
    window.dispatchEvent(new Event("kaldis-filters-reset"));
    router.push(window.location.pathname);
  };

  return (
    <button
      type="button"
      onClick={resetFilters}
      title="Clear search & filters"
      aria-label="Clear search and filters"
      className="touch-manipulation h-9 w-9 flex items-center justify-center rounded-xl border border-slate-200/85 dark:border-slate-800/90 bg-white dark:bg-[#0f172a] hover:bg-slate-50 dark:hover:bg-slate-800/70 text-slate-600 dark:text-slate-300 transition-colors duration-150 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500/40"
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
        <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
      </svg>
    </button>
  );
};
