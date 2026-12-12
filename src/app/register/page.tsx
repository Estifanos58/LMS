"use client";

import AuthShell from "@/components/auth/AuthShell";
import * as Clerk from "@clerk/elements/common";
import * as SignUp from "@clerk/elements/sign-up";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, Suspense, useState } from "react";
import { toast } from "react-toastify";

const hasClerkKey = Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY);

const REGISTER_HIGHLIGHTS = [
  {
    index: "01.",
    title: "Select Your Role",
    detail: "Choose Student, Teacher, Parent, or Administrator access.",
  },
  {
    index: "02.",
    title: "Academic Profile",
    detail: "Connect your name, username, and grade or contact details.",
  },
  {
    index: "03.",
    title: "Instant Workspace",
    detail: "Launch directly into your tailored timetable and directory.",
  },
];

const REGISTER_ROLES: {
  role: "student" | "teacher" | "parent" | "admin";
  label: string;
}[] = [
  { role: "student", label: "Student" },
  { role: "teacher", label: "Teacher" },
  { role: "parent", label: "Parent" },
  { role: "admin", label: "Admin" },
];

const ClerkRegisterView = () => {
  const [role, setRole] = useState<"student" | "teacher" | "parent" | "admin">(
    "student"
  );
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [gradeId, setGradeId] = useState("4");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  return (
    <AuthShell
      mode="register"
      showcaseTitle="Join the Kaldis Academy learning community."
      showcaseSubtitle="Create your account to access class schedules, assignments, exam results, and campus communications."
      highlights={REGISTER_HIGHLIGHTS}
    >
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
          Create your account
        </h1>
        <p className="mt-1.5 text-sm text-slate-500">
          Set up your profile to enter the Kaldis Academy portal.
        </p>
      </div>

      <SignUp.Root>
        <SignUp.Step name="start" className="mt-6 flex flex-col gap-4">
          {/* Account Type Segmented Control */}
          <div className="flex flex-col gap-1.5">
            <span className="text-sm font-medium text-slate-700">Account Role</span>
            <div
              role="radiogroup"
              aria-label="Account role"
              className="grid grid-cols-4 gap-1 p-1 bg-slate-100 rounded-lg"
            >
              {REGISTER_ROLES.map((item) => {
                const active = role === item.role;
                return (
                  <button
                    key={item.role}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => {
                      setRole(item.role);
                      if (localError) setLocalError(null);
                    }}
                    className={`min-h-[40px] rounded-md text-xs sm:text-sm font-medium transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 ${
                      active
                        ? "bg-white text-slate-900 shadow-sm"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>

          <Clerk.GlobalError className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg px-3.5 py-2.5" />

          {/* Name Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="clerk-register-first-name"
                className="text-sm font-medium text-slate-700"
              >
                First Name
              </label>
              <input
                id="clerk-register-first-name"
                type="text"
                value={firstName}
                onChange={(e) => {
                  setFirstName(e.target.value);
                  if (localError) setLocalError(null);
                }}
                placeholder="Maya"
                className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:border-slate-900"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="clerk-register-last-name"
                className="text-sm font-medium text-slate-700"
              >
                Last Name
              </label>
              <input
                id="clerk-register-last-name"
                type="text"
                value={lastName}
                onChange={(e) => {
                  setLastName(e.target.value);
                  if (localError) setLocalError(null);
                }}
                placeholder="Bekele"
                className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:border-slate-900"
              />
            </div>
          </div>

          {/* Username & Email */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Clerk.Field name="username" className="flex flex-col gap-1.5">
              <Clerk.Label className="text-sm font-medium text-slate-700">
                Username
              </Clerk.Label>
              <Clerk.Input
                type="text"
                autoComplete="username"
                required
                value={username}
                onChange={(e) => {
                  setUsername(e.target.value);
                  if (localError) setLocalError(null);
                }}
                placeholder="maya.bekele"
                className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:border-slate-900"
              />
              <Clerk.FieldError className="text-xs text-red-600" />
            </Clerk.Field>

            <Clerk.Field name="emailAddress" className="flex flex-col gap-1.5">
              <Clerk.Label className="text-sm font-medium text-slate-700">
                Email Address
              </Clerk.Label>
              <Clerk.Input
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (localError) setLocalError(null);
                }}
                placeholder="maya@kaldis.edu"
                className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:border-slate-900"
              />
              <Clerk.FieldError className="text-xs text-red-600" />
            </Clerk.Field>
          </div>

          {/* Role-specific Contextual Field */}
          {role === "student" && (
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="clerk-register-grade"
                className="text-sm font-medium text-slate-700"
              >
                Grade Level
              </label>
              <select
                id="clerk-register-grade"
                value={gradeId}
                onChange={(e) => setGradeId(e.target.value)}
                className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:border-slate-900"
              >
                {[1, 2, 3, 4, 5, 6].map((g) => (
                  <option key={g} value={String(g)}>
                    Grade {g}
                  </option>
                ))}
              </select>
            </div>
          )}

          {(role === "teacher" || role === "parent") && (
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="clerk-register-phone"
                className="text-sm font-medium text-slate-700"
              >
                Phone Number
              </label>
              <input
                id="clerk-register-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="555-234-5678"
                className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:border-slate-900"
              />
            </div>
          )}

          {/* Password & Confirm */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Clerk.Field name="password" className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between gap-2">
                <Clerk.Label className="text-sm font-medium text-slate-700">
                  Password
                </Clerk.Label>
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="text-xs font-medium text-slate-600 hover:text-slate-900"
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
              <Clerk.Input
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                required
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (localError) setLocalError(null);
                }}
                placeholder="Min. 8 characters"
                className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:border-slate-900"
              />
              <Clerk.FieldError className="text-xs text-red-600" />
            </Clerk.Field>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="clerk-register-confirm-password"
                className="text-sm font-medium text-slate-700"
              >
                Confirm Password
              </label>
              <input
                id="clerk-register-confirm-password"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => {
                  setConfirmPassword(e.target.value);
                  if (localError) setLocalError(null);
                }}
                placeholder="Repeat password"
                className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:border-slate-900"
              />
            </div>
          </div>

          {localError && (
            <div
              role="alert"
              className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg px-3.5 py-2.5"
            >
              <span className="font-medium">Registration error:</span> {localError}
            </div>
          )}

          <SignUp.Captcha className="empty:hidden" />

          <SignUp.Action
            submit
            onClick={(e) => {
              if (confirmPassword && password !== confirmPassword) {
                e.preventDefault();
                setLocalError("Passwords do not match.");
              }
            }}
            className="mt-1 min-h-[44px] w-full rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-slate-800 transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:ring-offset-2"
          >
            Create Account
          </SignUp.Action>
        </SignUp.Step>

        <SignUp.Step name="verifications" className="mt-6 flex flex-col gap-4">
          <SignUp.Strategy name="email_code">
            <Clerk.GlobalError className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg px-3.5 py-2.5" />
            <Clerk.Field name="code" className="flex flex-col gap-1.5">
              <Clerk.Label className="text-sm font-medium text-slate-700">
                Verification Code
              </Clerk.Label>
              <Clerk.Input
                type="otp"
                required
                className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900"
              />
              <Clerk.FieldError className="text-xs text-red-600" />
            </Clerk.Field>
            <SignUp.Action
              submit
              className="mt-1 min-h-[44px] w-full rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-slate-800 transition-colors duration-150"
            >
              Verify & Complete Registration
            </SignUp.Action>
          </SignUp.Strategy>
        </SignUp.Step>
      </SignUp.Root>

      <p className="mt-6 text-center text-sm text-slate-500">
        Already have an account?{" "}
        <Link
          href="/"
          className="font-medium text-slate-900 underline underline-offset-4 decoration-slate-300 hover:decoration-slate-900"
        >
          Sign in instead
        </Link>
      </p>
    </AuthShell>
  );
};

const DemoRegisterView = () => {
  const router = useRouter();
  const [role, setRole] = useState<"student" | "teacher" | "parent" | "admin">(
    "student"
  );
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [gradeId, setGradeId] = useState("4");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!firstName.trim() || !lastName.trim()) {
      setError("Please enter your first and last name.");
      return;
    }

    if (username.trim().length < 3) {
      setError("Username must be at least 3 characters long.");
      return;
    }

    if (password.length < 8) {
      setError("Password must be at least 8 characters long.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          role,
          firstName: firstName.trim(),
          lastName: lastName.trim(),
          username: username.trim(),
          email: email.trim(),
          gradeId: Number(gradeId),
          phone: phone.trim(),
          password,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        setError(data.error || "Unable to create account.");
        setSubmitting(false);
        return;
      }

      toast.success("Account created! Opening your dashboard.");
      router.push(data.redirectTo || `/${role}`);
      router.refresh();
    } catch {
      setError("Network error while creating account. Please try again.");
      setSubmitting(false);
    }
  };

  return (
    <AuthShell
      mode="register"
      showcaseTitle="Join the Kaldis Academy learning community."
      showcaseSubtitle="Create your account to access class schedules, assignments, exam results, and campus communications."
      highlights={REGISTER_HIGHLIGHTS}
    >
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
          Create your account
        </h1>
        <p className="mt-1.5 text-sm text-slate-500">
          Set up your profile to enter the Kaldis Academy portal.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-4" noValidate>
        {/* Account Type Segmented Control */}
        <div className="flex flex-col gap-1.5">
          <span className="text-sm font-medium text-slate-700">Account Role</span>
          <div
            role="radiogroup"
            aria-label="Account role"
            className="grid grid-cols-4 gap-1 p-1 bg-slate-100 rounded-lg"
          >
            {REGISTER_ROLES.map((item) => {
              const active = role === item.role;
              return (
                <button
                  key={item.role}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => {
                    setRole(item.role);
                    if (error) setError(null);
                  }}
                  className={`min-h-[40px] rounded-md text-xs sm:text-sm font-medium transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 ${
                    active
                      ? "bg-white text-slate-900 shadow-sm"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Name Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="register-first-name"
              className="text-sm font-medium text-slate-700"
            >
              First Name
            </label>
            <input
              id="register-first-name"
              type="text"
              required
              value={firstName}
              onChange={(e) => {
                setFirstName(e.target.value);
                if (error) setError(null);
              }}
              placeholder="Maya"
              className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:border-slate-900"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="register-last-name"
              className="text-sm font-medium text-slate-700"
            >
              Last Name
            </label>
            <input
              id="register-last-name"
              type="text"
              required
              value={lastName}
              onChange={(e) => {
                setLastName(e.target.value);
                if (error) setError(null);
              }}
              placeholder="Bekele"
              className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:border-slate-900"
            />
          </div>
        </div>

        {/* Username & Email */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="register-username"
              className="text-sm font-medium text-slate-700"
            >
              Username
            </label>
            <input
              id="register-username"
              type="text"
              autoComplete="username"
              required
              value={username}
              onChange={(e) => {
                setUsername(e.target.value);
                if (error) setError(null);
              }}
              placeholder="maya.bekele"
              className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:border-slate-900"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="register-email"
              className="text-sm font-medium text-slate-700"
            >
              Email Address
            </label>
            <input
              id="register-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="maya@kaldis.edu"
              className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:border-slate-900"
            />
          </div>
        </div>

        {/* Role-specific Contextual Field */}
        {role === "student" && (
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="register-grade"
              className="text-sm font-medium text-slate-700"
            >
              Grade Level
            </label>
            <select
              id="register-grade"
              value={gradeId}
              onChange={(e) => setGradeId(e.target.value)}
              className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:border-slate-900"
            >
              {[1, 2, 3, 4, 5, 6].map((g) => (
                <option key={g} value={String(g)}>
                  Grade {g}
                </option>
              ))}
            </select>
          </div>
        )}

        {(role === "teacher" || role === "parent") && (
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="register-phone"
              className="text-sm font-medium text-slate-700"
            >
              Phone Number
            </label>
            <input
              id="register-phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="555-234-5678"
              className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:border-slate-900"
            />
          </div>
        )}

        {/* Password & Confirm */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="register-password"
                className="text-sm font-medium text-slate-700"
              >
                Password
              </label>
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="text-xs font-medium text-slate-600 hover:text-slate-900"
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
            <input
              id="register-password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              required
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (error) setError(null);
              }}
              placeholder="Min. 8 characters"
              className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:border-slate-900"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="register-confirm-password"
              className="text-sm font-medium text-slate-700"
            >
              Confirm Password
            </label>
            <input
              id="register-confirm-password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              required
              value={confirmPassword}
              onChange={(e) => {
                setConfirmPassword(e.target.value);
                if (error) setError(null);
              }}
              placeholder="Repeat password"
              className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:border-slate-900"
            />
          </div>
        </div>

        {/* Accessible Error Banner */}
        {error && (
          <div
            role="alert"
            className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg px-3.5 py-2.5"
          >
            <span className="font-medium">Registration error:</span> {error}
          </div>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="mt-1 min-h-[44px] w-full rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-60 disabled:cursor-not-allowed transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:ring-offset-2"
        >
          {submitting ? "Creating account..." : "Create Account"}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-slate-500">
        Already have an account?{" "}
        <Link
          href="/"
          className="font-medium text-slate-900 underline underline-offset-4 decoration-slate-300 hover:decoration-slate-900"
        >
          Sign in instead
        </Link>
      </p>
    </AuthShell>
  );
};

const RegisterPage = () => {
  return (
    <Suspense fallback={<div className="min-h-screen bg-white" />}>
      {hasClerkKey ? <ClerkRegisterView /> : <DemoRegisterView />}
    </Suspense>
  );
};

export default RegisterPage;
