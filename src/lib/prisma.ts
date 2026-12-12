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

  const daysAgo = (days: number, hour = 9, minute = 0) => {
    const d = new Date(now);
    d.setDate(d.getDate() - days);
    d.setHours(hour, minute, 0, 0);
    return d;
  };
  const daysAhead = (days: number, hour = 10, minute = 0) => {
    const d = new Date(now);
    d.setDate(d.getDate() + days);
    d.setHours(hour, minute, 0, 0);
    return d;
  };

  const teacherSeeds = [
    ["John", "Doe", [1, 9]],
    ["Jane", "Smith", [2, 3]],
    ["Alan", "Turing", [4, 9]],
    ["Grace", "Hopper", [9, 1]],
    ["Marie", "Curie", [6, 7]],
    ["Isaac", "Newton", [6, 1]],
    ["Maya", "Angelou", [3, 4]],
    ["Ada", "Lovelace", [1, 9]],
    ["Nikola", "Tesla", [6, 2]],
    ["Katherine", "Johnson", [1, 11]],
    ["Carl", "Sagan", [2, 6]],
    ["Rosalind", "Franklin", [7, 8]],
    ["Galileo", "Galilei", [5, 6]],
    ["Frida", "Kahlo", [10, 4]],
    ["Leonardo", "Vinci", [10, 12]],
  ] as const;

  const subjectNames = [
    "Mathematics",
    "Science",
    "English",
    "History",
    "Geography",
    "Physics",
    "Chemistry",
    "Biology",
    "Computer Science",
    "Art",
    "Economics",
    "Music",
  ];

  const parentSeeds = [
    ["Robert", "Brown"],
    ["Sarah", "Wilson"],
    ["Carlos", "Garcia"],
    ["Priya", "Patel"],
    ["Minjun", "Kim"],
    ["Laura", "Miller"],
    ["David", "Davis"],
    ["Elena", "Lopez"],
    ["Thomas", "Clark"],
    ["Hannah", "Hall"],
    ["Daniel", "Young"],
    ["Grace", "Allen"],
    ["Samuel", "King"],
    ["Olivia", "Wright"],
    ["James", "Scott"],
    ["Sophia", "Green"],
    ["Benjamin", "Adams"],
    ["Chloe", "Baker"],
    ["Henry", "Nelson"],
    ["Natalie", "Carter"],
    ["Lucas", "Mitchell"],
    ["Aria", "Perez"],
    ["Mason", "Roberts"],
    ["Zoe", "Turner"],
    ["Ethan", "Phillips"],
  ] as const;

  const studentFirstNames = [
    "Alex", "Emma", "Liam", "Sophia", "Noah", "Ava", "Oliver", "Mia", "Elijah", "Isabella",
    "Lucas", "Amelia", "Mason", "Harper", "Ethan", "Evelyn", "Logan", "Abigail", "Jacob", "Emily",
    "Daniel", "Ella", "Matthew", "Scarlett", "Henry", "Victoria", "Jackson", "Madison", "Sebastian", "Luna",
    "Aiden", "Grace", "Owen", "Chloe", "Samuel", "Penelope", "Wyatt", "Layla", "Jack", "Riley",
    "Leo", "Zoey", "Julian", "Nora", "Levi", "Lily", "Mateo", "Eleanor", "Caleb", "Hannah",
  ];

  const bloodTypes = ["O-", "A+", "B+", "AB+", "O+", "A-"];
  const weekdays = ["MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY"];

  const db = {
    admin: Array.from({ length: 12 }, (_, idx) => ({
      id: `admin${idx + 1}`,
      username: `admin${idx + 1}`,
    })),
    grade: Array.from({ length: 12 }, (_, idx) => ({
      id: idx + 1,
      level: idx + 1,
    })),
    subject: subjectNames.map((name, idx) => ({
      id: idx + 1,
      name,
    })),
    teacher: teacherSeeds.map(([name, surname, subjectIds], idx) => {
      const i = idx + 1;
      return {
        id: `teacher${i}`,
        username: `teacher${i}`,
        name,
        surname,
        email: `${name.toLowerCase()}.${surname.toLowerCase()}@kaldis.edu`,
        phone: `555-301-${String(1000 + i)}`,
        address: `${100 + i * 7} Faculty Ave`,
        img: null,
        bloodType: bloodTypes[idx % bloodTypes.length],
        sex: i % 2 === 0 ? "FEMALE" : "MALE",
        createdAt: now,
        birthday: birthdayYearsAgo(27 + (i % 15)),
        subjectIds: [...subjectIds],
      };
    }),
    class: Array.from({ length: 12 }, (_, idx) => {
      const i = idx + 1;
      return {
        id: i,
        name: `${i}A`,
        capacity: 18 + (i % 7),
        supervisorId: `teacher${((i - 1) % 15) + 1}`,
        gradeId: i,
      };
    }),
    parent: parentSeeds.map(([name, surname], idx) => {
      const i = idx + 1;
      return {
        id: `parentId${i}`,
        username: `parentId${i}`,
        name,
        surname,
        email: `parent${i}@example.com`,
        phone: `555-100-${String(2000 + i)}`,
        address: `${10 + i * 3} Elm St`,
        createdAt: now,
      };
    }),
    student: studentFirstNames.map((firstName, idx) => {
      const i = idx + 1;
      const parentIdx = Math.ceil(i / 2);
      const classId = ((i - 1) % 12) + 1;
      return {
        id: `student${i}`,
        username: `student${i}`,
        name: firstName,
        surname: parentSeeds[parentIdx - 1][1],
        email: `student${i}@kaldis.edu`,
        phone: `555-200-${String(1000 + i)}`,
        address: `${10 + parentIdx * 3} Elm St`,
        img: null,
        bloodType: bloodTypes[idx % bloodTypes.length],
        sex: i % 2 === 0 ? "FEMALE" : "MALE",
        createdAt: now,
        parentId: `parentId${parentIdx}`,
        classId,
        gradeId: classId,
        birthday: birthdayYearsAgo(7 + (i % 11)),
      };
    }),
    lesson: Array.from({ length: 30 }, (_, idx) => {
      const i = idx + 1;
      const subjectId = (idx % 12) + 1;
      const classId = (idx % 12) + 1;
      const startHour = 8 + (idx % 6);
      return {
        id: i,
        name: `${subjectNames[subjectId - 1]} ${classId}A`,
        day: weekdays[idx % weekdays.length],
        startTime: todayAt(startHour, 0),
        endTime: todayAt(startHour + 1, 0),
        subjectId,
        classId,
        teacherId: `teacher${(idx % 15) + 1}`,
      };
    }),
    exam: Array.from({ length: 14 }, (_, idx) => {
      const i = idx + 1;
      const lessonId = (idx % 30) + 1;
      return {
        id: i,
        title: `Term Exam ${i}: ${subjectNames[idx % 12]}`,
        startTime: daysAgo(Math.max(0, 14 - i), 9, 0),
        endTime: daysAgo(Math.max(0, 14 - i), 10, 30),
        lessonId,
      };
    }),
    assignment: Array.from({ length: 14 }, (_, idx) => {
      const i = idx + 1;
      const lessonId = ((idx + 5) % 30) + 1;
      return {
        id: i,
        title: `Module ${i} Practice`,
        startDate: daysAgo(Math.max(0, 14 - i), 8, 30),
        dueDate: daysAhead(i, 17, 0),
        lessonId,
      };
    }),
    result: Array.from({ length: 24 }, (_, idx) => {
      const i = idx + 1;
      const scores = [
        94, 88, 91, 79, 85, 96, 73, 90, 84, 87, 92, 76,
        89, 95, 81, 68, 93, 86, 98, 77, 83, 91, 80, 94,
      ];
      const isExam = i % 2 === 1;
      return {
        id: i,
        score: scores[idx % scores.length],
        examId: isExam ? ((idx % 14) + 1) : null,
        assignmentId: isExam ? null : ((idx % 14) + 1),
        studentId: `student${(idx % 50) + 1}`,
      };
    }),
    attendance: Array.from({ length: 24 }, (_, idx) => {
      const i = idx + 1;
      return {
        id: i,
        date: daysAgo(idx % 5, 8 + (idx % 6), (i * 4) % 60),
        present: i % 5 !== 0,
        studentId: `student${(idx % 50) + 1}`,
        lessonId: (idx % 30) + 1,
      };
    }),
    event: [
      "Science Fair Kickoff",
      "Parent-Teacher Conference",
      "Inter-Class Math Olympiad",
      "Robotics Club Showcase",
      "Spring Arts Exhibition",
      "Annual Athletics Meet",
      "Library Reading Week",
      "STEM Career Symposium",
      "Debate Society Finals",
      "Environmental Clean-Up Day",
      "Choir & Orchestra Recital",
      "Academic Honors Assembly",
    ].map((title, idx) => ({
      id: idx + 1,
      title,
      description: `${title} scheduled for campus participants and families.`,
      startTime: daysAhead(idx === 0 || idx === 1 ? 0 : idx, 9 + (idx % 5), 0),
      endTime: daysAhead(idx === 0 || idx === 1 ? 0 : idx, 11 + (idx % 5), 0),
      classId: (idx + 1) % 3 === 0 ? null : (idx % 12) + 1,
    })),
    announcement: [
      "Welcome to the New Academic Term",
      "Midterm Exam Timetable Published",
      "Library Weekday Hours Extended",
      "Science Lab Safety Orientation",
      "Annual Sports Day Registration",
      "Parent Portal Progress Updates",
      "After-School Coding Club Open",
      "Quarterly Honor Roll Criteria",
      "Campus Bus Route Schedule Update",
      "Art Studio Portfolio Submissions",
      "Winter Break Calendar Reminder",
      "Digital Learning Resources Access",
    ].map((title, idx) => ({
      id: idx + 1,
      title,
      description: `Important update regarding ${title.toLowerCase()}. Please review details in your portal.`,
      date: daysAgo(11 - idx, 10, 0),
      classId: (idx + 1) % 2 === 1 ? null : (idx % 12) + 1,
    })),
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
        const grade = db.grade.find((g) => g.id === item.gradeId) || db.grade[0];
        const parent = db.parent.find((p) => p.id === item.parentId) || db.parent[0];
        const lessonsCount = db.lesson.filter((l) => l.classId === cls?.id).length;
        return {
          ...item,
          grade,
          parent,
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
        const grade = db.grade.find((g) => g.id === item.gradeId) || db.grade[0];
        const studentsCount = db.student.filter((s) => s.classId === item.id).length;
        return {
          ...item,
          supervisor,
          grade,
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
      case "attendance": {
        const student = db.student.find((s) => s.id === item.studentId) || db.student[0];
        const lesson = db.lesson.find((l) => l.id === item.lessonId);
        return {
          ...item,
          student,
          lesson: lesson ? hydrateLesson(lesson) : hydrateLesson(db.lesson[0]),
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
      if (key === "AND" && Array.isArray(cond)) {
        const ok = cond.every((sub) => matchesWhere(model, item, sub));
        if (!ok) return false;
        continue;
      }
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
        if ((cond as any).surname?.contains && !s.surname.toLowerCase().includes((cond as any).surname.contains.toLowerCase())) {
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

  const sortRows = (rows: any[], orderBy?: any): any[] => {
    if (!orderBy) return rows;
    const entries = Array.isArray(orderBy) ? orderBy : [orderBy];
    return [...rows].sort((a, b) => {
      for (const clause of entries) {
        if (!clause || typeof clause !== "object") continue;
        for (const [field, dir] of Object.entries(clause)) {
          if (dir !== "asc" && dir !== "desc") continue;
          const av = a[field];
          const bv = b[field];
          let cmp = 0;
          if (av instanceof Date && bv instanceof Date) {
            cmp = av.getTime() - bv.getTime();
          } else if (typeof av === "number" && typeof bv === "number") {
            cmp = av - bv;
          } else {
            cmp = String(av ?? "").localeCompare(String(bv ?? ""));
          }
          if (cmp !== 0) return dir === "desc" ? -cmp : cmp;
        }
      }
      return 0;
    });
  };

  const makeModel = (modelName: keyof typeof db) => {
    const getRows = () => db[modelName] as any[];
    return {
      findMany: async (args: any = {}) => {
        const filtered = getRows().filter((r) => matchesWhere(modelName, r, args?.where));
        const ordered = sortRows(filtered, args?.orderBy);
        const skip = args?.skip ?? 0;
        const take = args?.take ?? ordered.length;
        return ordered.slice(skip, skip + take).map((r) => hydrateRecord(modelName, r));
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
        const rawData = { ...(args?.data || {}) };
        if (modelName === "teacher" && rawData.subjects?.connect) {
          const ids = (rawData.subjects.connect as { id: number }[]).map((x) =>
            Number(x.id)
          );
          delete rawData.subjects;
          rawData.subjectIds = ids;
        }
        const subjectTeacherConnect =
          modelName === "subject" && rawData.teachers?.connect
            ? (rawData.teachers.connect as { id: string }[]).map((x) => x.id)
            : null;
        if (modelName === "subject") {
          delete rawData.teachers;
        }
        const created = {
          id: rawData.id ?? ++nextId,
          createdAt: now,
          ...rawData,
        };
        getRows().push(created);
        if (subjectTeacherConnect) {
          for (const teacher of db.teacher) {
            if (subjectTeacherConnect.includes(teacher.id)) {
              const set = new Set(teacher.subjectIds || []);
              set.add(created.id);
              teacher.subjectIds = Array.from(set);
            }
          }
        }
        return hydrateRecord(modelName, created);
      },
      update: async (args: any = {}) => {
        const rows = getRows();
        const idx = rows.findIndex((r) => matchesWhere(modelName, r, args?.where));
        if (idx === -1) return null;
        const rawData = { ...(args?.data || {}) };
        if (modelName === "teacher" && rawData.subjects?.set) {
          rawData.subjectIds = (rawData.subjects.set as { id: number }[]).map(
            (x) => Number(x.id)
          );
          delete rawData.subjects;
        }
        const subjectTeacherSet =
          modelName === "subject" && rawData.teachers?.set
            ? (rawData.teachers.set as { id: string }[]).map((x) => x.id)
            : null;
        if (modelName === "subject") {
          delete rawData.teachers;
        }
        rows[idx] = { ...rows[idx], ...rawData };
        if (subjectTeacherSet) {
          const subjId = rows[idx].id;
          for (const teacher of db.teacher) {
            const set = new Set(teacher.subjectIds || []);
            if (subjectTeacherSet.includes(teacher.id)) {
              set.add(subjId);
            } else {
              set.delete(subjId);
            }
            teacher.subjectIds = Array.from(set);
          }
        }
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