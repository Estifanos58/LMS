"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

const TableSearch = () => {
  const router = useRouter();
  const [query, setQuery] = useState("");

  useEffect(() => {
    const syncQuery = () => {
      const params = new URLSearchParams(window.location.search);
      setQuery(params.get("search") || "");
    };
    syncQuery();
    window.addEventListener("popstate", syncQuery);
    window.addEventListener("kaldis-filters-reset", syncQuery);
    return () => {
      window.removeEventListener("popstate", syncQuery);
      window.removeEventListener("kaldis-filters-reset", syncQuery);
    };
  }, []);

  const applySearch = (rawValue: string) => {
    const value = rawValue.trim();
    const params = new URLSearchParams(window.location.search);
    if (value) {
      params.set("search", value);
    } else {
      params.delete("search");
    }
    params.set("page", "1");
    router.push(`${window.location.pathname}?${params}`);
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    applySearch(query);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="w-full md:w-auto flex items-center gap-2 h-9 rounded-xl border border-slate-200/90 dark:border-slate-800 bg-slate-50/90 dark:bg-[#080c14] px-3 focus-within:bg-white dark:focus-within:bg-slate-900 focus-within:border-sky-500/60 dark:focus-within:border-sky-400/60 focus-within:ring-2 focus-within:ring-sky-500/15 transition-all duration-150"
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
        type="text"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search directory..."
        aria-label="Search directory"
        className="w-full md:w-48 bg-transparent text-base sm:text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 outline-none"
      />
      {query ? (
        <button
          type="button"
          onClick={() => {
            setQuery("");
            applySearch("");
          }}
          aria-label="Clear search"
          className="touch-manipulation h-7 w-7 -mr-1.5 inline-flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors shrink-0"
        >
          <svg
            className="w-3.5 h-3.5"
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
      ) : null}
    </form>
  );
};

export default TableSearch;