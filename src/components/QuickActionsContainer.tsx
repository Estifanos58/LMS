import { getAuthSession } from "@/lib/auth";
import prisma from "@/lib/prisma";
import QuickActionsFab, { QuickActionsRelatedData } from "./QuickActionsFab";

const QuickActionsContainer = async () => {
  const { userId, sessionClaims } = await getAuthSession();
  const role = (sessionClaims?.metadata as { role?: string })?.role || "admin";

  const relatedData: QuickActionsRelatedData = {
    lessons: [],
    students: [],
    classes: [],
    grades: [],
    exams: [],
    assignments: [],
    parents: [],
  };

  if (role === "admin" || role === "teacher") {
    const [lessons, students, classes, grades, exams, assignments, parents] =
      await Promise.all([
        prisma.lesson.findMany({
          where: role === "teacher" && userId ? { teacherId: userId } : undefined,
          select: {
            id: true,
            name: true,
            classId: true,
            class: { select: { name: true } },
            subject: { select: { name: true } },
          },
          orderBy: { name: "asc" },
        }),
        prisma.student.findMany({
          where:
            role === "teacher" && userId
              ? { class: { lessons: { some: { teacherId: userId } } } }
              : undefined,
          select: {
            id: true,
            name: true,
            surname: true,
            classId: true,
            class: { select: { name: true } },
          },
          orderBy: [{ name: "asc" }, { surname: "asc" }],
        }),
        prisma.class.findMany({
          select: {
            id: true,
            name: true,
            capacity: true,
            _count: { select: { students: true } },
          },
          orderBy: { name: "asc" },
        }),
        role === "admin"
          ? prisma.grade.findMany({
              select: { id: true, level: true },
              orderBy: { level: "asc" },
            })
          : Promise.resolve([]),
        prisma.exam.findMany({
          where:
            role === "teacher" && userId
              ? { lesson: { teacherId: userId } }
              : undefined,
          select: {
            id: true,
            title: true,
            lesson: {
              select: {
                classId: true,
                class: { select: { name: true } },
                subject: { select: { name: true } },
              },
            },
          },
          orderBy: { startTime: "desc" },
        }),
        prisma.assignment.findMany({
          where:
            role === "teacher" && userId
              ? { lesson: { teacherId: userId } }
              : undefined,
          select: {
            id: true,
            title: true,
            lesson: {
              select: {
                classId: true,
                class: { select: { name: true } },
                subject: { select: { name: true } },
              },
            },
          },
          orderBy: { dueDate: "desc" },
        }),
        role === "admin"
          ? prisma.parent.findMany({
              select: { id: true, name: true, surname: true, username: true },
              orderBy: [{ name: "asc" }, { surname: "asc" }],
            })
          : Promise.resolve([]),
      ]);

    relatedData.lessons = lessons;
    relatedData.students = students;
    relatedData.classes = classes;
    relatedData.grades = grades;
    relatedData.exams = exams;
    relatedData.assignments = assignments;
    relatedData.parents = parents;
  }

  return <QuickActionsFab role={role} relatedData={relatedData} />;
};

export default QuickActionsContainer;
