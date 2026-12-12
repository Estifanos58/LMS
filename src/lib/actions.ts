"use server";

import { revalidatePath } from "next/cache";
import {
  announcementSchema,
  AnnouncementSchema,
  assignmentSchema,
  AssignmentSchema,
  attendanceSchema,
  AttendanceSchema,
  ClassSchema,
  eventSchema,
  EventSchema,
  ExamSchema,
  lessonSchema,
  LessonSchema,
  parentSchema,
  ParentSchema,
  resultSchema,
  ResultSchema,
  StudentSchema,
  SubjectSchema,
  TeacherSchema,
} from "./formValidationSchemas";
import prisma from "./prisma";
import { getAuthClerkClient, getAuthSession } from "./auth";
import {
  buildAttendanceActivityItem,
  buildResultActivityItem,
  emitActivityEvent,
} from "./activityStream";

type CurrentState = { success: boolean; error: boolean; message?: string };

export const createSubject = async (
  currentState: CurrentState,
  data: SubjectSchema
) => {
  try {
    await prisma.subject.create({
      data: {
        name: data.name,
        teachers: {
          connect: data.teachers.map((teacherId) => ({ id: teacherId })),
        },
      },
    });

    revalidatePath("/list/subjects");
    return { success: true, error: false };
  } catch (err) {
    console.log(err);
    return { success: false, error: true };
  }
};

export const updateSubject = async (
  currentState: CurrentState,
  data: SubjectSchema
) => {
  try {
    await prisma.subject.update({
      where: {
        id: data.id,
      },
      data: {
        name: data.name,
        teachers: {
          set: data.teachers.map((teacherId) => ({ id: teacherId })),
        },
      },
    });

    revalidatePath("/list/subjects");
    return { success: true, error: false };
  } catch (err) {
    console.log(err);
    return { success: false, error: true };
  }
};

export const deleteSubject = async (
  currentState: CurrentState,
  data: FormData
) => {
  const id = data.get("id") as string;
  try {
    await prisma.subject.delete({
      where: {
        id: parseInt(id),
      },
    });

    revalidatePath("/list/subjects");
    return { success: true, error: false };
  } catch (err) {
    console.log(err);
    return { success: false, error: true };
  }
};

export const createClass = async (
  currentState: CurrentState,
  data: ClassSchema
) => {
  try {
    await prisma.class.create({
      data: {
        name: data.name,
        capacity: Number(data.capacity),
        gradeId: Number(data.gradeId),
        supervisorId: data.supervisorId || null,
      },
    });

    revalidatePath("/list/classes");
    return { success: true, error: false };
  } catch (err) {
    console.log(err);
    return { success: false, error: true };
  }
};

export const updateClass = async (
  currentState: CurrentState,
  data: ClassSchema
) => {
  try {
    await prisma.class.update({
      where: {
        id: Number(data.id),
      },
      data: {
        name: data.name,
        capacity: Number(data.capacity),
        gradeId: Number(data.gradeId),
        supervisorId: data.supervisorId || null,
      },
    });

    revalidatePath("/list/classes");
    return { success: true, error: false };
  } catch (err) {
    console.log(err);
    return { success: false, error: true };
  }
};

export const deleteClass = async (
  currentState: CurrentState,
  data: FormData
) => {
  const id = data.get("id") as string;
  try {
    await prisma.class.delete({
      where: {
        id: parseInt(id),
      },
    });

    revalidatePath("/list/classes");
    return { success: true, error: false };
  } catch (err) {
    console.log(err);
    return { success: false, error: true };
  }
};

export const createTeacher = async (
  currentState: CurrentState,
  data: TeacherSchema
) => {
  try {
    const client = await getAuthClerkClient()  
    const user = await client.users.createUser({
      username: data.username,
      password: data.password,
      firstName: data.name,
      lastName: data.surname,
      publicMetadata:{role:"teacher"}
    });

    await prisma.teacher.create({
      data: {
        id: user.id,
        username: data.username,
        name: data.name,
        surname: data.surname,
        email: data.email || null,
        phone: data.phone || null,
        address: data.address,
        img: data.img || null,
        bloodType: data.bloodType,
        sex: data.sex,
        birthday: data.birthday,
        subjects: {
          connect: data.subjects?.map((subjectId: string) => ({
            id: parseInt(subjectId),
          })),
        },
      },
    });

    revalidatePath("/list/teachers");
    revalidatePath("/admin");
    return { success: true, error: false };
  } catch (err) {
    console.log(err);
    return { success: false, error: true };
  }
};

