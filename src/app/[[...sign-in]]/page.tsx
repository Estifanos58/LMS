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

const ROLE_PRESETS: {
  role: "admin" | "teacher" | "student" | "parent";
  label: string;
  username: string;
  hint: string;
}[] = [
  { role: "admin", label: "Admin", username: "admin1", hint: "Full school directory & analytics" },
  { role: "teacher", label: "Teacher", username: "teacher1", hint: "Classes, lessons & exam grading" },
  { role: "student", label: "Student", username: "student1", hint: "Personal schedule & exam results" },
  { role: "parent", label: "Parent", username: "parentId1", hint: "Family schedules & announcements" },
];

const ClerkLoginView = () => {
  const { user } = useUser();
  const router = useRouter();
  const [selectedRole, setSelectedRole] = useState<
    "admin" | "teacher" | "student" | "parent"
  >("admin");
  const [username, setUsername] = useState("admin1");
  const [password, setPassword] = useState("password");
  const [showPassword, setShowPassword] = useState(false);
  const [showHelp, setShowHelp] = useState(false);

  const activePreset =
    ROLE_PRESETS.find((p) => p.role === selectedRole) || ROLE_PRESETS[0];

  const handleRoleSelect = (preset: (typeof ROLE_PRESETS)[number]) => {
    setSelectedRole(preset.role);
    setUsername(preset.username);
  };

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
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
          Welcome back
        </h1>
        <p className="mt-1.5 text-sm text-slate-500">
          Choose your portal role and sign in to continue.
        </p>
      </div>

      <SignIn.Root>
        <SignIn.Step name="start" className="mt-6 flex flex-col gap-5">
          {/* Role Segmented Selector */}
          <div className="flex flex-col gap-2">
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-sm font-medium text-slate-700">Portal Role</span>
              <span className="text-xs text-slate-500 truncate">
                {activePreset.hint}
              </span>
            </div>
            <div
              role="radiogroup"
              aria-label="Portal role"
              className="grid grid-cols-4 gap-1 p-1 bg-slate-100 rounded-lg"
            >
              {ROLE_PRESETS.map((preset) => {
                const active = selectedRole === preset.role;
                return (
                  <button
                    key={preset.role}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => handleRoleSelect(preset)}
                    className={`min-h-[40px] rounded-md text-xs sm:text-sm font-medium transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 ${
                      active
                        ? "bg-white text-slate-900 shadow-sm"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>
          </div>

          <Clerk.GlobalError className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg px-3.5 py-2.5" />

          <Clerk.Field name="identifier" className="flex flex-col gap-1.5">
            <Clerk.Label className="text-sm font-medium text-slate-700">
              Username
            </Clerk.Label>
            <Clerk.Input
              type="text"
              autoComplete="username"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="e.g. teacher1 or student1"
              className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:border-slate-900"
            />
            <Clerk.FieldError className="text-xs text-red-600" />
          </Clerk.Field>

          <Clerk.Field name="password" className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between gap-2">
              <Clerk.Label className="text-sm font-medium text-slate-700">
                Password
              </Clerk.Label>
              <button
                type="button"
                onClick={() => setShowHelp((prev) => !prev)}
                className="text-xs font-medium text-slate-500 hover:text-slate-900 underline underline-offset-4 decoration-slate-300 transition-colors duration-150 whitespace-nowrap shrink-0"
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
                className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-white pl-3.5 pr-16 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:border-slate-900"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-2 top-1/2 -translate-y-1/2 min-h-[32px] px-2.5 text-xs font-medium text-slate-600 hover:text-slate-900 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900"
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
            <Clerk.FieldError className="text-xs text-red-600" />
            {showHelp && (
              <p className="text-xs text-slate-600 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2">
                Select any portal role above to pre-fill a preset account, or register a new profile on the Register tab.
              </p>
            )}
          </Clerk.Field>

          <SignIn.Action
            submit
            className="mt-1 min-h-[44px] w-full rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-slate-800 transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:ring-offset-2"
          >
            Sign In as {activePreset.label}
          </SignIn.Action>
        </SignIn.Step>
      </SignIn.Root>

      <p className="mt-6 text-center text-sm text-slate-500">
        Need an account?{" "}
        <Link
          href="/register"
          className="font-medium text-slate-900 underline underline-offset-4 decoration-slate-300 hover:decoration-slate-900"
        >
          Register for Kaldis Academy
        </Link>
      </p>
    </AuthShell>
  );
};

const DemoLoginView = () => {
  const router = useRouter();
  const [selectedRole, setSelectedRole] = useState<
    "admin" | "teacher" | "student" | "parent"
  >("admin");
  const [username, setUsername] = useState("admin1");
  const [password, setPassword] = useState("password");
  const [showPassword, setShowPassword] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const activePreset =
    ROLE_PRESETS.find((p) => p.role === selectedRole) || ROLE_PRESETS[0];

  const handleRoleSelect = (preset: (typeof ROLE_PRESETS)[number]) => {
    setSelectedRole(preset.role);
    setUsername(preset.username);
    setError(null);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!username.trim() || !password) {
      setError("Please enter both your username and password.");
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: username.trim(),
          password,
          role: selectedRole,
        }),
      });
      const data = await response.json();

      if (!response.ok) {
        setError(data.error || "Sign in failed. Please check your details.");
        setSubmitting(false);
        return;
      }

      router.push(data.redirectTo || `/${selectedRole}`);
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
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
          Welcome back
        </h1>
        <p className="mt-1.5 text-sm text-slate-500">
          Choose your portal role and sign in to continue.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-5" noValidate>
        {/* Role Segmented Selector */}
        <div className="flex flex-col gap-2">
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-sm font-medium text-slate-700">Portal Role</span>
            <span className="text-xs text-slate-500 truncate">
              {activePreset.hint}
            </span>
          </div>
          <div
            role="radiogroup"
            aria-label="Portal role"
            className="grid grid-cols-4 gap-1 p-1 bg-slate-100 rounded-lg"
          >
            {ROLE_PRESETS.map((preset) => {
              const active = selectedRole === preset.role;
              return (
                <button
                  key={preset.role}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => handleRoleSelect(preset)}
                  className={`min-h-[40px] rounded-md text-xs sm:text-sm font-medium transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 ${
                    active
                      ? "bg-white text-slate-900 shadow-sm"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Username Field */}
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="signin-username"
            className="text-sm font-medium text-slate-700"
          >
            Username
          </label>
          <input
            id="signin-username"
            name="username"
            type="text"
            autoComplete="username"
            required
            value={username}
            onChange={(e) => {
              setUsername(e.target.value);
              if (error) setError(null);
            }}
            placeholder="e.g. teacher1 or student1"
            className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:border-slate-900"
          />
        </div>

        {/* Password Field */}
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="signin-password"
              className="text-sm font-medium text-slate-700"
            >
              Password
            </label>
            <button
              type="button"
              onClick={() => setShowHelp((prev) => !prev)}
              className="text-xs font-medium text-slate-500 hover:text-slate-900 underline underline-offset-4 decoration-slate-300 transition-colors duration-150 whitespace-nowrap shrink-0"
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
              className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-white pl-3.5 pr-16 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:border-slate-900"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute right-2 top-1/2 -translate-y-1/2 min-h-[32px] px-2.5 text-xs font-medium text-slate-600 hover:text-slate-900 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900"
            >
              {showPassword ? "Hide" : "Show"}
            </button>
          </div>
          {showHelp && (
            <p className="text-xs text-slate-600 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2">
              Select any portal role above to pre-fill a preset account, or register a new profile on the Register tab.
            </p>
          )}
        </div>

        {/* Accessible Error Banner */}
        {error && (
          <div
            role="alert"
            className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg px-3.5 py-2.5"
          >
            <span className="font-medium">Sign-in error:</span> {error}
          </div>
        )}

        {/* Primary CTA */}
        <button
          type="submit"
          disabled={submitting}
          className="min-h-[44px] w-full rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-60 disabled:cursor-not-allowed transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:ring-offset-2"
        >
          {submitting ? "Signing in..." : `Sign In as ${activePreset.label}`}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-slate-500">
        New to Kaldis Academy?{" "}
        <Link
          href="/register"
          className="font-medium text-slate-900 underline underline-offset-4 decoration-slate-300 hover:decoration-slate-900"
        >
          Create an account
        </Link>
      </p>
    </AuthShell>
  );
};

const LoginPage = () => {
  return (
    <Suspense fallback={<div className="min-h-screen bg-white" />}>
      {hasClerkKey ? <ClerkLoginView /> : <DemoLoginView />}
    </Suspense>
  );
};

export default LoginPage;