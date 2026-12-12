import { Day, PrismaClient, UserSex } from "@prisma/client";
const prisma = new PrismaClient();

async function main() {
  const now = new Date();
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

  // ADMIN (12)
  for (let i = 1; i <= 12; i++) {
    await prisma.admin.upsert({
      where: { id: `admin${i}` },
      update: {},
      create: {
        id: `admin${i}`,
        username: `admin${i}`,
      },
    });
  }

  // GRADE (12)
  for (let i = 1; i <= 12; i++) {
    await prisma.grade.upsert({
      where: { level: i },
      update: {},
      create: {
        level: i,
      },
    });
  }

  // SUBJECT (12)
  const subjectData = [
    { name: "Mathematics" },
    { name: "Science" },
    { name: "English" },
    { name: "History" },
    { name: "Geography" },
    { name: "Physics" },
    { name: "Chemistry" },
    { name: "Biology" },
    { name: "Computer Science" },
    { name: "Art" },
    { name: "Economics" },
    { name: "Music" },
  ];

  for (const subject of subjectData) {
    await prisma.subject.upsert({
      where: { name: subject.name },
      update: {},
      create: subject,
    });
  }

  const allGrades = await prisma.grade.findMany({ orderBy: { level: "asc" } });
  const allSubjects = await prisma.subject.findMany({ orderBy: { id: "asc" } });

  // TEACHER (15)
  const teacherNames = [
    ["John", "Doe"],
    ["Jane", "Smith"],
    ["Alan", "Turing"],
    ["Grace", "Hopper"],
    ["Marie", "Curie"],
    ["Isaac", "Newton"],
    ["Maya", "Angelou"],
    ["Ada", "Lovelace"],
    ["Nikola", "Tesla"],
    ["Katherine", "Johnson"],
    ["Carl", "Sagan"],
    ["Rosalind", "Franklin"],
    ["Galileo", "Galilei"],
    ["Frida", "Kahlo"],
    ["Leonardo", "Vinci"],
  ];

  for (let i = 1; i <= 15; i++) {
    const [firstName, lastName] = teacherNames[i - 1];
    const subj1 = allSubjects[(i - 1) % allSubjects.length].id;
    const subj2 = allSubjects[(i + 3) % allSubjects.length].id;

    await prisma.teacher.upsert({
      where: { id: `teacher${i}` },
      update: {},
      create: {
        id: `teacher${i}`,
        username: `teacher${i}`,
        name: firstName,
        surname: lastName,
        email: `teacher${i}@kaldis.edu`,
        phone: `555-301-${String(1000 + i)}`,
        address: `${100 + i * 7} Faculty Ave`,
        bloodType: i % 3 === 0 ? "B+" : i % 2 === 0 ? "O+" : "A+",
        sex: i % 2 === 0 ? UserSex.FEMALE : UserSex.MALE,
        subjects: { connect: [{ id: subj1 }, { id: subj2 }] },
        birthday: new Date(
          new Date().setFullYear(new Date().getFullYear() - (27 + (i % 15)))
        ),
      },
    });
  }

  // CLASS (12)
  for (let i = 1; i <= 12; i++) {
    const grade = allGrades[(i - 1) % allGrades.length];
    await prisma.class.upsert({
      where: { name: `${i}A` },
      update: {},
      create: {
        name: `${i}A`,
        gradeId: grade.id,
        capacity: 18 + (i % 7),
        supervisorId: `teacher${((i - 1) % 15) + 1}`,
      },
    });
  }

  const allClasses = await prisma.class.findMany({ orderBy: { id: "asc" } });

  // LESSON (30)
  const existingLessons = await prisma.lesson.count();
  if (existingLessons === 0) {
    const days = [Day.MONDAY, Day.TUESDAY, Day.WEDNESDAY, Day.THURSDAY, Day.FRIDAY];
    for (let i = 1; i <= 30; i++) {
      const subject = allSubjects[(i - 1) % allSubjects.length];
      const cls = allClasses[(i - 1) % allClasses.length];
      const startHour = 8 + (i % 6);
      await prisma.lesson.create({
        data: {
          name: `${subject.name} ${cls.name}`,
          day: days[(i - 1) % days.length],
          startTime: daysAgo(0, startHour, 0),
          endTime: daysAgo(0, startHour + 1, 0),
          subjectId: subject.id,
          classId: cls.id,
          teacherId: `teacher${((i - 1) % 15) + 1}`,
        },
      });
    }
  }

  const allLessons = await prisma.lesson.findMany({ orderBy: { id: "asc" } });

  // PARENT (25)
  const parentSurnames = [
    "Brown",
    "Wilson",
    "Garcia",
    "Patel",
    "Kim",
    "Miller",
    "Davis",
    "Lopez",
    "Clark",
    "Hall",
    "Young",
    "Allen",
    "King",
    "Wright",
    "Scott",
    "Green",
    "Adams",
    "Baker",
    "Nelson",
    "Carter",
    "Mitchell",
    "Perez",
    "Roberts",
    "Turner",
    "Phillips",
  ];
  const parentFirstNames = [
    "Robert",
    "Sarah",
    "Carlos",
    "Priya",
    "Minjun",
    "Laura",
    "David",
    "Elena",
    "Thomas",
    "Hannah",
    "Daniel",
    "Grace",
    "Samuel",
    "Olivia",
    "James",
    "Sophia",
    "Benjamin",
    "Chloe",
    "Henry",
    "Natalie",
    "Lucas",
    "Aria",
    "Mason",
    "Zoe",
    "Ethan",
  ];

  for (let i = 1; i <= 25; i++) {
    await prisma.parent.upsert({
      where: { id: `parentId${i}` },
      update: {},
      create: {
        id: `parentId${i}`,
        username: `parentId${i}`,
        name: parentFirstNames[i - 1],
        surname: parentSurnames[i - 1],
        email: `parent${i}@example.com`,
        phone: `555-100-${String(2000 + i)}`,
        address: `${10 + i * 3} Elm St`,
      },
    });
  }

  // STUDENT (50)
  const studentFirstNames = [
    "Alex",
    "Emma",
    "Liam",
    "Sophia",
    "Noah",
    "Ava",
    "Oliver",
    "Mia",
    "Elijah",
    "Isabella",
    "Lucas",
    "Amelia",
    "Mason",
    "Harper",
    "Ethan",
    "Evelyn",
    "Logan",
    "Abigail",
    "Jacob",
    "Emily",
    "Daniel",
    "Ella",
    "Matthew",
    "Scarlett",
    "Henry",
    "Victoria",
    "Jackson",
    "Madison",
    "Sebastian",
    "Luna",
    "Aiden",
    "Grace",
    "Owen",
    "Chloe",
    "Samuel",
    "Penelope",
    "Wyatt",
    "Layla",
    "Jack",
    "Riley",
    "Leo",
    "Zoey",
    "Julian",
    "Nora",
    "Levi",
    "Lily",
    "Mateo",
    "Eleanor",
    "Caleb",
    "Hannah",
  ];
  const bloodTypes = ["O-", "A+", "B+", "AB+", "O+", "A-"];

  for (let i = 1; i <= 50; i++) {
    const parentIndex = Math.ceil(i / 2);
    const classItem = allClasses[(i - 1) % allClasses.length];
    await prisma.student.upsert({
      where: { id: `student${i}` },
      update: {},
      create: {
        id: `student${i}`,
        username: `student${i}`,
        name: studentFirstNames[i - 1],
        surname: parentSurnames[parentIndex - 1],
        email: `student${i}@kaldis.edu`,
        phone: `555-200-${String(1000 + i)}`,
        address: `${10 + parentIndex * 3} Elm St`,
        bloodType: bloodTypes[i % bloodTypes.length],
        sex: i % 2 === 0 ? UserSex.FEMALE : UserSex.MALE,
        parentId: `parentId${parentIndex}`,
        gradeId: classItem.gradeId,
        classId: classItem.id,
        birthday: new Date(
          new Date().setFullYear(new Date().getFullYear() - (7 + (i % 11)))
        ),
      },
    });
  }

  // EXAM (14)
  if ((await prisma.exam.count()) === 0) {
    for (let i = 1; i <= 14; i++) {
      const lesson = allLessons[(i - 1) % allLessons.length];
      await prisma.exam.create({
        data: {
          title: `Term Exam ${i}: ${lesson.name}`,
          startTime: daysAgo(Math.max(0, 14 - i), 9, 0),
          endTime: daysAgo(Math.max(0, 14 - i), 10, 30),
          lessonId: lesson.id,
        },
      });
    }
  }

  // ASSIGNMENT (14)
  if ((await prisma.assignment.count()) === 0) {
    for (let i = 1; i <= 14; i++) {
      const lesson = allLessons[(i + 5) % allLessons.length];
      await prisma.assignment.create({
        data: {
          title: `Module ${i} Practice: ${lesson.name}`,
          startDate: daysAgo(Math.max(0, 14 - i), 8, 30),
          dueDate: daysAhead(i, 17, 0),
          lessonId: lesson.id,
        },
      });
    }
  }

  const allExams = await prisma.exam.findMany({ orderBy: { id: "asc" } });
  const allAssignments = await prisma.assignment.findMany({ orderBy: { id: "asc" } });

  // RESULT (24)
  if ((await prisma.result.count()) === 0) {
    const scores = [94, 88, 91, 79, 85, 96, 73, 90, 84, 87, 92, 76, 89, 95, 81, 68, 93, 86, 98, 77, 83, 91, 80, 94];
    for (let i = 1; i <= 24; i++) {
      const isExam = i % 2 === 1;
      await prisma.result.create({
        data: {
          score: scores[(i - 1) % scores.length],
          studentId: `student${((i - 1) % 50) + 1}`,
          ...(isExam
            ? { examId: allExams[(i - 1) % allExams.length].id }
            : { assignmentId: allAssignments[(i - 1) % allAssignments.length].id }),
        },
      });
    }
  }

  // ATTENDANCE (24)
  if ((await prisma.attendance.count()) === 0) {
    for (let i = 1; i <= 24; i++) {
      const lesson = allLessons[(i - 1) % allLessons.length];
      await prisma.attendance.create({
        data: {
          date: daysAgo(i % 5, 8 + (i % 6), (i * 5) % 60),
          present: i % 5 !== 0,
          studentId: `student${((i - 1) % 50) + 1}`,
          lessonId: lesson.id,
        },
      });
    }
  }

  // EVENT (12)
  if ((await prisma.event.count()) === 0) {
    const eventTitles = [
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
    ];
    for (let i = 1; i <= 12; i++) {
      const cls = i % 3 === 0 ? null : allClasses[(i - 1) % allClasses.length].id;
      await prisma.event.create({
        data: {
          title: eventTitles[i - 1],
          description: `${eventTitles[i - 1]} scheduled for campus participants and families.`,
          startTime: daysAhead(i - 1, 9 + (i % 5), 0),
          endTime: daysAhead(i - 1, 11 + (i % 5), 0),
          classId: cls,
        },
      });
    }
  }

  // ANNOUNCEMENT (12)
  if ((await prisma.announcement.count()) === 0) {
    const announcementTitles = [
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
    ];
    for (let i = 1; i <= 12; i++) {
      const cls = i % 2 === 1 ? null : allClasses[(i - 1) % allClasses.length].id;
      await prisma.announcement.create({
        data: {
          title: announcementTitles[i - 1],
          description: `Important update regarding ${announcementTitles[i - 1].toLowerCase()}. Please review details in your portal.`,
          date: daysAgo(12 - i, 10, 0),
          classId: cls,
        },
      });
    }
  }

  console.log("Seeding completed successfully with >10 records per model.");
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });