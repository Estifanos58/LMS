import { z } from "zod";

export const subjectSchema = z.object({
  id: z.coerce.number().optional(),
  name: z.string().min(1, { message: "Subject name is required!" }),
  teachers: z.array(z.string()), //teacher ids
});

export type SubjectSchema = z.infer<typeof subjectSchema>;

export const classSchema = z.object({
  id: z.coerce.number().optional(),
  name: z.string().min(1, { message: "Class name is required!" }),
  capacity: z.coerce.number().min(1, { message: "Capacity is required!" }),
  gradeId: z.coerce.number().min(1, { message: "Grade is required!" }),
  supervisorId: z
    .union([z.string(), z.null(), z.undefined()])
    .transform((val) => (val && val.trim() !== "" ? val : null)),
});

export type ClassSchema = z.infer<typeof classSchema>;

export const teacherSchema = z.object({
  id: z.string().optional(),
  username: z
    .string()
    .min(3, { message: "Username must be at least 3 characters long!" })
    .max(20, { message: "Username must be at most 20 characters long!" }),
  password: z
    .string()
    .min(8, { message: "Password must be at least 8 characters long!" })
    .optional()
    .or(z.literal("")),
  name: z.string().min(1, { message: "First name is required!" }),
  surname: z.string().min(1, { message: "Last name is required!" }),
  email: z
    .string()
    .email({ message: "Invalid email address!" })
    .optional()
    .or(z.literal("")),
  phone: z.string().optional(),
  address: z.string(),
  img: z.string().optional(),
  bloodType: z.string().min(1, { message: "Blood Type is required!" }),
  birthday: z.coerce.date({ message: "Birthday is required!" }),
  sex: z.enum(["MALE", "FEMALE"], { message: "Sex is required!" }),
  subjects: z.array(z.string()).optional(), // subject ids
});

export type TeacherSchema = z.infer<typeof teacherSchema>;

export const studentSchema = z.object({
  id: z.string().optional(),
  username: z
    .string()
    .min(3, { message: "Username must be at least 3 characters long!" })
    .max(20, { message: "Username must be at most 20 characters long!" }),
  password: z
    .string()
    .min(8, { message: "Password must be at least 8 characters long!" })
    .optional()
    .or(z.literal("")),
  name: z.string().min(1, { message: "First name is required!" }),
  surname: z.string().min(1, { message: "Last name is required!" }),
  email: z
    .string()
    .email({ message: "Invalid email address!" })
    .optional()
    .or(z.literal("")),
  phone: z.string().optional(),
  address: z.string(),
  img: z.string().optional(),
  bloodType: z.string().min(1, { message: "Blood Type is required!" }),
  birthday: z.coerce.date({ message: "Birthday is required!" }),
  sex: z.enum(["MALE", "FEMALE"], { message: "Sex is required!" }),
  gradeId: z.coerce.number().min(1, { message: "Grade is required!" }),
  classId: z.coerce.number().min(1, { message: "Class is required!" }),
  parentId: z.string().min(1, { message: "Parent Id is required!" }),
});

export type StudentSchema = z.infer<typeof studentSchema>;

export const examSchema = z.object({
  id: z.coerce.number().optional(),
  title: z.string().min(1, { message: "Title name is required!" }),
  startTime: z.coerce.date({ message: "Start time is required!" }),
  endTime: z.coerce.date({ message: "End time is required!" }),
  lessonId: z.coerce.number({ message: "Lesson is required!" }),
});

export type ExamSchema = z.infer<typeof examSchema>;

export const attendanceSchema = z.object({
  id: z.coerce.number().optional(),
  date: z.coerce.date({ message: "Date is required!" }),
  present: z.preprocess(
    (val) => (val === "false" || val === false ? false : Boolean(val)),
    z.boolean()
  ),
  studentId: z.string().min(1, { message: "Student is required!" }),
  lessonId: z.coerce.number().min(1, { message: "Lesson is required!" }),
});

export type AttendanceSchema = z.infer<typeof attendanceSchema>;

const optionalClassIdSchema = z
  .union([z.coerce.number().int().positive(), z.literal(""), z.null(), z.undefined()])
  .transform((val) =>
    typeof val === "number" && Number.isFinite(val) && val > 0 ? val : null
  );