export const updateTeacher = async (
  currentState: CurrentState,
  data: TeacherSchema
) => {
  if (!data.id) {
    return { success: false, error: true };
  }
  try {
    const client = await getAuthClerkClient() 
    const user = await client.users.updateUser(data.id, {
      username: data.username,
      ...(data.password !== "" && { password: data.password }),
      firstName: data.name,
      lastName: data.surname,
    });

    await prisma.teacher.update({
      where: {
        id: data.id,
      },
      data: {
        username: data.username,
        name: data.name,
        surname: data.surname,
        email: data.email || null,
        phone: data.phone || null,
        address: data.address,
        img: data.img || null,
        bloodType: data.bloodType,
        sex: data.sex,
        birthday: data.birthday,
        subjects: {
          set: data.subjects?.map((subjectId: string) => ({
            id: parseInt(subjectId),
          })),
        },
      },
    });
    revalidatePath("/list/teachers");
    revalidatePath(`/list/teachers/${data.id}`);
    return { success: true, error: false };
  } catch (err) {
    console.log(err);
    return { success: false, error: true };
  }
};

export const deleteTeacher = async (
  currentState: CurrentState,
  data: FormData
) => {
  const id = data.get("id") as string;
  try {
    const client = await getAuthClerkClient() 
    await client.users.deleteUser(id);

    await prisma.teacher.delete({
      where: {
        id: id,
      },
    });

    revalidatePath("/list/teachers");
    revalidatePath("/admin");
    return { success: true, error: false };
  } catch (err) {
    console.log(err);
    return { success: false, error: true };
  }
};

export const createStudent = async (
  currentState: CurrentState,
  data: StudentSchema
) => {
  console.log(data);
  try {
    const classItem = await prisma.class.findUnique({
      where: { id: data.classId },
      include: { _count: { select: { students: true } } },
    });

    if (classItem && classItem.capacity === classItem._count.students) {
      return { success: false, error: true };
    }
    const client = await getAuthClerkClient() 
    const user = await client.users.createUser({
      username: data.username,
      password: data.password,
      firstName: data.name,
      lastName: data.surname,
      publicMetadata:{role:"student"}
    });

    await prisma.student.create({
      data: {
        id: user.id,
        username: data.username,
        name: data.name,
        surname: data.surname,
        email: data.email || null,
        phone: data.phone || null,
        address: data.address,
        img: data.img || null,
        bloodType: data.bloodType,
        sex: data.sex,
        birthday: data.birthday,
        gradeId: data.gradeId,
        classId: data.classId,
        parentId: data.parentId,
      },
    });

    revalidatePath("/list/students");
    revalidatePath("/admin");
    return { success: true, error: false };
  } catch (err) {
    console.log(err);
    return { success: false, error: true };
  }
};

export const updateStudent = async (
  currentState: CurrentState,
  data: StudentSchema
) => {
  if (!data.id) {
    return { success: false, error: true };
  }
  try {
    const client = await getAuthClerkClient() 
    const user = await client.users.updateUser(data.id, {
      username: data.username,
      ...(data.password !== "" && { password: data.password }),
      firstName: data.name,
      lastName: data.surname,
    });

    await prisma.student.update({
      where: {
        id: data.id,
      },
      data: {
        username: data.username,
        name: data.name,
        surname: data.surname,
        email: data.email || null,
        phone: data.phone || null,
        address: data.address,
        img: data.img || null,
        bloodType: data.bloodType,
        sex: data.sex,
        birthday: data.birthday,
        gradeId: data.gradeId,
        classId: data.classId,
        parentId: data.parentId,
      },
    });
    revalidatePath("/list/students");
    revalidatePath(`/list/students/${data.id}`);
    return { success: true, error: false };
  } catch (err) {
    console.log(err);
    return { success: false, error: true };
  }
};

export const deleteStudent = async (
  currentState: CurrentState,
  data: FormData
) => {
  const id = data.get("id") as string;
  try {
    const client = await getAuthClerkClient() 
    await client.users.deleteUser(id);

    await prisma.student.delete({
      where: {
        id: id,
      },
    });

    revalidatePath("/list/students");
    revalidatePath("/admin");
    return { success: true, error: false };
  } catch (err) {
    console.log(err);
    return { success: false, error: true };
  }
};

