import Menu from "@/components/Menu";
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
    <div className="h-screen flex bg-slate-50 dark:bg-[#090d16] text-slate-900 dark:text-slate-100">
      {/* LEFT SIDEBAR */}
      <aside className="w-16 md:w-20 lg:w-64 shrink-0 bg-white dark:bg-slate-900/95 border-r border-slate-200/80 dark:border-slate-800/80 flex flex-col overflow-y-auto px-2.5 lg:px-4 py-4">
        <Link
          href="/"
          className="flex items-center justify-center lg:justify-start gap-3 px-2 py-2 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500/40"
        >
          <span className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700/80 flex items-center justify-center shrink-0">
            <Image
              src="/logo.png"
              alt="Kaldis Academy logo"
              width={24}
              height={24}
              className="shrink-0"
            />
          </span>
          <span className="hidden lg:flex flex-col min-w-0">
            <span className="font-semibold tracking-tight text-sm text-slate-900 dark:text-slate-100 whitespace-nowrap leading-tight">
              Kaldis Academy
            </span>
            <span className="text-[11px] text-slate-500 dark:text-slate-400 whitespace-nowrap leading-tight">
              Academic Portal
            </span>
          </span>
        </Link>
        <Menu />
      </aside>
      {/* MAIN VIEWPORT */}
      <div className="flex-1 min-w-0 bg-slate-50 dark:bg-[#090d16] overflow-y-auto flex flex-col">
        <Navbar />
        <main className="flex-1 w-full max-w-[1440px] mx-auto pb-20">
          {children}
        </main>
      </div>
      <QuickActionsContainer />
    </div>
  );
}