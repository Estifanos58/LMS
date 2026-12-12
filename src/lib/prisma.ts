import { PrismaClient } from "@prisma/client";

function createMockPrisma(): PrismaClient {
  console.warn("[AI Studio] DATABASE_URL not set — using in-memory mock database");

  const now = new Date();
  const todayAt = (hour: number, minute = 0) => {
    const d = new Date(now);
    d.setHours(hour, minute, 0, 0);
    return d;
  };
  const birthdayYearsAgo = (years: number) => {
    const d = new Date(now);
    d.setFullYear(d.getFullYear() - years);
    return d;
  };

  const db = {
    admin: [
      { id: "admin1", username: "admin1" },
      { id: "admin2", username: "admin2" },
    ],
    grade: [
      { id: 1, level: 1 },
      { id: 2, level: 2 },
      { id: 3, level: 3 },
      { id: 4, level: 4 },
      { id: 5, level: 5 },
      { id: 6, level: 6 },
    ],
    subject: [
      { id: 1, name: "Mathematics" },
      { id: 2, name: "Science" },
      { id: 3, name: "English" },
      { id: 4, name: "History" },
      { id: 5, name: "Computer Science" },
    ],
    teacher: [
      {
        id: "teacher1",
        username: "teacher1",
        name: "John",
        surname: "Doe",
        email: "john.doe@kaldis.edu",
        phone: "123-456-7890",
        address: "123 Maple Ave",
        img: null,
        bloodType: "A+",
        sex: "MALE",
        createdAt: now,
        birthday: birthdayYearsAgo(32),
        subjectIds: [1, 5],
      },
      {
        id: "teacher2",
        username: "teacher2",
        name: "Jane",
        surname: "Smith",
        email: "jane.smith@kaldis.edu",
        phone: "123-456-7891",
        address: "456 Oak St",
        img: null,
        bloodType: "O+",
        sex: "FEMALE",
        createdAt: now,
        birthday: birthdayYearsAgo(29),
        subjectIds: [2, 3],
      },
      {
        id: "teacher3",
        username: "teacher3",
        name: "Alan",
        surname: "Turing",
        email: "alan.turing@kaldis.edu",
        phone: "123-456-7892",
        address: "789 Pine Rd",
        img: null,
        bloodType: "B+",
        sex: "MALE",
        createdAt: now,
        birthday: birthdayYearsAgo(35),
        subjectIds: [4, 5],
      },
    ],
    class: [
      { id: 1, name: "1A", capacity: 20, supervisorId: "teacher1", gradeId: 1 },
      { id: 2, name: "2A", capacity: 22, supervisorId: "teacher2", gradeId: 2 },
      { id: 3, name: "3A", capacity: 20, supervisorId: "teacher3", gradeId: 3 },
      { id: 4, name: "4A", capacity: 24, supervisorId: "teacher1", gradeId: 4 },
    ],
    parent: [
      {
        id: "parentId1",
        username: "parentId1",
        name: "Robert",
        surname: "Brown",
        email: "robert.brown@example.com",
        phone: "555-100-2001",
        address: "10 Elm St",
        createdAt: now,
      },
      {
        id: "parentId2",
        username: "parentId2",
        name: "Sarah",
        surname: "Wilson",
        email: "sarah.wilson@example.com",
        phone: "555-100-2002",
        address: "22 Cedar Ave",
        createdAt: now,
      },
    ],
    student: [
      {
        id: "student1",
        username: "student1",
        name: "Alex",
        surname: "Brown",
        email: "alex.brown@kaldis.edu",
        phone: "555-200-1001",
        address: "10 Elm St",
        img: null,
        bloodType: "O-",
        sex: "MALE",
        createdAt: now,
        parentId: "parentId1",
        classId: 4,
        gradeId: 4,
        birthday: birthdayYearsAgo(10),
      },
      {
        id: "student2",
        username: "student2",
        name: "Emma",
        surname: "Brown",
        email: "emma.brown@kaldis.edu",
        phone: "555-200-1002",
        address: "10 Elm St",
        img: null,
        bloodType: "A+",
        sex: "FEMALE",
        createdAt: now,
        parentId: "parentId1",
        classId: 2,
        gradeId: 2,
        birthday: birthdayYearsAgo(8),
      },
      {
        id: "student3",
        username: "student3",
        name: "Liam",
        surname: "Wilson",
        email: "liam.wilson@kaldis.edu",
        phone: "555-200-1003",
        address: "22 Cedar Ave",
        img: null,
        bloodType: "B+",
        sex: "MALE",
        createdAt: now,
        parentId: "parentId2",
        classId: 4,
        gradeId: 4,
        birthday: birthdayYearsAgo(10),
      },
      {
        id: "student4",
        username: "student4",
        name: "Sophia",
        surname: "Wilson",
        email: "sophia.wilson@kaldis.edu",
        phone: "555-200-1004",
        address: "22 Cedar Ave",
        img: null,
        bloodType: "AB+",
        sex: "FEMALE",
        createdAt: now,
        parentId: "parentId2",
        classId: 1,
        gradeId: 1,
        birthday: birthdayYearsAgo(7),
      },
    ],
    lesson: [
      {
        id: 1,
        name: "Algebra I",
        day: "MONDAY",
        startTime: todayAt(9, 0),
        endTime: todayAt(10, 0),
        subjectId: 1,
        classId: 4,
        teacherId: "teacher1",
      },
      {
        id: 2,
        name: "Biology Basics",
        day: "TUESDAY",
        startTime: todayAt(10, 30),
        endTime: todayAt(11, 30),
        subjectId: 2,
        classId: 4,
        teacherId: "teacher2",
      },
      {
        id: 3,
        name: "Literature & Writing",
        day: "WEDNESDAY",
        startTime: todayAt(13, 0),
        endTime: todayAt(14, 0),
        subjectId: 3,
        classId: 2,
        teacherId: "teacher2",
      },
      {
        id: 4,
        name: "Intro to Programming",
        day: "THURSDAY",
        startTime: todayAt(11, 0),
        endTime: todayAt(12, 0),
        subjectId: 5,
        classId: 4,
        teacherId: "teacher1",
      },
    ],
    exam: [
      {
        id: 1,
        title: "Midterm Algebra Exam",
        startTime: todayAt(9, 0),
        endTime: todayAt(10, 30),
        lessonId: 1,
      },
      {
        id: 2,
        title: "Science Lab Assessment",
        startTime: todayAt(10, 30),
        endTime: todayAt(12, 0),
        lessonId: 2,
      },
    ],
    assignment: [
      {
        id: 1,
        title: "Quadratic Equations Worksheet",
        startDate: now,
        dueDate: new Date(now.getTime() + 86400000 * 3),
        lessonId: 1,
      },
      {
        id: 2,
        title: "Cell Structure Essay",
        startDate: now,
        dueDate: new Date(now.getTime() + 86400000 * 5),
        lessonId: 2,
      },
    ],
    result: [
      { id: 1, score: 92, examId: 1, assignmentId: null, studentId: "student1" },
      { id: 2, score: 88, examId: null, assignmentId: 1, studentId: "student1" },
      { id: 3, score: 95, examId: 2, assignmentId: null, studentId: "student3" },
    ],
    attendance: [
      { id: 1, date: now, present: true, studentId: "student1", lessonId: 1 },
      { id: 2, date: now, present: true, studentId: "student2", lessonId: 3 },
      { id: 3, date: now, present: false, studentId: "student3", lessonId: 1 },
      { id: 4, date: now, present: true, studentId: "student4", lessonId: 1 },
    ],
    event: [
      {
        id: 1,
        title: "Science Fair Kickoff",
        description: "Opening assembly and project showcase in the main hall.",
        startTime: todayAt(10, 0),
        endTime: todayAt(11, 30),
        classId: 4,
      },
      {
        id: 2,
        title: "Parent-Teacher Conference",
        description: "Quarterly progress review sessions with class supervisors.",
        startTime: todayAt(14, 0),
        endTime: todayAt(16, 0),
        classId: null,
      },
    ],
    announcement: [
      {
        id: 1,
        title: "Welcome to the New Term",
        description: "Please review your updated class schedules for the week.",
        date: now,
        classId: null,
      },
      {
        id: 2,
        title: "4A Math Quiz Reminder",
        description: "Bring graphing calculators for Friday's assessment.",
        date: now,
        classId: 4,
      },
      {
        id: 3,
        title: "Library Hours Extended",
        description: "The campus library is now open until 6:00 PM on weekdays.",
        date: now,
        classId: null,
      },
    ],
  };

  let nextId = 100;

  const hydrateLesson = (l: any) => {
    const subject = db.subject.find((s) => s.id === l.subjectId) || { id: 0, name: "Subject" };
    const cls = db.class.find((c) => c.id === l.classId) || { id: 0, name: "1A" };
    const teacher = db.teacher.find((t) => t.id === l.teacherId) || {
      id: "teacher1",
      name: "John",
      surname: "Doe",
    };
    return { ...l, subject, class: cls, teacher };
  };

  const hydrateRecord = (model: string, item: any): any => {
    if (!item) return item;
    switch (model) {
      case "teacher": {
        const subjects = db.subject.filter((s) => item.subjectIds?.includes(s.id));
        const classes = db.class.filter((c) => c.supervisorId === item.id);
        const lessons = db.lesson.filter((l) => l.teacherId === item.id);
        return {
          ...item,
          subjects,
          classes,
          _count: {
            subjects: subjects.length,
            lessons: lessons.length,
            classes: classes.length,
          },
        };
      }
      case "student": {
        const cls = db.class.find((c) => c.id === item.classId) || db.class[0];
        const lessonsCount = db.lesson.filter((l) => l.classId === cls?.id).length;
        return {
          ...item,
          class: {
            ...cls,
            _count: { lessons: lessonsCount },
          },
        };
      }
      case "parent": {
        const students = db.student.filter((s) => s.parentId === item.id);
        return { ...item, students };
      }
      case "subject": {
        const teachers = db.teacher.filter((t) => t.subjectIds?.includes(item.id));
        return { ...item, teachers };
      }
      case "class": {
        const supervisor = db.teacher.find((t) => t.id === item.supervisorId) || db.teacher[0];
        const studentsCount = db.student.filter((s) => s.classId === item.id).length;
        return {
          ...item,
          supervisor,
          _count: { students: studentsCount },
        };
      }
      case "lesson":
        return hydrateLesson(item);
      case "exam":
      case "assignment": {
        const lesson = db.lesson.find((l) => l.id === item.lessonId);
        return {
          ...item,
          lesson: lesson ? hydrateLesson(lesson) : hydrateLesson(db.lesson[0]),
        };
      }
      case "result": {
        const student = db.student.find((s) => s.id === item.studentId) || db.student[0];
        const examRaw = item.examId ? db.exam.find((e) => e.id === item.examId) : null;
        const assignmentRaw = item.assignmentId
          ? db.assignment.find((a) => a.id === item.assignmentId)
          : null;
        return {
          ...item,
          student,
          exam: examRaw ? hydrateRecord("exam", examRaw) : null,
          assignment: assignmentRaw ? hydrateRecord("assignment", assignmentRaw) : null,
        };
      }
      case "event":
      case "announcement": {
        const cls = item.classId ? db.class.find((c) => c.id === item.classId) || null : null;
        return { ...item, class: cls };
      }
      default:
        return { ...item };
    }
  };

  const matchesWhere = (model: string, item: any, where?: any): boolean => {
    if (!where || Object.keys(where).length === 0) return true;
    for (const [key, cond] of Object.entries(where)) {
      if (cond === undefined) continue;
      if (key === "OR" && Array.isArray(cond)) {
        const ok = cond.some((sub) => matchesWhere(model, item, sub));
        if (!ok) return false;
        continue;
      }
      if (key === "lesson" && typeof cond === "object" && cond !== null) {
        const lesson = db.lesson.find((l) => l.id === item.lessonId);
        if (!lesson || !matchesWhere("lesson", lesson, cond)) return false;
        continue;
      }
      if (key === "class" && typeof cond === "object" && cond !== null) {
        const cls = db.class.find((c) => c.id === item.classId);
        if (!cls) return false;
        if ((cond as any).lessons?.some?.teacherId) {
          const tId = (cond as any).lessons.some.teacherId;
          if (!db.lesson.some((l) => l.classId === cls.id && l.teacherId === tId)) return false;
        }
        if ((cond as any).students?.some?.id) {
          const sId = (cond as any).students.some.id;
          if (!db.student.some((s) => s.classId === cls.id && s.id === sId)) return false;
        }
        if ((cond as any).students?.some?.parentId) {
          const pId = (cond as any).students.some.parentId;
          if (!db.student.some((s) => s.classId === cls.id && s.parentId === pId)) return false;
        }
        continue;
      }
      if (key === "lessons" && typeof cond === "object" && cond !== null) {
        const tId = (cond as any).some?.teacherId;
        const cId = (cond as any).some?.classId;
        const matched = db.lesson.some(
          (l) =>
            (model === "teacher" ? l.teacherId === item.id : l.classId === item.id) &&
            (tId ? l.teacherId === tId : true) &&
            (cId ? l.classId === cId : true)
        );
        if (!matched) return false;
        continue;
      }
      if (key === "students" && typeof cond === "object" && cond !== null) {
        const sId = (cond as any).some?.id;
        const pId = (cond as any).some?.parentId;
        const matched = db.student.some(
          (s) => s.classId === item.id && (sId ? s.id === sId : true) && (pId ? s.parentId === pId : true)
        );
        if (!matched) return false;
        continue;
      }
      if (key === "subject" && typeof cond === "object" && cond !== null && (cond as any).name?.contains) {
        const subj = db.subject.find((s) => s.id === item.subjectId);
        if (!subj || !subj.name.toLowerCase().includes((cond as any).name.contains.toLowerCase())) {
          return false;
        }
        continue;
      }
      if (key === "teacher" && typeof cond === "object" && cond !== null && (cond as any).name?.contains) {
        const t = db.teacher.find((x) => x.id === item.teacherId);
        if (!t || !t.name.toLowerCase().includes((cond as any).name.contains.toLowerCase())) {
          return false;
        }
        continue;
      }
      if (key === "student" && typeof cond === "object" && cond !== null) {
        const s = db.student.find((x) => x.id === item.studentId);
        if (!s) return false;
        if ((cond as any).parentId && s.parentId !== (cond as any).parentId) return false;
        if ((cond as any).name?.contains && !s.name.toLowerCase().includes((cond as any).name.contains.toLowerCase())) {
          return false;
        }
        continue;
      }
      if (key === "exam" && typeof cond === "object" && cond !== null) {
        const ex = db.exam.find((e) => e.id === item.examId);
        if (!ex || !matchesWhere("exam", ex, cond)) return false;
        continue;
      }
      if (key === "assignment" && typeof cond === "object" && cond !== null) {
        const asg = db.assignment.find((a) => a.id === item.assignmentId);
        if (!asg || !matchesWhere("assignment", asg, cond)) return false;
        continue;
      }

      const val = item[key];
      if (cond === null) {
        if (val !== null && val !== undefined) return false;
      } else if (typeof cond === "object" && !(cond instanceof Date)) {
        const c = cond as any;
        if (c.contains !== undefined) {
          if (!String(val || "").toLowerCase().includes(String(c.contains).toLowerCase())) {
            return false;
          }
        }
        if (c.gte !== undefined && val instanceof Date) {
          if (val.getTime() < new Date(c.gte).getTime()) return false;
        }
        if (c.lte !== undefined && val instanceof Date) {
          if (val.getTime() > new Date(c.lte).getTime()) return false;
        }
      } else if (val !== cond) {
        return false;
      }
    }
    return true;
  };

  const makeModel = (modelName: keyof typeof db) => {
    const getRows = () => db[modelName] as any[];
    return {
      findMany: async (args: any = {}) => {
        const filtered = getRows().filter((r) => matchesWhere(modelName, r, args?.where));
        const skip = args?.skip ?? 0;
        const take = args?.take ?? filtered.length;
        return filtered.slice(skip, skip + take).map((r) => hydrateRecord(modelName, r));
      },
      findFirst: async (args: any = {}) => {
        const found = getRows().find((r) => matchesWhere(modelName, r, args?.where));
        return found ? hydrateRecord(modelName, found) : null;
      },
      findUnique: async (args: any = {}) => {
        const found = getRows().find((r) => matchesWhere(modelName, r, args?.where));
        return found ? hydrateRecord(modelName, found) : null;
      },
      count: async (args: any = {}) => {
        return getRows().filter((r) => matchesWhere(modelName, r, args?.where)).length;
      },
      groupBy: async (args: any = {}) => {
        if (modelName === "student" && args?.by?.includes("sex")) {
          const male = db.student.filter((s) => s.sex === "MALE").length;
          const female = db.student.filter((s) => s.sex === "FEMALE").length;
          return [
            { sex: "MALE", _count: male },
            { sex: "FEMALE", _count: female },
          ];
        }
        return [];
      },
      create: async (args: any = {}) => {
        const data = args?.data || {};
        const created = {
          id: data.id ?? ++nextId,
          createdAt: now,
          ...data,
        };
        getRows().push(created);
        return hydrateRecord(modelName, created);
      },
      update: async (args: any = {}) => {
        const rows = getRows();
        const idx = rows.findIndex((r) => matchesWhere(modelName, r, args?.where));
        if (idx === -1) return null;
        rows[idx] = { ...rows[idx], ...(args?.data || {}) };
        return hydrateRecord(modelName, rows[idx]);
      },
      delete: async (args: any = {}) => {
        const rows = getRows();
        const idx = rows.findIndex((r) => matchesWhere(modelName, r, args?.where));
        if (idx === -1) return null;
        const [removed] = rows.splice(idx, 1);
        return removed;
      },
    };
  };

  const mockClient: any = {
    admin: makeModel("admin"),
    grade: makeModel("grade"),
    class: makeModel("class"),
    subject: makeModel("subject"),
    teacher: makeModel("teacher"),
    lesson: makeModel("lesson"),
    parent: makeModel("parent"),
    student: makeModel("student"),
    exam: makeModel("exam"),
    assignment: makeModel("assignment"),
    result: makeModel("result"),
    attendance: makeModel("attendance"),
    event: makeModel("event"),
    announcement: makeModel("announcement"),
    $transaction: async (input: any) => {
      if (Array.isArray(input)) {
        return Promise.all(input);
      }
      if (typeof input === "function") {
        return input(mockClient);
      }
      return [];
    },
    $disconnect: async () => {},
  };

  return mockClient as PrismaClient;
}

const prismaClientSingleton = (): PrismaClient => {
  if (!process.env.DATABASE_URL) {
    return createMockPrisma();
  }
  try {
    return new PrismaClient();
  } catch {
    return createMockPrisma();
  }
};

declare const globalThis: {
  prismaGlobal: ReturnType<typeof prismaClientSingleton>;
} & typeof global;

const prisma = globalThis.prismaGlobal ?? prismaClientSingleton();

export default prisma;

if (process.env.NODE_ENV !== "production") globalThis.prismaGlobal = prisma;