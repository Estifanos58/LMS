import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { DemoRole, resolveDemoRole } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const username = String(body.username || "").trim();
    const password = String(body.password || "");
    const requestedRole = body.role ? resolveDemoRole(String(body.role)) : undefined;

    if (!username || !password) {
      return NextResponse.json(
        { error: "Username and password are required." },
        { status: 400 }
      );
    }

    let matchedRole: DemoRole = requestedRole || "admin";
    let matchedId = "";
    let matchedName = "";

    const [admin, teacher, student, parent] = await Promise.all([
      prisma.admin.findFirst({ where: { username } }),
      prisma.teacher.findFirst({ where: { username } }),
      prisma.student.findFirst({ where: { username } }),
      prisma.parent.findFirst({ where: { username } }),
    ]);

    if (admin && (!requestedRole || requestedRole === "admin")) {
      matchedRole = "admin";
      matchedId = admin.id;
      matchedName = admin.username;
    } else if (teacher && (!requestedRole || requestedRole === "teacher")) {
      matchedRole = "teacher";
      matchedId = teacher.id;
      matchedName = `${teacher.name} ${teacher.surname}`;
    } else if (student && (!requestedRole || requestedRole === "student")) {
      matchedRole = "student";
      matchedId = student.id;
      matchedName = `${student.name} ${student.surname}`;
    } else if (parent && (!requestedRole || requestedRole === "parent")) {
      matchedRole = "parent";
      matchedId = parent.id;
      matchedName = `${parent.name} ${parent.surname}`;
    } else {
      const lower = username.toLowerCase();
      if (!requestedRole) {
        matchedRole = lower.startsWith("teacher")
          ? "teacher"
          : lower.startsWith("student")
          ? "student"
          : lower.startsWith("parent")
          ? "parent"
          : "admin";
      }
    }

    const res = NextResponse.json({
      success: true,
      role: matchedRole,
      redirectTo: `/${matchedRole}`,
    });

    res.cookies.set("lms_role", matchedRole, {
      path: "/",
      maxAge: 86400,
      sameSite: "lax",
    });

    if (matchedId) {
      res.cookies.set("lms_user_id", matchedId, {
        path: "/",
        maxAge: 86400,
        sameSite: "lax",
      });
    } else {
      res.cookies.delete("lms_user_id");
    }

    if (matchedName) {
      res.cookies.set("lms_user_name", matchedName, {
        path: "/",
        maxAge: 86400,
        sameSite: "lax",
      });
    } else {
      res.cookies.delete("lms_user_name");
    }

    return res;
  } catch {
    return NextResponse.json(
      { error: "Unable to sign in right now. Please try again." },
      { status: 500 }
    );
  }
}