export const createExam = async (
  currentState: CurrentState,
  data: ExamSchema
) => {
  // const { userId, sessionClaims } = auth();
  // const role = (sessionClaims?.metadata as { role?: string })?.role;

  try {
    // if (role === "teacher") {
    //   const teacherLesson = await prisma.lesson.findFirst({
    //     where: {
    //       teacherId: userId!,
    //       id: data.lessonId,
    //     },
    //   });

    //   if (!teacherLesson) {
    //     return { success: false, error: true };
    //   }
    // }

    await prisma.exam.create({
      data: {
        title: data.title,
        startTime: data.startTime,
        endTime: data.endTime,
        lessonId: data.lessonId,
      },
    });

    revalidatePath("/list/exams");
    revalidatePath("/admin");
    revalidatePath("/teacher");
    return { success: true, error: false };
  } catch (err) {
    console.log(err);
    return { success: false, error: true };
  }
};

export const updateExam = async (
  currentState: CurrentState,
  data: ExamSchema
) => {
  // const { userId, sessionClaims } = auth();
  // const role = (sessionClaims?.metadata as { role?: string })?.role;

  try {
    // if (role === "teacher") {
    //   const teacherLesson = await prisma.lesson.findFirst({
    //     where: {
    //       teacherId: userId!,
    //       id: data.lessonId,
    //     },
    //   });

    //   if (!teacherLesson) {
    //     return { success: false, error: true };
    //   }
    // }

    await prisma.exam.update({
      where: {
        id: data.id,
      },
      data: {
        title: data.title,
        startTime: data.startTime,
        endTime: data.endTime,
        lessonId: data.lessonId,
      },
    });

    revalidatePath("/list/exams");
    revalidatePath("/admin");
    revalidatePath("/teacher");
    return { success: true, error: false };
  } catch (err) {
    console.log(err);
    return { success: false, error: true };
  }
};

export const deleteExam = async (
  currentState: CurrentState,
  data: FormData
) => {
  const id = data.get("id") as string;

  // const { userId, sessionClaims } = auth();
  // const role = (sessionClaims?.metadata as { role?: string })?.role;

  try {
    await prisma.exam.delete({
      where: {
        id: parseInt(id),
        // ...(role === "teacher" ? { lesson: { teacherId: userId! } } : {}),
      },
    });

    revalidatePath("/list/exams");
    return { success: true, error: false };
  } catch (err) {
    console.log(err);
    return { success: false, error: true };
  }
};

export const deleteParent = async (
  currentState: CurrentState,
  data: FormData
) => {
  const id = data.get("id") as string;
  try {
    const client = await getAuthClerkClient();
    await client.users.deleteUser(id).catch(() => null);
    await prisma.parent.delete({ where: { id } });
    revalidatePath("/list/parents");
    return { success: true, error: false };
  } catch (err) {
    console.log(err);
    return { success: false, error: true };
  }
};

export const deleteLesson = async (
  currentState: CurrentState,
  data: FormData
) => {
  const id = data.get("id") as string;
  try {
    await prisma.lesson.delete({ where: { id: parseInt(id, 10) } });
    revalidatePath("/list/lessons");
    return { success: true, error: false };
  } catch (err) {
    console.log(err);
    return { success: false, error: true };
  }
};

export const deleteAssignment = async (
  currentState: CurrentState,
  data: FormData
) => {
  const id = data.get("id") as string;
  try {
    await prisma.assignment.delete({ where: { id: parseInt(id, 10) } });
    revalidatePath("/list/assignments");
    return { success: true, error: false };
  } catch (err) {
    console.log(err);
    return { success: false, error: true };
  }
};

export const deleteResult = async (
  currentState: CurrentState,
  data: FormData
) => {
  const id = data.get("id") as string;
  try {
    await prisma.result.delete({ where: { id: parseInt(id, 10) } });
    revalidatePath("/list/results");
    return { success: true, error: false };
  } catch (err) {
    console.log(err);
    return { success: false, error: true };
  }
};

export const deleteAttendance = async (
  currentState: CurrentState,
  data: FormData
) => {
  const id = data.get("id") as string;
  try {
    await prisma.attendance.delete({ where: { id: parseInt(id, 10) } });
    revalidatePath("/list/attendance");
    return { success: true, error: false };
  } catch (err) {
    console.log(err);
    return { success: false, error: true };
  }
};

export const deleteEvent = async (
  currentState: CurrentState,
  data: FormData
) => {
  const id = data.get("id") as string;
  try {
    await prisma.event.delete({ where: { id: parseInt(id, 10) } });
    revalidatePath("/list/events");
    return { success: true, error: false };
  } catch (err) {
    console.log(err);
    return { success: false, error: true };
  }
};

export const deleteAnnouncement = async (
  currentState: CurrentState,
  data: FormData
) => {
  const id = data.get("id") as string;
  try {
    await prisma.announcement.delete({ where: { id: parseInt(id, 10) } });
    revalidatePath("/list/announcements");
    revalidatePath("/admin");
    revalidatePath("/teacher");
    revalidatePath("/student");
    revalidatePath("/parent");
    return { success: true, error: false };
  } catch (err) {
    console.log(err);
    return { success: false, error: true };
  }
};

export const createAttendance = async (
  currentState: CurrentState,
  data: AttendanceSchema
): Promise<CurrentState> => {
  try {
    const { userId, sessionClaims } = await getAuthSession();
    const role = (sessionClaims?.metadata as { role?: string })?.role;

    if (!userId || (role !== "admin" && role !== "teacher")) {
      return {
        success: false,
        error: true,
        message: "Only administrators and teachers can record attendance.",
      };
    }

    const parsed = attendanceSchema.safeParse(data);
    if (!parsed.success) {
      return {
        success: false,
        error: true,
        message: parsed.error.issues[0]?.message || "Invalid attendance details.",
      };
    }

    if (role === "teacher") {
      const lesson = await prisma.lesson.findFirst({
        where: { id: parsed.data.lessonId, teacherId: userId },
        select: { id: true },
      });
      if (!lesson) {
        return {
          success: false,
          error: true,
          message: "You can only record attendance for lessons you teach.",
        };
      }
    }

    const created = await prisma.attendance.create({
      data: {
        date: parsed.data.date,
        present: parsed.data.present,
        studentId: parsed.data.studentId,
        lessonId: parsed.data.lessonId,
      },
      include: {
        student: { select: { name: true, surname: true } },
        lesson: {
          select: {
            name: true,
            class: { select: { name: true } },
            subject: { select: { name: true } },
            teacher: { select: { name: true, surname: true } },
          },
        },
      },
    });

    emitActivityEvent(
      buildAttendanceActivityItem(created, "attendance_recorded", new Date())
    );

    revalidatePath("/list/attendance");
    revalidatePath("/admin");
    revalidatePath("/teacher");
    revalidatePath("/student");
    revalidatePath("/parent");
    return { success: true, error: false };
  } catch (err) {
    console.log(err);
    return {
      success: false,
      error: true,
      message: "Unable to save attendance record.",
    };
  }
};

export const updateAttendance = async (
  currentState: CurrentState,
  data: AttendanceSchema
): Promise<CurrentState> => {
  try {
    const { userId, sessionClaims } = await getAuthSession();
    const role = (sessionClaims?.metadata as { role?: string })?.role;

    if (!userId || (role !== "admin" && role !== "teacher")) {
      return {
        success: false,
        error: true,
        message: "Only administrators and teachers can update attendance.",
      };
    }

    const parsed = attendanceSchema.safeParse(data);
    if (!parsed.success || !parsed.data.id) {
      return {
        success: false,
        error: true,
        message: "Invalid attendance record.",
      };
    }

    if (role === "teacher") {
      const lesson = await prisma.lesson.findFirst({
        where: { id: parsed.data.lessonId, teacherId: userId },
        select: { id: true },
      });
      if (!lesson) {
        return {
          success: false,
          error: true,
          message: "You can only update attendance for lessons you teach.",
        };
      }
    }

    const updated = await prisma.attendance.update({
      where: { id: parsed.data.id },
      data: {
        date: parsed.data.date,
        present: parsed.data.present,
        studentId: parsed.data.studentId,
        lessonId: parsed.data.lessonId,
      },
      include: {
        student: { select: { name: true, surname: true } },
        lesson: {
          select: {
            name: true,
            class: { select: { name: true } },
            subject: { select: { name: true } },
            teacher: { select: { name: true, surname: true } },
          },
        },
      },
    });

    if (!updated) {
      return {
        success: false,
        error: true,
        message: "Attendance record not found.",
      };
    }

    emitActivityEvent(
      buildAttendanceActivityItem(updated, "attendance_updated", new Date())
    );

    revalidatePath("/list/attendance");
    revalidatePath("/admin");
    revalidatePath("/teacher");
    revalidatePath("/student");
    revalidatePath("/parent");
    return { success: true, error: false };
  } catch (err) {
    console.log(err);
    return {
      success: false,
      error: true,
      message: "Unable to update attendance record.",
    };
  }
};

