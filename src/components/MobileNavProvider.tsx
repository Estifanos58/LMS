"use client";

import { usePathname } from "next/navigation";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

interface MobileNavContextValue {
  mobileOpen: boolean;
  openMobileNav: () => void;
  closeMobileNav: () => void;
  toggleMobileNav: () => void;
}

const MobileNavContext = createContext<MobileNavContextValue>({
  mobileOpen: false,
  openMobileNav: () => {},
  closeMobileNav: () => {},
  toggleMobileNav: () => {},
});

export function useMobileNav() {
  return useContext(MobileNavContext);
}

export function MobileNavProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();

  const openMobileNav = useCallback(() => setMobileOpen(true), []);
  const closeMobileNav = useCallback(() => setMobileOpen(false), []);
  const toggleMobileNav = useCallback(
    () => setMobileOpen((prev) => !prev),
    []
  );

  // Close drawer automatically whenever route changes
  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  // Close drawer on Escape key and lock background scroll only while mobile drawer is open
  useEffect(() => {
    if (!mobileOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMobileOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [mobileOpen]);

  return (
    <MobileNavContext.Provider
      value={{ mobileOpen, openMobileNav, closeMobileNav, toggleMobileNav }}
    >
      {children}
    </MobileNavContext.Provider>
  );
}

export function MobileMenuButton() {
  const { mobileOpen, toggleMobileNav } = useMobileNav();

  return (
    <button
      type="button"
      onClick={toggleMobileNav}
      aria-expanded={mobileOpen}
      aria-controls="dashboard-sidebar"
      aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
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
        <line x1="4" x2="20" y1="6" y2="6" />
        <line x1="4" x2="20" y1="12" y2="12" />
        <line x1="4" x2="20" y1="18" y2="18" />
      </svg>
    </button>
  );
}

export function ResponsiveSidebar({
  children,
}: {
  children: React.ReactNode;
}) {
  const { mobileOpen, closeMobileNav } = useMobileNav();

  return (
    <>
      {mobileOpen && (
        <div
          aria-hidden="true"
          onClick={closeMobileNav}
          className="fixed inset-0 z-40 bg-slate-950/55 backdrop-blur-[1px] md:hidden"
        />
      )}
      <aside
        id="dashboard-sidebar"
        aria-label="Primary sidebar"
        className={`fixed inset-y-0 left-0 z-50 h-[100dvh] w-72 max-w-[82vw] md:sticky md:top-0 md:z-auto md:self-start md:w-20 lg:w-64 shrink-0 bg-white dark:bg-[#0f172a] border-r border-slate-200/85 dark:border-slate-800/90 flex flex-col overflow-y-auto overscroll-contain px-3 md:px-2.5 lg:px-4 py-4 transition-[transform,visibility] duration-200 ease-out ${
          mobileOpen
            ? "translate-x-0 visible pointer-events-auto shadow-2xl md:shadow-none"
            : "-translate-x-full invisible pointer-events-none md:translate-x-0 md:visible md:pointer-events-auto"
        }`}
      >
        <div className="md:hidden flex justify-end mb-1">
          <button
            type="button"
            onClick={closeMobileNav}
            aria-label="Close navigation menu"
            className="touch-manipulation h-9 w-9 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 flex items-center justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500/40"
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
        </div>
        {children}
      </aside>
    </>
  );
}
