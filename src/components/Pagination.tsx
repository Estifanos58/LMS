"use client";

import { ITEM_PER_PAGE } from "@/lib/settings";
import { useRouter } from "next/navigation";

const Pagination = ({ page, count }: { page: number; count: number }) => {
  const router = useRouter();

  const totalPages = Math.max(1, Math.ceil(count / ITEM_PER_PAGE));
  const hasPrev = page > 1;
  const hasNext = page < totalPages;

  const changePage = (newPage: number) => {
    const params = new URLSearchParams(window.location.search);
    params.set("page", newPage.toString());
    router.push(`${window.location.pathname}?${params}`);
  };

  return (
    <div className="pt-4 mt-4 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 text-slate-600 dark:text-slate-400">
      <button
        type="button"
        disabled={!hasPrev}
        className="h-8 px-3 rounded-xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-medium text-slate-700 dark:text-slate-200 disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0"
        onClick={() => {
          changePage(page - 1);
        }}
      >
        Previous
      </button>

      <div className="flex items-center gap-1.5 text-xs tabular-nums">
        {Array.from({ length: totalPages }, (_, index) => {
          const pageIndex = index + 1;
          const isCurrent = page === pageIndex;
          return (
            <button
              type="button"
              key={pageIndex}
              aria-current={isCurrent ? "page" : undefined}
              className={`h-8 min-w-[32px] px-2 rounded-xl font-medium transition-colors ${
                isCurrent
                  ? "bg-slate-900 dark:bg-sky-500 text-white dark:text-slate-950 font-semibold shadow-sm"
                  : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-100"
              }`}
              onClick={() => {
                changePage(pageIndex);
              }}
            >
              {pageIndex}
            </button>
          );
        })}
      </div>

      <button
        type="button"
        className="h-8 px-3 rounded-xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-medium text-slate-700 dark:text-slate-200 disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0"
        disabled={!hasNext}
        onClick={() => {
          changePage(page + 1);
        }}
      >
        Next
      </button>
    </div>
  );
};

export default Pagination;