export const createAnnouncement = async (
  currentState: CurrentState,
  data: AnnouncementSchema
): Promise<CurrentState> => {
  try {
    const { userId, sessionClaims } = await getAuthSession();
    const role = (sessionClaims?.metadata as { role?: string })?.role;

    if (!userId || (role !== "admin" && role !== "teacher")) {
      return {
        success: false,
        error: true,
        message: "Only administrators and teachers can publish notices.",
      };
    }

    const parsed = announcementSchema.safeParse(data);
    if (!parsed.success) {
      return {
        success: false,
        error: true,
        message: parsed.error.issues[0]?.message || "Invalid notice details.",
      };
    }

    await prisma.announcement.create({
      data: {
        title: parsed.data.title,
        description: parsed.data.description,
        date: parsed.data.date,
        classId: parsed.data.classId ?? null,
      },
    });

    revalidatePath("/list/announcements");
    revalidatePath("/admin");
    revalidatePath("/teacher");
    revalidatePath("/student");
    revalidatePath("/parent");
    return { success: true, error: false };
  } catch (err) {
    console.log(err);
    return {
      success: false,
      error: true,
      message: "Unable to publish notice.",
    };
  }
};

export const updateAnnouncement = async (
  currentState: CurrentState,
  data: AnnouncementSchema
): Promise<CurrentState> => {
  try {
    const { userId, sessionClaims } = await getAuthSession();
    const role = (sessionClaims?.metadata as { role?: string })?.role;

    if (!userId || role !== "admin") {
      return {
        success: false,
        error: true,
        message: "Only administrators can edit notices.",
      };
    }

    const parsed = announcementSchema.safeParse(data);
    if (!parsed.success || !parsed.data.id) {
      return {
        success: false,
        error: true,
        message: "Invalid notice details.",
      };
    }

    await prisma.announcement.update({
      where: { id: parsed.data.id },
      data: {
        title: parsed.data.title,
        description: parsed.data.description,
        date: parsed.data.date,
        classId: parsed.data.classId ?? null,
      },
    });

    revalidatePath("/list/announcements");
    revalidatePath("/admin");
    revalidatePath("/teacher");
    revalidatePath("/student");
    revalidatePath("/parent");
    return { success: true, error: false };
  } catch (err) {
    console.log(err);
    return {
      success: false,
      error: true,
      message: "Unable to update notice.",
    };
  }
};

export const createEvent = async (
  currentState: CurrentState,
  data: EventSchema
): Promise<CurrentState> => {
  try {
    const { userId, sessionClaims } = await getAuthSession();
    const role = (sessionClaims?.metadata as { role?: string })?.role;

    if (!userId || role !== "admin") {
      return {
        success: false,
        error: true,
        message: "Only administrators can schedule campus events.",
      };
    }

    const parsed = eventSchema.safeParse(data);
    if (!parsed.success) {
      return {
        success: false,
        error: true,
        message: parsed.error.issues[0]?.message || "Invalid event details.",
      };
    }

    await prisma.event.create({
      data: {
        title: parsed.data.title,
        description: parsed.data.description,
        startTime: parsed.data.startTime,
        endTime: parsed.data.endTime,
        classId: parsed.data.classId ?? null,
      },
    });

    revalidatePath("/list/events");
    revalidatePath("/admin");
    revalidatePath("/teacher");
    revalidatePath("/student");
    revalidatePath("/parent");
    return { success: true, error: false };
  } catch (err) {
    console.log(err);
    return {
      success: false,
      error: true,
      message: "Unable to schedule event.",
    };
  }
};

export const updateEvent = async (
  currentState: CurrentState,
  data: EventSchema
): Promise<CurrentState> => {
  try {
    const { userId, sessionClaims } = await getAuthSession();
    const role = (sessionClaims?.metadata as { role?: string })?.role;

    if (!userId || role !== "admin") {
      return {
        success: false,
        error: true,
        message: "Only administrators can update campus events.",
      };
    }

    const parsed = eventSchema.safeParse(data);
    if (!parsed.success || !parsed.data.id) {
      return {
        success: false,
        error: true,
        message: "Invalid event details.",
      };
    }

    await prisma.event.update({
      where: { id: parsed.data.id },
      data: {
        title: parsed.data.title,
        description: parsed.data.description,
        startTime: parsed.data.startTime,
        endTime: parsed.data.endTime,
        classId: parsed.data.classId ?? null,
      },
    });

    revalidatePath("/list/events");
    revalidatePath("/admin");
    revalidatePath("/teacher");
    revalidatePath("/student");
    revalidatePath("/parent");
    return { success: true, error: false };
  } catch (err) {
    console.log(err);
    return {
      success: false,
      error: true,
      message: "Unable to update event.",
    };
  }
};

