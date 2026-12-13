import Menu from "@/components/Menu";
import {
  MobileNavProvider,
  ResponsiveSidebar,
} from "@/components/MobileNavProvider";
import Navbar from "@/components/Navbar";
import QuickActionsContainer from "@/components/QuickActionsContainer";
import Image from "next/image";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default function DashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <MobileNavProvider>
      <div className="h-[100dvh] flex overflow-hidden bg-slate-50 dark:bg-[#080c14] text-slate-900 dark:text-slate-100">
        {/* LEFT SIDEBAR / MOBILE DRAWER */}
        <ResponsiveSidebar>
          <Link
            href="/"
            className="flex items-center justify-start md:justify-center lg:justify-start gap-3 px-2 py-2 rounded-xl hover:bg-slate-100/70 dark:hover:bg-slate-800/60 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500/40"
          >
            <span className="w-9 h-9 rounded-xl bg-slate-50 dark:bg-slate-800/90 border border-slate-200/90 dark:border-slate-700/80 flex items-center justify-center shrink-0">
              <Image
                src="/logo.png"
                alt="Kaldis Academy logo"
                width={22}
                height={22}
                className="shrink-0"
              />
            </span>
            <span className="flex md:hidden lg:flex flex-col min-w-0">
              <span className="font-semibold tracking-tight text-sm text-slate-900 dark:text-slate-50 whitespace-nowrap leading-tight">
                Kaldis Academy
              </span>
              <span className="text-[11px] text-slate-500 dark:text-slate-400 whitespace-nowrap leading-tight mt-0.5">
                Academic Portal
              </span>
            </span>
          </Link>
          <Menu />
        </ResponsiveSidebar>

        {/* MAIN VIEWPORT */}
        <div className="flex-1 min-w-0 bg-slate-50 dark:bg-[#080c14] overflow-y-auto overflow-x-hidden flex flex-col">
          <Navbar />
          <main className="flex-1 w-full max-w-[1440px] mx-auto pb-24">
            {children}
          </main>
        </div>
        <QuickActionsContainer />
      </div>
    </MobileNavProvider>
  );
}