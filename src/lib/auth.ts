import { cookies } from "next/headers";

export type DemoRole = "admin" | "teacher" | "student" | "parent";

const DEMO_USERS: Record<
  DemoRole,
  { id: string; firstName: string; lastName: string; username: string }
> = {
  admin: { id: "admin1", firstName: "Admin", lastName: "User", username: "admin1" },
  teacher: { id: "teacher1", firstName: "John", lastName: "Doe", username: "teacher1" },
  student: { id: "student1", firstName: "Alex", lastName: "Brown", username: "student1" },
  parent: { id: "parentId1", firstName: "Robert", lastName: "Brown", username: "parentId1" },
};

export function isClerkConfigured(): boolean {
  return (
    process.env.NEXT_PUBLIC_ENABLE_CLERK === "true" &&
    Boolean(
      process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY && process.env.CLERK_SECRET_KEY
    )
  );
}

export function resolveDemoRole(rawRole?: string): DemoRole {
  if (
    rawRole === "teacher" ||
    rawRole === "student" ||
    rawRole === "parent" ||
    rawRole === "admin"
  ) {
    return rawRole;
  }
  return "admin";
}

export async function getAuthSession(): Promise<{
  userId: string | null;
  sessionClaims: { metadata?: { role?: string } } | null;
}> {
  if (isClerkConfigured()) {
    const { auth } = await import("@clerk/nextjs/server");
    const session = await auth();
    return {
      userId: session.userId,
      sessionClaims:
        (session.sessionClaims as { metadata?: { role?: string } } | null) ??
        null,
    };
  }

  const cookieStore = await cookies();
  const role = resolveDemoRole(cookieStore.get("lms_role")?.value);
  const customUserId = cookieStore.get("lms_user_id")?.value;
  const demoUser = DEMO_USERS[role];

  return {
    userId: customUserId || demoUser.id,
    sessionClaims: {
      metadata: { role },
    },
  };
}

export async function getCurrentUser() {
  if (isClerkConfigured()) {
    const { currentUser } = await import("@clerk/nextjs/server");
    return await currentUser();
  }

  const cookieStore = await cookies();
  const role = resolveDemoRole(cookieStore.get("lms_role")?.value);
  const customUserId = cookieStore.get("lms_user_id")?.value;
  const customUserName = cookieStore.get("lms_user_name")?.value;
  const demoUser = DEMO_USERS[role];

  const [firstName, ...rest] = (customUserName || "").trim().split(/\s+/);
  const lastName = rest.join(" ");

  return {
    id: customUserId || demoUser.id,
    firstName: firstName || demoUser.firstName,
    lastName: lastName || (firstName ? "" : demoUser.lastName),
    username: demoUser.username,
    publicMetadata: { role },
  };
}

export async function getAuthClerkClient() {
  if (isClerkConfigured()) {
    const { clerkClient } = await import("@clerk/nextjs/server");
    return await clerkClient();
  }

  return {
    users: {
      createUser: async (params: { publicMetadata?: { role?: string } }) => ({
        id: `${params?.publicMetadata?.role || "user"}_${Date.now()}`,
      }),
      updateUser: async (id: string) => ({ id }),
      deleteUser: async (id: string) => ({ id }),
    },
  };
}
