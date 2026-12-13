"use client";

import { useClerk } from "@clerk/nextjs";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

const hasClerkKey =
  process.env.NEXT_PUBLIC_ENABLE_CLERK === "true" &&
  Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY);

const clearDemoCookies = () => {
  const isHttps = typeof window !== "undefined" && window.location.protocol === "https:";
  const suffix = isHttps ? "; SameSite=None; Secure" : "; SameSite=Lax";
  document.cookie = `lms_role=; path=/; max-age=0${suffix}`;
  document.cookie = `lms_user_id=; path=/; max-age=0${suffix}`;
  document.cookie = `lms_user_name=; path=/; max-age=0${suffix}`;
};

const ClerkLogout = () => {
  const { signOut } = useClerk();
  const router = useRouter();

  useEffect(() => {
    clearDemoCookies();
    signOut({ redirectUrl: "/" }).catch(() => {
      router.replace("/");
      router.refresh();
    });
  }, [signOut, router]);

  return null;
};

const DemoLogout = () => {
  const router = useRouter();

  useEffect(() => {
    clearDemoCookies();
    router.replace("/");
    router.refresh();
  }, [router]);

  return null;
};

export default function LogoutPage() {
  return (
    <div className="min-h-[100dvh] flex items-center justify-center bg-slate-50 dark:bg-[#080c14] px-4">
      {hasClerkKey ? <ClerkLogout /> : <DemoLogout />}
      <div className="bg-white dark:bg-[#0f172a] border border-slate-200/85 dark:border-slate-800/90 rounded-2xl px-6 py-5 text-sm font-medium text-slate-600 dark:text-slate-300">
        Signing out...
      </div>
    </div>
  );
}
