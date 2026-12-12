"use client";

import AuthShell from "@/components/auth/AuthShell";
import * as Clerk from "@clerk/elements/common";
import * as SignIn from "@clerk/elements/sign-in";
import { useUser } from "@clerk/nextjs";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, Suspense, useEffect, useState } from "react";

const hasClerkKey = Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY);

const SIGNIN_HIGHLIGHTS = [
  {
    index: "01.",
    title: "Live Timetables",
    detail: "Weekly lesson blocks, room assignments, and exam schedules in one view.",
  },
  {
    index: "02.",
    title: "Attendance & Grades",
    detail: "Real-time daily attendance logs and term assessment scores.",
  },
  {
    index: "03.",
    title: "Campus Notices",
    detail: "Direct announcements and event updates scoped to your classes.",
  },
];

const inputClass =
  "min-h-[44px] w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 dark:focus-visible:ring-slate-400 focus-visible:border-slate-900 dark:focus-visible:border-slate-400";

const ClerkLoginView = () => {
  const { user } = useUser();
  const router = useRouter();
  const [email, setEmail] = useState("admin@gmail.com");
  const [password, setPassword] = useState("Adminpassword");
  const [showPassword, setShowPassword] = useState(false);
  const [showHelp, setShowHelp] = useState(false);

  useEffect(() => {
    const role = user?.publicMetadata.role;
    if (role) {
      router.push(`/${role}`);
    }
  }, [user, router]);

  return (
    <AuthShell
      mode="signin"
      showcaseTitle="Academic clarity for every classroom and household."
      showcaseSubtitle="Sign in to review class timetables, track attendance, and stay aligned across teachers, students, and families."
      highlights={SIGNIN_HIGHLIGHTS}
    >
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
          Welcome back
        </h1>
        <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">
          Enter your email and password to access your Kaldis Academy portal.
        </p>
      </div>

      <SignIn.Root>
        <SignIn.Step name="start" className="mt-6 flex flex-col gap-5">
          <Clerk.GlobalError className="text-sm text-red-700 dark:text-red-300 bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900 rounded-lg px-3.5 py-2.5" />

          <Clerk.Field name="identifier" className="flex flex-col gap-1.5">
            <Clerk.Label className="text-sm font-medium text-slate-700 dark:text-slate-300">
              Email
            </Clerk.Label>
            <Clerk.Input
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@gmail.com"
              className={inputClass}
            />
            <Clerk.FieldError className="text-xs text-red-600 dark:text-red-400" />
          </Clerk.Field>

          <Clerk.Field name="password" className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between gap-2">
              <Clerk.Label className="text-sm font-medium text-slate-700 dark:text-slate-300">
                Password
              </Clerk.Label>
              <button
                type="button"
                onClick={() => setShowHelp((prev) => !prev)}
                className="text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 underline underline-offset-4 decoration-slate-300 dark:decoration-slate-600 transition-colors duration-150 whitespace-nowrap shrink-0"
              >
                {showHelp ? "Hide help" : "Forgot credentials?"}
              </button>
            </div>
            <div className="relative">
              <Clerk.Input
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="min-h-[44px] w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 pl-3.5 pr-16 py-2 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 dark:focus-visible:ring-slate-400 focus-visible:border-slate-900 dark:focus-visible:border-slate-400"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-2 top-1/2 -translate-y-1/2 min-h-[32px] px-2.5 text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 dark:focus-visible:ring-slate-400"
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
            <Clerk.FieldError className="text-xs text-red-600 dark:text-red-400" />
            {showHelp && (
              <p className="text-xs text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg px-3 py-2">
                Use your registered school email and password, or create a new profile on the Register tab.
              </p>
            )}
          </Clerk.Field>

          <SignIn.Action
            submit
            className="mt-1 min-h-[44px] w-full rounded-lg bg-slate-900 dark:bg-slate-100 px-5 py-2.5 text-sm font-medium text-white dark:text-slate-950 hover:bg-slate-800 dark:hover:bg-slate-200 transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 dark:focus-visible:ring-slate-400 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-950"
          >
            Sign In
          </SignIn.Action>
        </SignIn.Step>
      </SignIn.Root>

      <p className="mt-6 text-center text-sm text-slate-500 dark:text-slate-400">
        Need an account?{" "}
        <Link
          href="/register"
          className="font-medium text-slate-900 dark:text-slate-100 underline underline-offset-4 decoration-slate-300 dark:decoration-slate-600 hover:decoration-slate-900 dark:hover:decoration-slate-200"
        >
          Register for Kaldis Academy
        </Link>
      </p>
    </AuthShell>
  );
};