const resultInclude = {
  student: { select: { name: true, surname: true } },
  exam: {
    include: {
      lesson: {
        select: {
          class: { select: { name: true } },
          subject: { select: { name: true } },
          teacher: { select: { name: true, surname: true } },
        },
      },
    },
  },
  assignment: {
    include: {
      lesson: {
        select: {
          class: { select: { name: true } },
          subject: { select: { name: true } },
          teacher: { select: { name: true, surname: true } },
        },
      },
    },
  },
};

export const createResult = async (
  currentState: CurrentState,
  data: ResultSchema
): Promise<CurrentState> => {
  try {
    const { userId, sessionClaims } = await getAuthSession();
    const role = (sessionClaims?.metadata as { role?: string })?.role;

    if (!userId || (role !== "admin" && role !== "teacher")) {
      return {
        success: false,
        error: true,
        message: "Only administrators and teachers can submit grades.",
      };
    }

    const parsed = resultSchema.safeParse(data);
    if (!parsed.success) {
      return {
        success: false,
        error: true,
        message: parsed.error.issues[0]?.message || "Invalid grade details.",
      };
    }

    if (parsed.data.examId) {
      const exam = await prisma.exam.findFirst({
        where: {
          id: parsed.data.examId,
          ...(role === "teacher" ? { lesson: { teacherId: userId } } : {}),
        },
        select: { id: true },
      });
      if (!exam) {
        return {
          success: false,
          error: true,
          message:
            role === "teacher"
              ? "You can only submit grades for exams you teach."
              : "Selected exam could not be found.",
        };
      }
    } else if (parsed.data.assignmentId) {
      const assignment = await prisma.assignment.findFirst({
        where: {
          id: parsed.data.assignmentId,
          ...(role === "teacher" ? { lesson: { teacherId: userId } } : {}),
        },
        select: { id: true },
      });
      if (!assignment) {
        return {
          success: false,
          error: true,
          message:
            role === "teacher"
              ? "You can only submit grades for assignments you teach."
              : "Selected assignment could not be found.",
        };
      }
    }

    const student = await prisma.student.findUnique({
      where: { id: parsed.data.studentId },
      select: { id: true },
    });
    if (!student) {
      return {
        success: false,
        error: true,
        message: "Selected student could not be found.",
      };
    }

    const created = await prisma.result.create({
      data: {
        score: parsed.data.score,
        studentId: parsed.data.studentId,
        examId: parsed.data.examId,
        assignmentId: parsed.data.assignmentId,
      },
      include: resultInclude,
    });

    const activity = buildResultActivityItem(
      created,
      "grade_submitted",
      new Date()
    );
    if (activity) {
      emitActivityEvent(activity);
    }

    revalidatePath("/list/results");
    revalidatePath("/admin");
    revalidatePath("/teacher");
    revalidatePath("/student");
    revalidatePath("/parent");
    return { success: true, error: false };
  } catch (err) {
    console.log(err);
    return {
      success: false,
      error: true,
      message: "Unable to submit grade.",
    };
  }
};

export const updateResult = async (
  currentState: CurrentState,
  data: ResultSchema
): Promise<CurrentState> => {
  try {
    const { userId, sessionClaims } = await getAuthSession();
    const role = (sessionClaims?.metadata as { role?: string })?.role;

    if (!userId || (role !== "admin" && role !== "teacher")) {
      return {
        success: false,
        error: true,
        message: "Only administrators and teachers can update grades.",
      };
    }

    const parsed = resultSchema.safeParse(data);
    if (!parsed.success || !parsed.data.id) {
      return {
        success: false,
        error: true,
        message: parsed.error?.issues[0]?.message || "Invalid grade record.",
      };
    }

    if (parsed.data.examId) {
      const exam = await prisma.exam.findFirst({
        where: {
          id: parsed.data.examId,
          ...(role === "teacher" ? { lesson: { teacherId: userId } } : {}),
        },
        select: { id: true },
      });
      if (!exam) {
        return {
          success: false,
          error: true,
          message: "You can only update grades for exams you teach.",
        };
      }
    } else if (parsed.data.assignmentId) {
      const assignment = await prisma.assignment.findFirst({
        where: {
          id: parsed.data.assignmentId,
          ...(role === "teacher" ? { lesson: { teacherId: userId } } : {}),
        },
        select: { id: true },
      });
      if (!assignment) {
        return {
          success: false,
          error: true,
          message: "You can only update grades for assignments you teach.",
        };
      }
    }

    const updated = await prisma.result.update({
      where: { id: parsed.data.id },
      data: {
        score: parsed.data.score,
        studentId: parsed.data.studentId,
        examId: parsed.data.examId,
        assignmentId: parsed.data.assignmentId,
      },
      include: resultInclude,
    });

    if (!updated) {
      return {
        success: false,
        error: true,
        message: "Grade record not found.",
      };
    }

    const activity = buildResultActivityItem(
      updated,
      "grade_updated",
      new Date()
    );
    if (activity) {
      emitActivityEvent(activity);
    }

    revalidatePath("/list/results");
    revalidatePath("/admin");
    revalidatePath("/teacher");
    revalidatePath("/student");
    revalidatePath("/parent");
    return { success: true, error: false };
  } catch (err) {
    console.log(err);
    return {
      success: false,
      error: true,
      message: "Unable to update grade.",
    };
  }
};

