import ExtensionErrorGuard from "@/components/ExtensionErrorGuard";
import ThemeToastContainer from "@/components/ThemeToastContainer";
import type { Metadata } from "next";
import "./globals.css";
import { ClerkProvider } from "@clerk/nextjs";
import "react-toastify/dist/ReactToastify.css";

const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem('kaldis-theme');var d=t==='dark'||(!t&&window.matchMedia('(prefers-color-scheme: dark)').matches);if(d){document.documentElement.classList.add('dark');}else{document.documentElement.classList.remove('dark');}}catch(e){}})();`;

export const metadata: Metadata = {
  title: "Kaldis Academy | Learning Management System for Schools",
  description:
    "Kaldis Academy is a modern, full-stack Learning Management System designed for schools, teachers, parents, and students. Manage schedules, exams, results, and events from an intuitive dashboard with role-based access.",
  keywords: [
    "Learning Management System",
    "School Management Dashboard",
    "Online School Platform",
    "Student Portal",
    "Teacher Dashboard",
    "Parent Dashboard",
    "Exam Schedule Management",
    "School Events Management",
    "Full Stack LMS",
  ],
  authors: [{ name: "Estifanos Kebede" }],
  openGraph: {
    title: "Kaldis Academy | Learning Management System for Schools",
    description:
      "A full-stack LMS that connects teachers, parents, and students with real-time schedules, exam results, and event updates. Built for modern schools.",
    url: "https://kaldisacadamy.vercel.app",
    siteName: "Kaldis Academy",
    images: [
      {
        url: "https://kaldisacadamy.vercel.app/Kaldis_Home.png",
        width: 1200,
        height: 630,
        alt: "Kaldis Academy School Management Dashboard",
      },
    ],
    locale: "en_US",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const content = (
    <html
      lang="en"
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body
        className="font-sans antialiased bg-slate-50 dark:bg-[#080c14] text-slate-900 dark:text-slate-100 selection:bg-sky-500/20 selection:text-sky-900 dark:selection:text-sky-200 transition-colors duration-150"
        suppressHydrationWarning
      >
        <ExtensionErrorGuard />
        {children}
        <ThemeToastContainer />
      </body>
    </html>
  );

  if (
    process.env.NEXT_PUBLIC_ENABLE_CLERK === "true" &&
    process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY
  ) {
    return <ClerkProvider>{content}</ClerkProvider>;
  }

  return content;
}