const DemoLoginView = () => {
  const router = useRouter();
  const [email, setEmail] = useState("admin@gmail.com");
  const [password, setPassword] = useState("Adminpassword");
  const [showPassword, setShowPassword] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!email.trim() || !password) {
      setError("Please enter both your email and password.");
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim(),
          username: email.trim(),
          password,
        }),
      });
      const data = await response.json();

      if (!response.ok) {
        setError(data.error || "Sign in failed. Please check your details.");
        setSubmitting(false);
        return;
      }

      router.push(data.redirectTo || "/admin");
      router.refresh();
    } catch {
      setError("Network error while signing in. Please try again.");
      setSubmitting(false);
    }
  };

  return (
    <AuthShell
      mode="signin"
      showcaseTitle="Academic clarity for every classroom and household."
      showcaseSubtitle="Sign in to review class timetables, track attendance, and stay aligned across teachers, students, and families."
      highlights={SIGNIN_HIGHLIGHTS}
    >
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
          Welcome back
        </h1>
        <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">
          Enter your email and password to access your Kaldis Academy portal.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-5" noValidate>
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="signin-email"
            className="text-sm font-medium text-slate-700 dark:text-slate-300"
          >
            Email
          </label>
          <input
            id="signin-email"
            name="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (error) setError(null);
            }}
            placeholder="admin@gmail.com"
            className={inputClass}
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="signin-password"
              className="text-sm font-medium text-slate-700 dark:text-slate-300"
            >
              Password
            </label>
            <button
              type="button"
              onClick={() => setShowHelp((prev) => !prev)}
              className="text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 underline underline-offset-4 decoration-slate-300 dark:decoration-slate-600 transition-colors duration-150 whitespace-nowrap shrink-0"
            >
              {showHelp ? "Hide help" : "Forgot credentials?"}
            </button>
          </div>
          <div className="relative">
            <input
              id="signin-password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (error) setError(null);
              }}
              className="min-h-[44px] w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 pl-3.5 pr-16 py-2 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 dark:focus-visible:ring-slate-400 focus-visible:border-slate-900 dark:focus-visible:border-slate-400"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute right-2 top-1/2 -translate-y-1/2 min-h-[32px] px-2.5 text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 dark:focus-visible:ring-slate-400"
            >
              {showPassword ? "Hide" : "Show"}
            </button>
          </div>
          {showHelp && (
            <p className="text-xs text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg px-3 py-2">
              Use your registered email and password, or create a new profile with your role on the Register tab.
            </p>
          )}
        </div>

        {error && (
          <div
            role="alert"
            className="text-sm text-red-700 dark:text-red-300 bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900 rounded-lg px-3.5 py-2.5"
          >
            <span className="font-medium">Sign-in error:</span> {error}
          </div>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="min-h-[44px] w-full rounded-lg bg-slate-900 dark:bg-slate-100 px-5 py-2.5 text-sm font-medium text-white dark:text-slate-950 hover:bg-slate-800 dark:hover:bg-slate-200 disabled:opacity-60 disabled:cursor-not-allowed transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 dark:focus-visible:ring-slate-400 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-950"
        >
          {submitting ? "Signing in..." : "Sign In"}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-slate-500 dark:text-slate-400">
        New to Kaldis Academy?{" "}
        <Link
          href="/register"
          className="font-medium text-slate-900 dark:text-slate-100 underline underline-offset-4 decoration-slate-300 dark:decoration-slate-600 hover:decoration-slate-900 dark:hover:decoration-slate-200"
        >
          Create an account
        </Link>
      </p>
    </AuthShell>
  );
};

const LoginPage = () => {
  return (
    <Suspense fallback={<div className="min-h-screen bg-white dark:bg-slate-950" />}>
      {hasClerkKey ? <ClerkLoginView /> : <DemoLoginView />}
    </Suspense>
  );
};

export default LoginPage;