import { getAuthSession, isClerkConfigured } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { Prisma } from "@prisma/client";
import { NextRequest, NextResponse } from "next/server";

const ENTITY_ROLES: Record<string, string[]> = {
  students: ["admin", "teacher"],
  teachers: ["admin", "teacher"],
  parents: ["admin", "teacher"],
  subjects: ["admin"],
  classes: ["admin", "teacher"],
  lessons: ["admin", "teacher"],
  exams: ["admin", "teacher", "student", "parent"],
  assignments: ["admin", "teacher", "student", "parent"],
  results: ["admin", "teacher", "student", "parent"],
  attendance: ["admin", "teacher", "student", "parent"],
  events: ["admin", "teacher", "student", "parent"],
  announcements: ["admin", "teacher", "student", "parent"],
  messages: ["admin", "teacher", "student", "parent"],
};

function escapeCsvCell(value: unknown): string {
  if (value === null || value === undefined) return "";
  let str = value instanceof Date ? value.toISOString() : String(value);
  // Prevent CSV spreadsheet formula injection
  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function toCsv(headers: string[], rows: unknown[][]): string {
  const headerLine = headers.map(escapeCsvCell).join(",");
  const bodyLines = rows.map((row) => row.map(escapeCsvCell).join(","));
  // UTF-8 BOM so Excel opens accented names cleanly
  return "\uFEFF" + [headerLine, ...bodyLines].join("\r\n");
}

function formatDate(d: Date | null | undefined): string {
  if (!d) return "";
  return new Intl.DateTimeFormat("en-CA").format(d);
}

export async function GET(req: NextRequest) {
  try {
    const { userId, sessionClaims } = await getAuthSession();
    const role = (sessionClaims?.metadata as { role?: string })?.role;

    if (isClerkConfigured() && !userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const entity = (searchParams.get("entity") || "students").toLowerCase();
    const search = searchParams.get("search")?.trim() || "";
    const sort = searchParams.get("sort") === "desc" ? "desc" : "asc";
    const classIdRaw = searchParams.get("classId");
    const teacherId = searchParams.get("teacherId") || undefined;
    const studentId = searchParams.get("studentId") || undefined;
    const supervisorId = searchParams.get("supervisorId") || undefined;

    const allowedRoles = ENTITY_ROLES[entity];
    if (!allowedRoles) {
      return NextResponse.json({ error: "Unsupported export entity" }, { status: 400 });
    }

    const effectiveRole = role || "admin";
    if (!allowedRoles.includes(effectiveRole)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const parsedClassId = classIdRaw ? parseInt(classIdRaw, 10) : NaN;
    const validClassId = !Number.isNaN(parsedClassId) ? parsedClassId : undefined;

    let csvContent = "";

    switch (entity) {
      case "students": {
        const where: Prisma.StudentWhereInput = {};
        if (teacherId) where.class = { lessons: { some: { teacherId } } };
        if (validClassId !== undefined) where.classId = validClassId;
        if (search) {
          where.OR = [
            { name: { contains: search, mode: "insensitive" } },
            { surname: { contains: search, mode: "insensitive" } },
            { username: { contains: search, mode: "insensitive" } },
          ];
        }
        const items = await prisma.student.findMany({
          where,
          include: { class: true, grade: true, parent: true },
          orderBy: { name: sort },
        });
        csvContent = toCsv(
          ["Student ID", "First Name", "Last Name", "Class", "Grade", "Email", "Phone", "Address", "Blood Type", "Sex", "Birthday", "Parent"],
          items.map((s) => [
            s.username,
            s.name,
            s.surname,
            s.class?.name || "",
            s.grade?.level ?? s.class?.name?.[0] ?? "",
            s.email || "",
            s.phone || "",
            s.address,
            s.bloodType,
            s.sex,
            formatDate(s.birthday),
            s.parent ? `${s.parent.name} ${s.parent.surname}` : "",
          ])
        );
        break;
      }

      case "teachers": {
        const where: Prisma.TeacherWhereInput = {};
        if (validClassId !== undefined) where.lessons = { some: { classId: validClassId } };
        if (search) {
          where.OR = [
            { name: { contains: search, mode: "insensitive" } },
            { surname: { contains: search, mode: "insensitive" } },
            { username: { contains: search, mode: "insensitive" } },
          ];
        }
        const items = await prisma.teacher.findMany({
          where,
          include: { subjects: true, classes: true },
          orderBy: { name: sort },
        });
        csvContent = toCsv(
          ["Teacher ID", "First Name", "Last Name", "Email", "Phone", "Address", "Subjects", "Classes", "Blood Type", "Sex", "Birthday"],
          items.map((t) => [
            t.username,
            t.name,
            t.surname,
            t.email || "",
            t.phone || "",
            t.address,
            t.subjects.map((sub) => sub.name).join("; "),
            t.classes.map((c) => c.name).join("; "),
            t.bloodType,
            t.sex,
            formatDate(t.birthday),
          ])
        );
        break;
      }

      case "parents": {
        const where: Prisma.ParentWhereInput = {};
        if (search) {
          where.OR = [
            { name: { contains: search, mode: "insensitive" } },
            { surname: { contains: search, mode: "insensitive" } },
          ];
        }
        const items = await prisma.parent.findMany({
          where,
          include: { students: true },
          orderBy: { name: sort },
        });
        csvContent = toCsv(
          ["Parent ID", "First Name", "Last Name", "Email", "Phone", "Address", "Students"],
          items.map((p) => [
            p.username,
            p.name,
            p.surname,
            p.email || "",
            p.phone,
            p.address,
            p.students.map((st) => `${st.name} ${st.surname}`).join("; "),
          ])
        );
        break;
      }

      case "subjects": {
        const where: Prisma.SubjectWhereInput = search
          ? { name: { contains: search, mode: "insensitive" } }
          : {};
        const items = await prisma.subject.findMany({
          where,
          include: { teachers: true },
          orderBy: { name: sort },
        });
        csvContent = toCsv(
          ["Subject ID", "Subject Name", "Teachers"],
          items.map((s) => [
            s.id,
            s.name,
            s.teachers.map((t) => `${t.name} ${t.surname}`).join("; "),
          ])
        );
        break;
      }

      case "classes": {
        const where: Prisma.ClassWhereInput = {};
        if (supervisorId) where.supervisorId = supervisorId;
        if (search) where.name = { contains: search, mode: "insensitive" };
        const items = await prisma.class.findMany({
          where,
          include: { supervisor: true, grade: true, _count: { select: { students: true } } },
          orderBy: { name: sort },
        });
        csvContent = toCsv(
          ["Class ID", "Class Name", "Grade", "Capacity", "Enrolled", "Supervisor"],
          items.map((c) => [
            c.id,
            c.name,
            c.grade?.level ?? c.name?.[0] ?? "",
            c.capacity,
            c._count.students,
            c.supervisor ? `${c.supervisor.name} ${c.supervisor.surname}` : "",
          ])
        );
        break;
      }

      case "lessons": {
        const where: Prisma.LessonWhereInput = {};
        if (validClassId !== undefined) where.classId = validClassId;
        if (teacherId) where.teacherId = teacherId;
        if (search) {
          where.OR = [
            { subject: { name: { contains: search, mode: "insensitive" } } },
            { teacher: { name: { contains: search, mode: "insensitive" } } },
          ];
        }
        const items = await prisma.lesson.findMany({
          where,
          include: { subject: true, class: true, teacher: true },
          orderBy: { startTime: sort },
        });
        csvContent = toCsv(
          ["Lesson ID", "Lesson Name", "Subject", "Class", "Teacher", "Day", "Start Time", "End Time"],
          items.map((l) => [
            l.id,
            l.name,
            l.subject?.name || "",
            l.class?.name || "",
            l.teacher ? `${l.teacher.name} ${l.teacher.surname}` : "",
            l.day,
            l.startTime.toISOString(),
            l.endTime.toISOString(),
          ])
        );
        break;
      }

      case "exams": {
        const lessonFilter: Prisma.LessonWhereInput = {};
        if (validClassId !== undefined) lessonFilter.classId = validClassId;
        if (teacherId) lessonFilter.teacherId = teacherId;
        if (search) lessonFilter.subject = { name: { contains: search, mode: "insensitive" } };
        if (effectiveRole === "teacher" && userId) lessonFilter.teacherId = userId;
        if (effectiveRole === "student" && userId) lessonFilter.class = { students: { some: { id: userId } } };
        if (effectiveRole === "parent" && userId) lessonFilter.class = { students: { some: { parentId: userId } } };

        const items = await prisma.exam.findMany({
          where: Object.keys(lessonFilter).length > 0 ? { lesson: lessonFilter } : {},
          include: { lesson: { include: { subject: true, class: true, teacher: true } } },
          orderBy: { startTime: sort },
        });
        csvContent = toCsv(
          ["Exam ID", "Title", "Subject", "Class", "Teacher", "Start Time", "End Time"],
          items.map((e) => [
            e.id,
            e.title,
            e.lesson?.subject?.name || "",
            e.lesson?.class?.name || "",
            e.lesson?.teacher ? `${e.lesson.teacher.name} ${e.lesson.teacher.surname}` : "",
            formatDate(e.startTime),
            formatDate(e.endTime),
          ])
        );
        break;
      }

      case "assignments": {
        const lessonFilter: Prisma.LessonWhereInput = {};
        if (validClassId !== undefined) lessonFilter.classId = validClassId;
        if (teacherId) lessonFilter.teacherId = teacherId;
        if (search) lessonFilter.subject = { name: { contains: search, mode: "insensitive" } };
        if (effectiveRole === "teacher" && userId) lessonFilter.teacherId = userId;
        if (effectiveRole === "student" && userId) lessonFilter.class = { students: { some: { id: userId } } };
        if (effectiveRole === "parent" && userId) lessonFilter.class = { students: { some: { parentId: userId } } };

        const items = await prisma.assignment.findMany({
          where: Object.keys(lessonFilter).length > 0 ? { lesson: lessonFilter } : {},
          include: { lesson: { include: { subject: true, class: true, teacher: true } } },
          orderBy: { dueDate: sort },
        });
        csvContent = toCsv(
          ["Assignment ID", "Title", "Subject", "Class", "Teacher", "Start Date", "Due Date"],
          items.map((a) => [
            a.id,
            a.title,
            a.lesson?.subject?.name || "",
            a.lesson?.class?.name || "",
            a.lesson?.teacher ? `${a.lesson.teacher.name} ${a.lesson.teacher.surname}` : "",
            formatDate(a.startDate),
            formatDate(a.dueDate),
          ])
        );
        break;
      }

      case "results": {
        const andConditions: Prisma.ResultWhereInput[] = [];
        if (studentId) andConditions.push({ studentId });
        if (search) {
          andConditions.push({
            OR: [
              { exam: { title: { contains: search, mode: "insensitive" } } },
              { assignment: { title: { contains: search, mode: "insensitive" } } },
              { student: { name: { contains: search, mode: "insensitive" } } },
              { student: { surname: { contains: search, mode: "insensitive" } } },
            ],
          });
        }
        if (effectiveRole === "teacher" && userId) {
          andConditions.push({
            OR: [
              { exam: { lesson: { teacherId: userId } } },
              { assignment: { lesson: { teacherId: userId } } },
            ],
          });
        } else if (effectiveRole === "student" && userId) {
          andConditions.push({ studentId: userId });
        } else if (effectiveRole === "parent" && userId) {
          andConditions.push({ student: { parentId: userId } });
        }

        const items = await prisma.result.findMany({
          where: andConditions.length > 0 ? { AND: andConditions } : {},
          include: {
            student: true,
            exam: { include: { lesson: { include: { class: true, teacher: true } } } },
            assignment: { include: { lesson: { include: { class: true, teacher: true } } } },
          },
          orderBy: { score: sort },
        });
        csvContent = toCsv(
          ["Result ID", "Assessment", "Type", "Student", "Score", "Class", "Teacher", "Date"],
          items.flatMap((r) => {
            const assessment = r.exam || r.assignment;
            if (!assessment) return [];
            const isExam = "startTime" in assessment;
            return [
              [
                r.id,
                assessment.title,
                isExam ? "Exam" : "Assignment",
                `${r.student.name} ${r.student.surname}`,
                r.score,
                assessment.lesson?.class?.name || "",
                assessment.lesson?.teacher
                  ? `${assessment.lesson.teacher.name} ${assessment.lesson.teacher.surname}`
                  : "",
                formatDate(isExam ? assessment.startTime : assessment.startDate),
              ],
            ];
          })
        );
        break;
      }

      case "attendance": {
        const andConditions: Prisma.AttendanceWhereInput[] = [];
        if (search) {
          andConditions.push({
            OR: [
              { student: { name: { contains: search, mode: "insensitive" } } },
              { student: { surname: { contains: search, mode: "insensitive" } } },
              { lesson: { name: { contains: search, mode: "insensitive" } } },
            ],
          });
        }
        if (effectiveRole === "teacher" && userId) andConditions.push({ lesson: { teacherId: userId } });
        if (effectiveRole === "student" && userId) andConditions.push({ studentId: userId });
        if (effectiveRole === "parent" && userId) andConditions.push({ student: { parentId: userId } });

        const items = await prisma.attendance.findMany({
          where: andConditions.length > 0 ? { AND: andConditions } : {},
          include: {
            student: true,
            lesson: { include: { class: true, subject: true } },
          },
          orderBy: { date: sort === "asc" ? "asc" : "desc" },
        });
        csvContent = toCsv(
          ["Attendance ID", "Student", "Subject", "Lesson", "Class", "Date", "Status"],
          items.map((a) => [
            a.id,
            a.student ? `${a.student.name} ${a.student.surname}` : "",
            a.lesson?.subject?.name || "",
            a.lesson?.name || "",
            a.lesson?.class?.name || "",
            formatDate(a.date),
            a.present ? "Present" : "Absent",
          ])
        );
        break;
      }

      case "events": {
        const where: Prisma.EventWhereInput = {};
        if (search) where.title = { contains: search, mode: "insensitive" };
        if (effectiveRole !== "admin") {
          const roleCond =
            effectiveRole === "teacher" && userId
              ? { lessons: { some: { teacherId: userId } } }
              : effectiveRole === "student" && userId
              ? { students: { some: { id: userId } } }
              : effectiveRole === "parent" && userId
              ? { students: { some: { parentId: userId } } }
              : {};
          where.OR = [{ classId: null }, { class: roleCond }];
        }
        const items = await prisma.event.findMany({
          where,
          include: { class: true },
          orderBy: { startTime: sort },
        });
        csvContent = toCsv(
          ["Event ID", "Title", "Description", "Class", "Start Time", "End Time"],
          items.map((ev) => [
            ev.id,
            ev.title,
            ev.description,
            ev.class?.name || "All Campus",
            ev.startTime.toISOString(),
            ev.endTime.toISOString(),
          ])
        );
        break;
      }

      case "announcements":
      case "messages": {
        const where: Prisma.AnnouncementWhereInput = {};
        if (search) {
          where.OR = [
            { title: { contains: search, mode: "insensitive" } },
            { description: { contains: search, mode: "insensitive" } },
          ];
        }
        if (effectiveRole !== "admin") {
          const roleCond =
            effectiveRole === "teacher" && userId
              ? { lessons: { some: { teacherId: userId } } }
              : effectiveRole === "student" && userId
              ? { students: { some: { id: userId } } }
              : effectiveRole === "parent" && userId
              ? { students: { some: { parentId: userId } } }
              : {};
          where.AND = [{ OR: [{ classId: null }, { class: roleCond }] }];
        }
        const items = await prisma.announcement.findMany({
          where,
          include: { class: true },
          orderBy: { date: sort === "asc" ? "asc" : "desc" },
        });
        csvContent = toCsv(
          ["ID", "Title", "Message", "Audience", "Date"],
          items.map((a) => [
            a.id,
            a.title,
            a.description,
            a.class?.name || "All Campus",
            formatDate(a.date),
          ])
        );
        break;
      }
    }

    const dateStamp = new Date().toISOString().slice(0, 10);
    return new NextResponse(csvContent, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="kaldis-${entity}-${dateStamp}.csv"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (err) {
    console.error("CSV export failed:", err);
    return NextResponse.json(
      { error: "Unable to generate CSV export." },
      { status: 500 }
    );
  }
}