export const announcementSchema = z.object({
  id: z.coerce.number().optional(),
  title: z
    .string()
    .trim()
    .min(1, { message: "Notice title is required!" })
    .max(140, { message: "Title must be 140 characters or fewer!" }),
  description: z
    .string()
    .trim()
    .min(1, { message: "Notice description is required!" })
    .max(1000, { message: "Description must be 1000 characters or fewer!" }),
  date: z.coerce.date({ message: "Date is required!" }),
  classId: optionalClassIdSchema,
});

export type AnnouncementSchema = z.infer<typeof announcementSchema>;

export const eventSchema = z
  .object({
    id: z.coerce.number().optional(),
    title: z
      .string()
      .trim()
      .min(1, { message: "Event title is required!" })
      .max(140, { message: "Title must be 140 characters or fewer!" }),
    description: z
      .string()
      .trim()
      .min(1, { message: "Event description is required!" })
      .max(1000, { message: "Description must be 1000 characters or fewer!" }),
    startTime: z.coerce.date({ message: "Start time is required!" }),
    endTime: z.coerce.date({ message: "End time is required!" }),
    classId: optionalClassIdSchema,
  })
  .refine((data) => data.endTime >= data.startTime, {
    message: "End time must be after start time!",
    path: ["endTime"],
  });

export type EventSchema = z.infer<typeof eventSchema>;

const optionalAssessmentIdSchema = z
  .union([z.coerce.number().int().positive(), z.literal(""), z.null(), z.undefined()])
  .transform((val) =>
    typeof val === "number" && Number.isFinite(val) && val > 0 ? val : null
  );

export const resultSchema = z
  .object({
    id: z.coerce.number().optional(),
    score: z.coerce
      .number({ message: "Score must be a valid number!" })
      .int({ message: "Score must be a whole number!" })
      .min(0, { message: "Score must be between 0 and 100!" })
      .max(100, { message: "Score must be between 0 and 100!" }),
    studentId: z.string().min(1, { message: "Student is required!" }),
    examId: optionalAssessmentIdSchema,
    assignmentId: optionalAssessmentIdSchema,
  })
  .refine(
    (data) =>
      (data.examId !== null && data.assignmentId === null) ||
      (data.examId === null && data.assignmentId !== null),
    {
      message: "Please select an exam or assignment.",
      path: ["examId"],
    }
  );

export type ResultSchema = z.infer<typeof resultSchema>;

export const parentSchema = z.object({
  id: z.string().optional(),
  username: z
    .string()
    .min(3, { message: "Username must be at least 3 characters long!" })
    .max(20, { message: "Username must be at most 20 characters long!" }),
  password: z
    .string()
    .min(8, { message: "Password must be at least 8 characters long!" })
    .optional()
    .or(z.literal("")),
  name: z.string().min(1, { message: "First name is required!" }),
  surname: z.string().min(1, { message: "Last name is required!" }),
  email: z
    .string()
    .email({ message: "Invalid email address!" })
    .optional()
    .or(z.literal("")),
  phone: z.string().min(1, { message: "Phone number is required!" }),
  address: z.string().min(1, { message: "Address is required!" }),
});

export type ParentSchema = z.infer<typeof parentSchema>;

export const lessonSchema = z
  .object({
    id: z.coerce.number().optional(),
    name: z.string().min(1, { message: "Lesson name is required!" }),
    day: z.enum(["MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY"], {
      message: "Day is required!",
    }),
    startTime: z.coerce.date({ message: "Start time is required!" }),
    endTime: z.coerce.date({ message: "End time is required!" }),
    subjectId: z.coerce.number().min(1, { message: "Subject is required!" }),
    classId: z.coerce.number().min(1, { message: "Class is required!" }),
    teacherId: z.string().min(1, { message: "Teacher is required!" }),
  })
  .refine((data) => data.endTime >= data.startTime, {
    message: "End time must be after start time!",
    path: ["endTime"],
  });

export type LessonSchema = z.infer<typeof lessonSchema>;

export const assignmentSchema = z
  .object({
    id: z.coerce.number().optional(),
    title: z.string().min(1, { message: "Assignment title is required!" }),
    startDate: z.coerce.date({ message: "Start date is required!" }),
    dueDate: z.coerce.date({ message: "Due date is required!" }),
    lessonId: z.coerce.number().min(1, { message: "Lesson is required!" }),
  })
  .refine((data) => data.dueDate >= data.startDate, {
    message: "Due date must be on or after start date!",
    path: ["dueDate"],
  });

export type AssignmentSchema = z.infer<typeof assignmentSchema>;