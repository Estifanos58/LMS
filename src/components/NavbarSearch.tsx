"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";

const NavbarSearch = ({ role }: { role: string }) => {
  const router = useRouter();
  const [query, setQuery] = useState("");

  const targetPath =
    role === "admin" || role === "teacher"
      ? "/list/students"
      : "/list/assignments";

  const placeholder =
    role === "admin" || role === "teacher"
      ? "Search students..."
      : "Search assignments...";

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) {
      router.push(targetPath);
      return;
    }
    router.push(`${targetPath}?search=${encodeURIComponent(trimmed)}&page=1`);
  };

  return (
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
  );
};

export default NavbarSearch;
