"use client";

import ThemeToggle from "@/components/ThemeToggle";
import Image from "next/image";
import Link from "next/link";
import React, { useState } from "react";
import campusImg from "@/assets/images/academy_campus_library_1797058785154.jpg";

interface AuthShellProps {
  mode: "signin" | "register";
  showcaseTitle: string;
  showcaseSubtitle: string;
  highlights: { index: string; title: string; detail: string }[];
  children: React.ReactNode;
}

export default function AuthShell({
  mode,
  showcaseTitle,
  showcaseSubtitle,
  highlights,
  children,
}: AuthShellProps) {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <div
      className="font-sans min-h-[100dvh] w-full bg-white dark:bg-[#080c14] text-slate-900 dark:text-slate-100 grid grid-cols-1 lg:grid-cols-12"
    >
      {/* LEFT SHOWCASE PANEL */}
      <aside className="relative hidden lg:flex lg:col-span-6 flex-col justify-between p-12 bg-slate-950 text-white overflow-hidden">
        {!imgFailed ? (
          <Image
            src={campusImg}
            alt="Kaldis Academy sunlit library and study atrium"
            fill
            priority
            sizes="(min-width: 1024px) 50vw, 100vw"
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="object-cover object-center"
          />
        ) : (
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-br from-slate-900 via-slate-950 to-slate-800"
          />
        )}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/75 to-slate-950/45"
        />

        {/* Top Brand Wordmark */}
        <div className="relative z-10 flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-3 text-lg font-semibold tracking-tight text-white whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white rounded-md"
          >
            <Image
              src="/logo.png"
              alt="Kaldis Academy logo"
              width={28}
              height={28}
              className="shrink-0"
            />
            <span>Kaldis Academy</span>
          </Link>
        </div>

        {/* Bottom Editorial Copy & Hairline Highlights */}
        <div className="relative z-10 max-w-xl">
          <p className="text-xs font-medium tracking-wide text-slate-300 mb-3">
            Academic Portal · 2024–2025 Term
          </p>
          <h2
            className="text-3xl xl:text-4xl font-semibold tracking-tight text-white leading-tight"
            style={{ textWrap: "balance" }}
          >
            {showcaseTitle}
          </h2>
          <p className="mt-4 text-sm text-slate-200 leading-relaxed max-w-md">
            {showcaseSubtitle}
          </p>

          <dl className="mt-8 border-t border-white/15 divide-y divide-white/15">
            {highlights.map((item) => (
              <div
                key={item.index}
                className="py-3.5 grid grid-cols-12 gap-4 items-baseline"
              >
                <dt className="col-span-5 text-sm font-medium text-white flex items-baseline gap-2.5">
                  <span className="font-mono text-xs text-slate-300 tabular-nums">
                    {item.index}
                  </span>
                  <span>{item.title}</span>
                </dt>
                <dd className="col-span-7 text-xs text-slate-300 leading-relaxed">
                  {item.detail}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </aside>

      {/* RIGHT AUTH PANEL */}
      <main className="lg:col-span-6 flex flex-col justify-between bg-white dark:bg-[#080c14] px-4 py-6 sm:px-12 sm:py-8 lg:px-16">
        {/* Top Utility Row */}
        <header className="flex items-center justify-between gap-2.5 sm:gap-4 min-w-0">
          <Link
            href="/"
            className="lg:hidden inline-flex items-center gap-2 text-sm sm:text-base font-semibold tracking-tight text-slate-900 dark:text-slate-100 whitespace-nowrap min-w-0"
          >
            <Image src="/logo.png" alt="Kaldis Academy logo" width={24} height={24} className="shrink-0" />
            <span className="truncate">Kaldis Academy</span>
          </Link>

          <div className="ml-auto flex items-center gap-2.5 sm:gap-4 text-xs sm:text-sm shrink-0">
            <span className="hidden sm:inline text-slate-500 dark:text-slate-400">
              {mode === "signin"
                ? "New to Kaldis Academy?"
                : "Already have an account?"}
            </span>
            <Link
              href={mode === "signin" ? "/register" : "/"}
              className="font-medium text-slate-900 dark:text-slate-100 hover:text-slate-700 dark:hover:text-slate-300 underline underline-offset-4 decoration-slate-300 dark:decoration-slate-600 hover:decoration-slate-900 dark:hover:decoration-slate-200 transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 dark:focus-visible:ring-slate-400 rounded-sm"
            >
              {mode === "signin" ? "Create account" : "Sign in"}
            </Link>
            <ThemeToggle />
          </div>
        </header>

        {/* Centered Auth Form Container */}
        <div className="w-full max-w-[440px] mx-auto my-auto py-6 sm:py-8">
          {/* Segmented Mode Switcher */}
          <nav
            aria-label="Authentication mode"
            className="grid grid-cols-2 gap-1 p-1 bg-slate-100 dark:bg-[#0f172a] border border-slate-200/70 dark:border-slate-800/90 rounded-xl mb-8"
          >
            <Link
              href="/"
              className={`min-h-[40px] flex items-center justify-center rounded-lg text-sm font-medium transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500/40 ${
                mode === "signin"
                  ? "bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-50 shadow-sm"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100"
              }`}
            >
              Sign In
            </Link>
            <Link
              href="/register"
              className={`min-h-[40px] flex items-center justify-center rounded-lg text-sm font-medium transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500/40 ${
                mode === "register"
                  ? "bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-50 shadow-sm"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100"
              }`}
            >
              Register
            </Link>
          </nav>

          {children}
        </div>

        {/* Quiet Footer */}
        <footer className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 pt-4 border-t border-slate-100 dark:border-slate-800">
          <span>Kaldis Academy</span>
          <span>School Management System</span>
        </footer>
      </main>
    </div>
  );
}
