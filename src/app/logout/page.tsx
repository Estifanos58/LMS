"use client";

import { useClerk } from "@clerk/nextjs";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

const hasClerkKey = Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY);

const clearDemoCookies = () => {
  document.cookie = "lms_role=; path=/; max-age=0; SameSite=Lax";
  document.cookie = "lms_user_id=; path=/; max-age=0; SameSite=Lax";
  document.cookie = "lms_user_name=; path=/; max-age=0; SameSite=Lax";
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
    <div className="h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 text-sm text-slate-600 dark:text-slate-400">
      {hasClerkKey ? <ClerkLogout /> : <DemoLogout />}
      Signing out...
    </div>
  );
}
