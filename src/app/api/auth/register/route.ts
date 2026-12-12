import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { resolveDemoRole } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const role = resolveDemoRole(String(body.role || "student"));
    const firstName = String(body.firstName || "").trim();
    const lastName = String(body.lastName || "").trim();
    const username = String(body.username || "").trim();
    const email = String(body.email || "").trim();
    const password = String(body.password || "");
    const phone = String(body.phone || "").trim();
    const gradeId = Number(body.gradeId) || 1;

    if (!firstName || !lastName) {
      return NextResponse.json(
        { error: "First and last name are required." },
        { status: 400 }
      );
    }

    if (username.length < 3 || username.length > 24) {
      return NextResponse.json(
        { error: "Username must be between 3 and 24 characters." },
        { status: 400 }
      );
    }

    if (password.length < 8) {
      return NextResponse.json(
        { error: "Password must be at least 8 characters." },
        { status: 400 }
      );
    }

    const [existingAdmin, existingTeacher, existingStudent, existingParent] =
      await Promise.all([
        prisma.admin.findFirst({ where: { username } }),
        prisma.teacher.findFirst({ where: { username } }),
        prisma.student.findFirst({ where: { username } }),
        prisma.parent.findFirst({ where: { username } }),
      ]);

    if (existingAdmin || existingTeacher || existingStudent || existingParent) {
      return NextResponse.json(
        { error: "That username is already registered. Choose another." },
        { status: 409 }
      );
    }

    const userId = `${role}_${Date.now()}`;
    const defaultBirthday = new Date();
    defaultBirthday.setFullYear(
      defaultBirthday.getFullYear() - (role === "student" ? 12 : 30)
    );

    if (role === "admin") {
      await prisma.admin.create({
        data: {
          id: userId,
          username,
        },
      });
    } else if (role === "teacher") {
      await prisma.teacher.create({
        data: {
          id: userId,
          username,
          name: firstName,
          surname: lastName,
          email: email || null,
          phone: phone || null,
          address: "Campus Faculty Directory",
          bloodType: "O+",
          sex: "FEMALE",
          birthday: defaultBirthday,
        },
      });
    } else if (role === "parent") {
      await prisma.parent.create({
        data: {
          id: userId,
          username,
          name: firstName,
          surname: lastName,
          email: email || null,
          phone: phone || `555-${String(Date.now()).slice(-7)}`,
          address: "Family Directory",
        },
      });
    } else {
      const classes = await prisma.class.findMany();
      const targetClass =
        classes.find((c) => c.gradeId === gradeId) || classes[0];
      const parents = await prisma.parent.findMany();
      const targetParent = parents[0];

      await prisma.student.create({
        data: {
          id: userId,
          username,
          name: firstName,
          surname: lastName,
          email: email || null,
          phone: phone || null,
          address: "Student Directory",
          bloodType: "O+",
          sex: "MALE",
          birthday: defaultBirthday,
          gradeId: targetClass?.gradeId || gradeId,
          classId: targetClass?.id || 1,
          parentId: targetParent?.id || "parentId1",
        },
      });
    }

    const res = NextResponse.json({
      success: true,
      role,
      userId,
      redirectTo: `/${role}`,
    });

    const isHttps =
      req.headers.get("x-forwarded-proto") === "https" ||
      req.url.startsWith("https://");
    const cookieOptions = isHttps
      ? { path: "/", maxAge: 86400, sameSite: "none" as const, secure: true }
      : { path: "/", maxAge: 86400, sameSite: "lax" as const };

    res.cookies.set("lms_role", role, cookieOptions);
    res.cookies.set("lms_user_id", userId, cookieOptions);
    res.cookies.set("lms_user_name", `${firstName} ${lastName}`, cookieOptions);

    return res;
  } catch {
    return NextResponse.json(
      { error: "Unable to create account right now. Please try again." },
      { status: 500 }
    );
  }
}
