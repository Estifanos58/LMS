import { EventEmitter } from "events";
import prisma from "./prisma";

export type ActivityCategory = "grade" | "attendance";

export type ActivityActionType =
  | "grade_submitted"
  | "grade_updated"
  | "attendance_recorded"
  | "attendance_updated";

export interface ActivityStreamItem {
  eventId: string;
  recordKey: string;
  category: ActivityCategory;
  actionType: ActivityActionType;
  title: string;
  studentName: string;
  className: string;
  subjectName: string;
  teacherName: string;
  score?: number;
  present?: boolean;
  assessmentKind?: "Exam" | "Assignment";
  timestamp: string;
  href: string;
}

type ActivityBusState = {
  bus: EventEmitter;
  liveItems: ActivityStreamItem[];
};

const globalForActivity = globalThis as unknown as {
  __kaldisActivityStream?: ActivityBusState;
};

function getActivityState(): ActivityBusState {
  if (!globalForActivity.__kaldisActivityStream) {
    const bus = new EventEmitter();
    bus.setMaxListeners(100);
    globalForActivity.__kaldisActivityStream = {
      bus,
      liveItems: [],
    };
  }
  return globalForActivity.__kaldisActivityStream;
}

export const activityBus = getActivityState().bus;

export function emitActivityEvent(item: ActivityStreamItem): void {
  const state = getActivityState();
  state.liveItems = [
    item,
    ...state.liveItems.filter((existing) => existing.recordKey !== item.recordKey),
  ].slice(0, 40);
  state.bus.emit("activity", item);
}

export function buildResultActivityItem(
  record: {
    id: number;
    score: number;
    student?: { name: string; surname: string } | null;
    exam?: {
      title: string;
      startTime: Date;
      lesson?: {
        class?: { name: string } | null;
        subject?: { name: string } | null;
        teacher?: { name: string; surname: string } | null;
      } | null;
    } | null;
    assignment?: {
      title: string;
      startDate: Date;
      lesson?: {
        class?: { name: string } | null;
        subject?: { name: string } | null;
        teacher?: { name: string; surname: string } | null;
      } | null;
    } | null;
  },
  actionType: "grade_submitted" | "grade_updated",
  overrideTimestamp?: Date
): ActivityStreamItem | null {
  const assessment = record.exam || record.assignment;
  if (!assessment) return null;

  const isExam = Boolean(record.exam);
  const fallbackDate = record.exam
    ? record.exam.startTime
    : record.assignment?.startDate;
  const effectiveDate = overrideTimestamp ?? fallbackDate ?? new Date();
  const teacher = assessment.lesson?.teacher;

  return {
    eventId: `result-${record.id}-${effectiveDate.getTime()}`,
    recordKey: `result-${record.id}`,
    category: "grade",
    actionType,
    title: assessment.title,
    studentName: record.student
      ? `${record.student.name} ${record.student.surname}`.trim()
      : "Student",
    className: assessment.lesson?.class?.name || "-",
    subjectName: assessment.lesson?.subject?.name || "Assessment",
    teacherName: teacher ? `${teacher.name} ${teacher.surname}`.trim() : "",
    score: record.score,
    assessmentKind: isExam ? "Exam" : "Assignment",
    timestamp: effectiveDate.toISOString(),
    href: "/list/results",
  };
}

export function buildAttendanceActivityItem(
  record: {
    id: number;
    date: Date;
    present: boolean;
    student?: { name: string; surname: string } | null;
    lesson?: {
      name: string;
      class?: { name: string } | null;
      subject?: { name: string } | null;
      teacher?: { name: string; surname: string } | null;
    } | null;
  },
  actionType: "attendance_recorded" | "attendance_updated",
  overrideTimestamp?: Date
): ActivityStreamItem {
  const effectiveDate = overrideTimestamp ?? record.date ?? new Date();
  const teacher = record.lesson?.teacher;

  return {
    eventId: `attendance-${record.id}-${effectiveDate.getTime()}`,
    recordKey: `attendance-${record.id}`,
    category: "attendance",
    actionType,
    title: record.lesson?.name || "Lesson Session",
    studentName: record.student
      ? `${record.student.name} ${record.student.surname}`.trim()
      : "Student",
    className: record.lesson?.class?.name || "-",
    subjectName: record.lesson?.subject?.name || "Class Session",
    teacherName: teacher ? `${teacher.name} ${teacher.surname}`.trim() : "",
    present: record.present,
    timestamp: effectiveDate.toISOString(),
    href: "/list/attendance",
  };
}

export async function getRecentActivities(
  limit = 18
): Promise<ActivityStreamItem[]> {
  const fetchCount = Math.max(limit, 12);

  const [results, attendances] = await Promise.all([
    prisma.result.findMany({
      take: fetchCount,
      orderBy: { id: "desc" },
      include: {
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
      },
    }),
    prisma.attendance.findMany({
      take: fetchCount,
      orderBy: [{ date: "desc" }, { id: "desc" }],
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
    }),
  ]);

  const byKey = new Map<string, ActivityStreamItem>();

  for (const r of results) {
    const item = buildResultActivityItem(r, "grade_submitted");
    if (item) {
      byKey.set(item.recordKey, item);
    }
  }

  for (const a of attendances) {
    const item = buildAttendanceActivityItem(a, "attendance_recorded");
    byKey.set(item.recordKey, item);
  }

  // Prefer live server-session events so recent submissions/updates keep exact live timestamps & labels
  const state = getActivityState();
  for (const liveItem of state.liveItems) {
    byKey.set(liveItem.recordKey, liveItem);
  }

  return Array.from(byKey.values())
    .sort(
      (a, b) =>
        new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    )
    .slice(0, limit);
}
