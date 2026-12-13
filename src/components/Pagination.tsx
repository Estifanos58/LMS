"use client";

import { ITEM_PER_PAGE } from "@/lib/settings";
import { useRouter } from "next/navigation";

const getVisiblePages = (current: number, total: number): (number | "ellipsis")[] => {
  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }
  const pages: (number | "ellipsis")[] = [1];
  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);

  if (start > 2) pages.push("ellipsis");
  for (let p = start; p <= end; p++) {
    pages.push(p);
  }
  if (end < total - 1) pages.push("ellipsis");
  pages.push(total);
  return pages;
};

const Pagination = ({ page, count }: { page: number; count: number }) => {
  const router = useRouter();

  const totalPages = Math.max(1, Math.ceil(count / ITEM_PER_PAGE));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const hasPrev = safePage > 1;
  const hasNext = safePage < totalPages;
  const startRow = count === 0 ? 0 : (safePage - 1) * ITEM_PER_PAGE + 1;
  const endRow = Math.min(count, safePage * ITEM_PER_PAGE);
  const visiblePages = getVisiblePages(safePage, totalPages);

  const changePage = (newPage: number) => {
    const params = new URLSearchParams(window.location.search);
    params.set("page", newPage.toString());
    router.push(`${window.location.pathname}?${params}`);
  };

  return (
    <div className="pt-4 mt-4 border-t border-slate-100 dark:border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-slate-600 dark:text-slate-400">
      <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums text-center sm:text-left">
        {count === 0
          ? "Showing 0 results"
          : `Showing ${startRow}–${endRow} of ${count}`}
      </p>

      <div className="flex items-center justify-between sm:justify-end gap-2">
        <button
          type="button"
          disabled={!hasPrev}
          className="touch-manipulation h-9 sm:h-8 px-3.5 sm:px-3 rounded-xl border border-slate-200/85 dark:border-slate-800/90 bg-white dark:bg-[#0f172a] hover:bg-slate-50 dark:hover:bg-slate-800/70 text-xs font-medium text-slate-700 dark:text-slate-200 disabled:opacity-40 disabled:cursor-not-allowed transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500/40"
          onClick={() => {
            changePage(safePage - 1);
          }}
        >
          Previous
        </button>

        <span className="sm:hidden text-xs font-medium text-slate-600 dark:text-slate-300 tabular-nums whitespace-nowrap">
          Page {safePage} of {totalPages}
        </span>

        <div className="hidden sm:flex items-center gap-1 text-xs tabular-nums">
          {visiblePages.map((entry, idx) =>
            entry === "ellipsis" ? (
              <span
                key={`ellipsis-${idx}`}
                className="h-8 min-w-[24px] px-1 inline-flex items-center justify-center text-slate-400 dark:text-slate-500 select-none"
              >
                …
              </span>
            ) : (
              <button
                type="button"
                key={entry}
                aria-current={safePage === entry ? "page" : undefined}
                className={`h-8 min-w-[32px] px-2 rounded-xl font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500/40 ${
                  safePage === entry
                    ? "bg-slate-900 dark:bg-sky-500 text-white dark:text-slate-950 font-semibold"
                    : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/80 hover:text-slate-900 dark:hover:text-slate-100"
                }`}
                onClick={() => {
                  changePage(entry);
                }}
              >
                {entry}
              </button>
            )
          )}
        </div>

        <button
          type="button"
          className="touch-manipulation h-9 sm:h-8 px-3.5 sm:px-3 rounded-xl border border-slate-200/85 dark:border-slate-800/90 bg-white dark:bg-[#0f172a] hover:bg-slate-50 dark:hover:bg-slate-800/70 text-xs font-medium text-slate-700 dark:text-slate-200 disabled:opacity-40 disabled:cursor-not-allowed transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500/40"
          disabled={!hasNext}
          onClick={() => {
            changePage(safePage + 1);
          }}
        >
          Next
        </button>
      </div>
    </div>
  );
};

export default Pagination;