export const createParent = async (
  currentState: CurrentState,
  data: ParentSchema
): Promise<CurrentState> => {
  try {
    const { userId, sessionClaims } = await getAuthSession();
    const role = (sessionClaims?.metadata as { role?: string })?.role;

    if (!userId || role !== "admin") {
      return {
        success: false,
        error: true,
        message: "Only administrators can create parent accounts.",
      };
    }

    const parsed = parentSchema.safeParse(data);
    if (!parsed.success) {
      return {
        success: false,
        error: true,
        message: parsed.error.issues[0]?.message || "Invalid parent details.",
      };
    }

    const client = await getAuthClerkClient();
    const user = await client.users.createUser({
      username: parsed.data.username,
      password: parsed.data.password || undefined,
      firstName: parsed.data.name,
      lastName: parsed.data.surname,
      publicMetadata: { role: "parent" },
    });

    await prisma.parent.create({
      data: {
        id: user.id,
        username: parsed.data.username,
        name: parsed.data.name,
        surname: parsed.data.surname,
        email: parsed.data.email || null,
        phone: parsed.data.phone,
        address: parsed.data.address,
      },
    });

    revalidatePath("/list/parents");
    revalidatePath("/admin");
    return { success: true, error: false };
  } catch (err) {
    console.log(err);
    return {
      success: false,
      error: true,
      message: "Unable to create parent record.",
    };
  }
};

export const updateParent = async (
  currentState: CurrentState,
  data: ParentSchema
): Promise<CurrentState> => {
  try {
    const { userId, sessionClaims } = await getAuthSession();
    const role = (sessionClaims?.metadata as { role?: string })?.role;

    if (!userId || role !== "admin") {
      return {
        success: false,
        error: true,
        message: "Only administrators can update parent accounts.",
      };
    }

    const parsed = parentSchema.safeParse(data);
    if (!parsed.success || !parsed.data.id) {
      return {
        success: false,
        error: true,
        message: parsed.error?.issues[0]?.message || "Invalid parent details.",
      };
    }

    const client = await getAuthClerkClient();
    await client.users
      .updateUser(parsed.data.id, {
        username: parsed.data.username,
        ...(parsed.data.password && { password: parsed.data.password }),
        firstName: parsed.data.name,
        lastName: parsed.data.surname,
      })
      .catch(() => null);

    await prisma.parent.update({
      where: { id: parsed.data.id },
      data: {
        username: parsed.data.username,
        name: parsed.data.name,
        surname: parsed.data.surname,
        email: parsed.data.email || null,
        phone: parsed.data.phone,
        address: parsed.data.address,
      },
    });

    revalidatePath("/list/parents");
    return { success: true, error: false };
  } catch (err) {
    console.log(err);
    return {
      success: false,
      error: true,
      message: "Unable to update parent record.",
    };
  }
};

export const createLesson = async (
  currentState: CurrentState,
  data: LessonSchema
): Promise<CurrentState> => {
  try {
    const { userId, sessionClaims } = await getAuthSession();
    const role = (sessionClaims?.metadata as { role?: string })?.role;

    if (!userId || role !== "admin") {
      return {
        success: false,
        error: true,
        message: "Only administrators can schedule lessons.",
      };
    }

    const parsed = lessonSchema.safeParse(data);
    if (!parsed.success) {
      return {
        success: false,
        error: true,
        message: parsed.error.issues[0]?.message || "Invalid lesson details.",
      };
    }

    await prisma.lesson.create({
      data: {
        name: parsed.data.name,
        day: parsed.data.day,
        startTime: parsed.data.startTime,
        endTime: parsed.data.endTime,
        subjectId: parsed.data.subjectId,
        classId: parsed.data.classId,
        teacherId: parsed.data.teacherId,
      },
    });

    revalidatePath("/list/lessons");
    revalidatePath("/admin");
    revalidatePath("/teacher");
    return { success: true, error: false };
  } catch (err) {
    console.log(err);
    return {
      success: false,
      error: true,
      message: "Unable to create lesson.",
    };
  }
};

