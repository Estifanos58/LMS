"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import {
  attendanceSchema,
  AttendanceSchema,
} from "@/lib/formValidationSchemas";
import { createAttendance, updateAttendance } from "@/lib/actions";
import { useFormState } from "react-dom";
import { Dispatch, SetStateAction, useEffect, useMemo, useState } from "react";
import { toast } from "react-toastify";
import { useRouter } from "next/navigation";

type LessonOption = {
  id: number;
  name: string;
  classId?: number;
  class?: { name: string } | null;
  subject?: { name: string } | null;
};

type StudentOption = {
  id: string;
  name: string;
  surname: string;
  classId?: number;
  class?: { name: string } | null;
};

const fieldClass =
  "h-10 rounded-xl border border-slate-200/95 dark:border-slate-800 bg-white dark:bg-[#080c14] px-3 text-base sm:text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500/40 focus-visible:border-sky-500 dark:focus-visible:border-sky-400 w-full transition-colors";

const AttendanceForm = ({
  type,
  data,
  setOpen,
  relatedData,
}: {
  type: "create" | "update";
  data?: any;
  setOpen: Dispatch<SetStateAction<boolean>>;
  relatedData?: {
    lessons?: LessonOption[];
    students?: StudentOption[];
  };
}) => {
  const lessons = useMemo(
    () => relatedData?.lessons ?? [],
    [relatedData?.lessons]
  );
  const students = useMemo(
    () => relatedData?.students ?? [],
    [relatedData?.students]
  );

  const defaultDate = data?.date
    ? new Date(data.date).toISOString().slice(0, 10)
    : new Date().toISOString().slice(0, 10);

  const defaultLessonId = data?.lessonId ?? lessons[0]?.id ?? "";

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<AttendanceSchema>({
    resolver: zodResolver(attendanceSchema),
    defaultValues: {
      id: data?.id,
      date: defaultDate as unknown as Date,
      present: typeof data?.present === "boolean" ? data.present : true,
      lessonId: defaultLessonId as unknown as number,
      studentId: data?.studentId ?? students[0]?.id ?? "",
    },
  });

  const [showAllStudents, setShowAllStudents] = useState(false);

  const selectedLessonId = Number(watch("lessonId"));
  const currentStudentId = watch("studentId");
  const isPresent = Boolean(watch("present"));

  const activeLesson = useMemo(
    () => lessons.find((l) => l.id === selectedLessonId),
    [lessons, selectedLessonId]
  );

  const filteredStudents = useMemo(() => {
    if (showAllStudents || !activeLesson?.classId) {
      return students;
    }
    const matching = students.filter((s) => s.classId === activeLesson.classId);
    return matching.length > 0 ? matching : students;
  }, [students, activeLesson, showAllStudents]);

  useEffect(() => {
    if (type === "create" && filteredStudents.length > 0) {
      const exists = filteredStudents.some((s) => s.id === currentStudentId);
      if (!exists) {
        setValue("studentId", filteredStudents[0].id);
      }
    }
  }, [filteredStudents, currentStudentId, setValue, type]);

  const [state, formAction] = useFormState(
    type === "create" ? createAttendance : updateAttendance,
    {
      success: false,
      error: false,
    }
  );

  const router = useRouter();

  useEffect(() => {
    if (state.success) {
      toast.success(
        type === "create"
          ? "Attendance recorded successfully."
          : "Attendance record updated."
      );
      setOpen(false);
      router.refresh();
    }
  }, [state.success, router, type, setOpen]);

  const onSubmit = handleSubmit((values) => {
    formAction(values);
  });

  return (
    <form className="flex flex-col gap-5" onSubmit={onSubmit}>
      <div className="pr-8">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-50">
          {type === "create" ? "Record Attendance" : "Update Attendance"}
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
          Mark student presence for a scheduled class lesson.
        </p>
      </div>

      {data?.id && <input type="hidden" {...register("id")} />}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="attendance-lesson"
            className="text-xs font-medium text-slate-600 dark:text-slate-300"
          >
            Lesson
          </label>
          <select
            id="attendance-lesson"
            className={fieldClass}
            {...register("lessonId")}
          >
            {lessons.length === 0 ? (
              <option value="">No lessons available</option>
            ) : (
              lessons.map((lesson) => (
                <option key={lesson.id} value={lesson.id}>
                  {lesson.name}
                  {lesson.class?.name ? ` · Class ${lesson.class.name}` : ""}
                  {lesson.subject?.name ? ` (${lesson.subject.name})` : ""}
                </option>
              ))
            )}
          </select>
          {errors.lessonId?.message && (
            <p className="text-xs text-rose-600 dark:text-rose-400">
              {errors.lessonId.message.toString()}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="attendance-student"
              className="text-xs font-medium text-slate-600 dark:text-slate-300"
            >
              Student
            </label>
            {activeLesson?.classId && (
              <button
                type="button"
                onClick={() => setShowAllStudents((prev) => !prev)}
                className="text-[11px] font-medium text-sky-600 dark:text-sky-400 hover:underline"
              >
                {showAllStudents ? "Filter by class" : "Show all students"}
              </button>
            )}
          </div>
          <select
            id="attendance-student"
            className={fieldClass}
            {...register("studentId")}
          >
            {filteredStudents.length === 0 ? (
              <option value="">No students available</option>
            ) : (
              filteredStudents.map((student) => (
                <option key={student.id} value={student.id}>
                  {student.name} {student.surname}
                  {student.class?.name ? ` (${student.class.name})` : ""}
                </option>
              ))
            )}
          </select>
          {errors.studentId?.message && (
            <p className="text-xs text-rose-600 dark:text-rose-400">
              {errors.studentId.message.toString()}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="attendance-date"
            className="text-xs font-medium text-slate-600 dark:text-slate-300"
          >
            Session Date
          </label>
          <input
            id="attendance-date"
            type="date"
            className={`${fieldClass} tabular-nums`}
            {...register("date")}
          />
          {errors.date?.message && (
            <p className="text-xs text-rose-600 dark:text-rose-400">
              {errors.date.message.toString()}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
            Status
          </span>
          <div className="grid grid-cols-2 gap-1.5 h-10 p-1 rounded-xl border border-slate-200/90 dark:border-slate-800 bg-slate-100/90 dark:bg-[#080c14]">
            <button
              type="button"
              onClick={() => setValue("present", true)}
              className={`rounded-lg text-xs font-semibold transition-colors ${
                isPresent
                  ? "bg-emerald-600 text-white shadow-sm"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200"
              }`}
            >
              Present
            </button>
            <button
              type="button"
              onClick={() => setValue("present", false)}
              className={`rounded-lg text-xs font-semibold transition-colors ${
                !isPresent
                  ? "bg-rose-600 text-white shadow-sm"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200"
              }`}
            >
              Absent
            </button>
          </div>
        </div>
      </div>

      {state.error && (
        <p className="text-sm text-rose-600 dark:text-rose-400">
          {state.message || "Unable to save attendance record."}
        </p>
      )}

      <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2.5 pt-3 border-t border-slate-200/80 dark:border-slate-800">
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="w-full sm:w-auto h-10 sm:h-9 px-4 rounded-xl border border-slate-200/85 dark:border-slate-800 bg-white dark:bg-[#080c14] text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/70 transition-colors whitespace-nowrap shrink-0 inline-flex items-center justify-center"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={lessons.length === 0 || filteredStudents.length === 0}
          className="w-full sm:w-auto h-10 sm:h-9 px-4 rounded-xl bg-slate-900 dark:bg-sky-500 text-white dark:text-slate-950 text-xs font-semibold hover:bg-slate-800 dark:hover:bg-sky-400 disabled:opacity-50 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 inline-flex items-center justify-center"
        >
          {type === "create" ? "Save Attendance" : "Update Record"}
        </button>
      </div>
    </form>
  );
};

export default AttendanceForm;
