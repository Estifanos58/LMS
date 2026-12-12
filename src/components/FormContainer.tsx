import prisma from "@/lib/prisma";
import FormModal from "./FormModal";
import { getAuthSession } from "@/lib/auth";

export type FormContainerProps = {
  table:
    | "teacher"
    | "student"
    | "parent"
    | "subject"
    | "class"
    | "lesson"
    | "exam"
    | "assignment"
    | "result"
    | "attendance"
    | "event"
    | "announcement";
  type: "create" | "update" | "delete";
  data?: any;
  id?: number | string;
};

const FormContainer = async ({ table, type, data, id }: FormContainerProps) => {
  let relatedData = {};

  const { userId, sessionClaims } = await getAuthSession();
  const role = (sessionClaims?.metadata as { role?: string })?.role;
  const currentUserId = userId;

  if (type !== "delete") {
    switch (table) {
      case "subject":
        const subjectTeachers = await prisma.teacher.findMany({
          select: { id: true, name: true, surname: true },
        });
        relatedData = { teachers: subjectTeachers };
        break;
      case "class":
        const classGrades = await prisma.grade.findMany({
          select: { id: true, level: true },
        });
        const classTeachers = await prisma.teacher.findMany({
          select: { id: true, name: true, surname: true },
        });
        relatedData = { teachers: classTeachers, grades: classGrades };
        break;
      case "teacher":
        const teacherSubjects = await prisma.subject.findMany({
          select: { id: true, name: true },
        });
        relatedData = { subjects: teacherSubjects };
        break;
      case "student": {
        const [studentGrades, studentClasses, studentParents] = await Promise.all([
          prisma.grade.findMany({
            select: { id: true, level: true },
            orderBy: { level: "asc" },
          }),
          prisma.class.findMany({
            include: { _count: { select: { students: true } } },
            orderBy: { name: "asc" },
          }),
          prisma.parent.findMany({
            select: { id: true, name: true, surname: true, username: true },
            orderBy: [{ name: "asc" }, { surname: "asc" }],
          }),
        ]);
        relatedData = {
          classes: studentClasses,
          grades: studentGrades,
          parents: studentParents,
        };
        break;
      }
      case "lesson": {
        const [lessonSubjects, lessonClasses, lessonTeachers] = await Promise.all([
          prisma.subject.findMany({
            select: { id: true, name: true },
            orderBy: { name: "asc" },
          }),
          prisma.class.findMany({
            select: { id: true, name: true },
            orderBy: { name: "asc" },
          }),
          prisma.teacher.findMany({
            select: { id: true, name: true, surname: true },
            orderBy: [{ name: "asc" }, { surname: "asc" }],
          }),
        ]);
        relatedData = {
          subjects: lessonSubjects,
          classes: lessonClasses,
          teachers: lessonTeachers,
        };
        break;
      }
      case "exam":
      case "assignment": {
        const scopedLessons = await prisma.lesson.findMany({
          where: {
            ...(role === "teacher" ? { teacherId: currentUserId! } : {}),
          },
          select: {
            id: true,
            name: true,
            class: { select: { name: true } },
            subject: { select: { name: true } },
          },
          orderBy: { name: "asc" },
        });
        relatedData = { lessons: scopedLessons };
        break;
      }
      case "attendance": {
        const attendanceLessons = await prisma.lesson.findMany({
          where: {
            ...(role === "teacher" ? { teacherId: currentUserId! } : {}),
          },
          select: {
            id: true,
            name: true,
            classId: true,
            class: { select: { name: true } },
            subject: { select: { name: true } },
          },
          orderBy: { name: "asc" },
        });
        const attendanceStudents = await prisma.student.findMany({
          where:
            role === "teacher" && currentUserId
              ? { class: { lessons: { some: { teacherId: currentUserId } } } }
              : undefined,
          select: {
            id: true,
            name: true,
            surname: true,
            classId: true,
            class: { select: { name: true } },
          },
          orderBy: [{ name: "asc" }, { surname: "asc" }],
        });
        relatedData = {
          lessons: attendanceLessons,
          students: attendanceStudents,
        };
        break;
      }
      case "announcement":
      case "event": {
        const targetClasses = await prisma.class.findMany({
          select: { id: true, name: true },
          orderBy: { name: "asc" },
        });
        relatedData = { classes: targetClasses };
        break;
      }
      case "result": {
        const resultStudents = await prisma.student.findMany({
          where:
            role === "teacher" && currentUserId
              ? { class: { lessons: { some: { teacherId: currentUserId } } } }
              : undefined,
          select: {
            id: true,
            name: true,
            surname: true,
            classId: true,
            class: { select: { name: true } },
          },
          orderBy: [{ name: "asc" }, { surname: "asc" }],
        });
        const resultExams = await prisma.exam.findMany({
          where:
            role === "teacher" && currentUserId
              ? { lesson: { teacherId: currentUserId } }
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
        });
        const resultAssignments = await prisma.assignment.findMany({
          where:
            role === "teacher" && currentUserId
              ? { lesson: { teacherId: currentUserId } }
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
        });
        relatedData = {
          students: resultStudents,
          exams: resultExams,
          assignments: resultAssignments,
        };
        break;
      }

      default:
        break;
    }
  }

  return (
    <div className="">
      <FormModal
        table={table}
        type={type}
        data={data}
        id={id}
        relatedData={relatedData}
      />
    </div>
  );
};

export default FormContainer;