export const updateLesson = async (
  currentState: CurrentState,
  data: LessonSchema
): Promise<CurrentState> => {
  try {
    const { userId, sessionClaims } = await getAuthSession();
    const role = (sessionClaims?.metadata as { role?: string })?.role;

    if (!userId || role !== "admin") {
      return {
        success: false,
        error: true,
        message: "Only administrators can update lessons.",
      };
    }

    const parsed = lessonSchema.safeParse(data);
    if (!parsed.success || !parsed.data.id) {
      return {
        success: false,
        error: true,
        message: parsed.error?.issues[0]?.message || "Invalid lesson details.",
      };
    }

    await prisma.lesson.update({
      where: { id: parsed.data.id },
      data: {
        name: parsed.data.name,
        day: parsed.data.day,
        startTime: parsed.data.startTime,
        endTime: parsed.data.endTime,
        subjectId: parsed.data.subjectId,
        classId: parsed.data.classId,
        teacherId: parsed.data.teacherId,
      },
    });

    revalidatePath("/list/lessons");
    revalidatePath("/admin");
    revalidatePath("/teacher");
    return { success: true, error: false };
  } catch (err) {
    console.log(err);
    return {
      success: false,
      error: true,
      message: "Unable to update lesson.",
    };
  }
};

export const createAssignment = async (
  currentState: CurrentState,
  data: AssignmentSchema
): Promise<CurrentState> => {
  try {
    const { userId, sessionClaims } = await getAuthSession();
    const role = (sessionClaims?.metadata as { role?: string })?.role;

    if (!userId || (role !== "admin" && role !== "teacher")) {
      return {
        success: false,
        error: true,
        message: "Only administrators and teachers can create assignments.",
      };
    }

    const parsed = assignmentSchema.safeParse(data);
    if (!parsed.success) {
      return {
        success: false,
        error: true,
        message: parsed.error.issues[0]?.message || "Invalid assignment details.",
      };
    }

    if (role === "teacher") {
      const lesson = await prisma.lesson.findFirst({
        where: { id: parsed.data.lessonId, teacherId: userId },
        select: { id: true },
      });
      if (!lesson) {
        return {
          success: false,
          error: true,
          message: "You can only create assignments for lessons you teach.",
        };
      }
    }

    await prisma.assignment.create({
      data: {
        title: parsed.data.title,
        startDate: parsed.data.startDate,
        dueDate: parsed.data.dueDate,
        lessonId: parsed.data.lessonId,
      },
    });

    revalidatePath("/list/assignments");
    revalidatePath("/admin");
    revalidatePath("/teacher");
    revalidatePath("/student");
    return { success: true, error: false };
  } catch (err) {
    console.log(err);
    return {
      success: false,
      error: true,
      message: "Unable to create assignment.",
    };
  }
};

export const updateAssignment = async (
  currentState: CurrentState,
  data: AssignmentSchema
): Promise<CurrentState> => {
  try {
    const { userId, sessionClaims } = await getAuthSession();
    const role = (sessionClaims?.metadata as { role?: string })?.role;

    if (!userId || (role !== "admin" && role !== "teacher")) {
      return {
        success: false,
        error: true,
        message: "Only administrators and teachers can update assignments.",
      };
    }

    const parsed = assignmentSchema.safeParse(data);
    if (!parsed.success || !parsed.data.id) {
      return {
        success: false,
        error: true,
        message: parsed.error?.issues[0]?.message || "Invalid assignment details.",
      };
    }

    if (role === "teacher") {
      const lesson = await prisma.lesson.findFirst({
        where: { id: parsed.data.lessonId, teacherId: userId },
        select: { id: true },
      });
      if (!lesson) {
        return {
          success: false,
          error: true,
          message: "You can only update assignments for lessons you teach.",
        };
      }
    }

    await prisma.assignment.update({
      where: { id: parsed.data.id },
      data: {
        title: parsed.data.title,
        startDate: parsed.data.startDate,
        dueDate: parsed.data.dueDate,
        lessonId: parsed.data.lessonId,
      },
    });

    revalidatePath("/list/assignments");
    revalidatePath("/admin");
    revalidatePath("/teacher");
    revalidatePath("/student");
    return { success: true, error: false };
  } catch (err) {
    console.log(err);
    return {
      success: false,
      error: true,
      message: "Unable to update assignment.",
    };
  }
};