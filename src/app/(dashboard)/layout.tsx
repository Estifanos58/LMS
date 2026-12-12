import Menu from "@/components/Menu";
import Navbar from "@/components/Navbar";
import Image from "next/image";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default function DashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="h-screen flex bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      {/* LEFT SIDEBAR */}
      <aside className="w-16 md:w-20 lg:w-60 shrink-0 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 flex flex-col overflow-y-auto px-2.5 lg:px-4 py-4">
        <Link
          href="/"
          className="flex items-center justify-center lg:justify-start gap-2.5 px-2 py-1.5 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 dark:focus-visible:ring-slate-400"
        >
          <Image src="/logo.png" alt="Kaldis Academy logo" width={28} height={28} className="shrink-0" />
          <span className="hidden lg:block font-semibold tracking-tight text-slate-900 dark:text-slate-100 whitespace-nowrap">
            Kaldis Academy
          </span>
        </Link>
        <Menu />
      </aside>
      {/* MAIN VIEWPORT */}
      <div className="flex-1 min-w-0 bg-slate-50 dark:bg-slate-950 overflow-y-auto flex flex-col">
        <Navbar />
        <main className="flex-1 w-full max-w-[1440px] mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}