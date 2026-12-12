"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function LogoutPage() {
  const router = useRouter();

  useEffect(() => {
    document.cookie = "lms_role=; path=/; max-age=0; SameSite=Lax";
    document.cookie = "lms_user_id=; path=/; max-age=0; SameSite=Lax";
    document.cookie = "lms_user_name=; path=/; max-age=0; SameSite=Lax";
    router.replace("/");
    router.refresh();
  }, [router]);

  return (
    <div className="h-screen flex items-center justify-center bg-slate-50 text-sm text-slate-600">
      Signing out...
    </div>
  );
}
