"use client";

import { useRouter } from "next/navigation";

export const TableSortButton = () => {
  const router = useRouter();

  const toggleSort = () => {
    const params = new URLSearchParams(window.location.search);
    const current = params.get("sort");
    params.set("sort", current === "desc" ? "asc" : "desc");
    params.set("page", "1");
    router.push(`${window.location.pathname}?${params.toString()}`);
  };

  return (
    <button
      type="button"
      onClick={toggleSort}
      title="Toggle sort order"
      aria-label="Toggle sort order"
      className="h-9 w-9 flex items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 transition-colors duration-150 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 dark:focus-visible:ring-slate-400"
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
    router.push(window.location.pathname);
  };

  return (
    <button
      type="button"
      onClick={resetFilters}
      title="Clear filters"
      aria-label="Clear filters"
      className="h-9 w-9 flex items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 transition-colors duration-150 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 dark:focus-visible:ring-slate-400"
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
