"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { lessonSchema, LessonSchema } from "@/lib/formValidationSchemas";
import { createLesson, updateLesson } from "@/lib/actions";
import { useFormState } from "react-dom";
import { Dispatch, SetStateAction, useEffect, useMemo } from "react";
import { toast } from "react-toastify";
import { useRouter } from "next/navigation";

const fieldClass =
  "h-10 rounded-xl border border-slate-200/95 dark:border-slate-800 bg-white dark:bg-[#080c14] px-3 text-base sm:text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500/40 focus-visible:border-sky-500 dark:focus-visible:border-sky-400 w-full transition-colors";

const toLocalDateTimeValue = (value?: unknown, hourOffset = 0) => {
  const base = value ? new Date(String(value)) : new Date();
  const d = Number.isNaN(base.getTime()) ? new Date() : base;
  if (!value) {
    d.setHours(9 + hourOffset, 0, 0, 0);
  }
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
};

const DAYS = [
  { value: "MONDAY", label: "Monday" },
  { value: "TUESDAY", label: "Tuesday" },
  { value: "WEDNESDAY", label: "Wednesday" },
  { value: "THURSDAY", label: "Thursday" },
  { value: "FRIDAY", label: "Friday" },
] as const;

const LessonForm = ({
  type,
  data,
  setOpen,
  relatedData,
}: {
  type: "create" | "update";
  data?: any;
  setOpen: Dispatch<SetStateAction<boolean>>;
  relatedData?: {
    subjects?: { id: number; name: string }[];
    classes?: { id: number; name: string }[];
    teachers?: { id: string; name: string; surname: string }[];
  };
}) => {
  const subjects = useMemo(
    () => relatedData?.subjects ?? [],
    [relatedData?.subjects]
  );
  const classes = useMemo(
    () => relatedData?.classes ?? [],
    [relatedData?.classes]
  );
  const teachers = useMemo(
    () => relatedData?.teachers ?? [],
    [relatedData?.teachers]
  );

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LessonSchema>({
    resolver: zodResolver(lessonSchema),
    defaultValues: {
      id: data?.id ?? undefined,
      name: data?.name ?? "",
      day: data?.day ?? "MONDAY",
      startTime: toLocalDateTimeValue(data?.startTime, 0) as unknown as Date,
      endTime: toLocalDateTimeValue(data?.endTime, 1) as unknown as Date,
      subjectId: (data?.subjectId ?? subjects[0]?.id ?? "") as unknown as number,
      classId: (data?.classId ?? classes[0]?.id ?? "") as unknown as number,
      teacherId: data?.teacherId ?? teachers[0]?.id ?? "",
    },
  });

  const [state, formAction] = useFormState(
    type === "create" ? createLesson : updateLesson,
    {
      success: false,
      error: false,
    }
  );

  const router = useRouter();

  useEffect(() => {
    if (state.success) {
      toast.success(
        type === "create" ? "Lesson scheduled." : "Lesson updated."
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
          {type === "create" ? "Schedule Lesson" : "Update Lesson"}
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
          Assign a subject, class section, teacher, and weekly time slot.
        </p>
      </div>

      {data?.id && <input type="hidden" {...register("id")} />}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="lesson-name"
            className="text-xs font-medium text-slate-600 dark:text-slate-300"
          >
            Lesson Name
          </label>
          <input
            id="lesson-name"
            type="text"
            placeholder="e.g., Mathematics 1A"
            className={fieldClass}
            {...register("name")}
          />
          {errors.name?.message && (
            <p className="text-xs text-rose-600 dark:text-rose-400">
              {errors.name.message.toString()}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="lesson-day"
            className="text-xs font-medium text-slate-600 dark:text-slate-300"
          >
            Day of Week
          </label>
          <select id="lesson-day" className={fieldClass} {...register("day")}>
            {DAYS.map((d) => (
              <option key={d.value} value={d.value}>
                {d.label}
              </option>
            ))}
          </select>
          {errors.day?.message && (
            <p className="text-xs text-rose-600 dark:text-rose-400">
              {errors.day.message.toString()}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="lesson-subject"
            className="text-xs font-medium text-slate-600 dark:text-slate-300"
          >
            Subject
          </label>
          <select
            id="lesson-subject"
            className={fieldClass}
            {...register("subjectId")}
          >
            {subjects.map((subject) => (
              <option key={subject.id} value={subject.id}>
                {subject.name}
              </option>
            ))}
          </select>
          {errors.subjectId?.message && (
            <p className="text-xs text-rose-600 dark:text-rose-400">
              {errors.subjectId.message.toString()}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="lesson-class"
            className="text-xs font-medium text-slate-600 dark:text-slate-300"
          >
            Class
          </label>
          <select
            id="lesson-class"
            className={fieldClass}
            {...register("classId")}
          >
            {classes.map((cls) => (
              <option key={cls.id} value={cls.id}>
                Class {cls.name}
              </option>
            ))}
          </select>
          {errors.classId?.message && (
            <p className="text-xs text-rose-600 dark:text-rose-400">
              {errors.classId.message.toString()}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-1.5 sm:col-span-2">
          <label
            htmlFor="lesson-teacher"
            className="text-xs font-medium text-slate-600 dark:text-slate-300"
          >
            Teacher
          </label>
          <select
            id="lesson-teacher"
            className={fieldClass}
            {...register("teacherId")}
          >
            {teachers.map((teacher) => (
              <option key={teacher.id} value={teacher.id}>
                {teacher.name} {teacher.surname}
              </option>
            ))}
          </select>
          {errors.teacherId?.message && (
            <p className="text-xs text-rose-600 dark:text-rose-400">
              {errors.teacherId.message.toString()}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="lesson-start"
            className="text-xs font-medium text-slate-600 dark:text-slate-300"
          >
            Start Time
          </label>
          <input
            id="lesson-start"
            type="datetime-local"
            className={`${fieldClass} tabular-nums`}
            {...register("startTime")}
          />
          {errors.startTime?.message && (
            <p className="text-xs text-rose-600 dark:text-rose-400">
              {errors.startTime.message.toString()}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="lesson-end"
            className="text-xs font-medium text-slate-600 dark:text-slate-300"
          >
            End Time
          </label>
          <input
            id="lesson-end"
            type="datetime-local"
            className={`${fieldClass} tabular-nums`}
            {...register("endTime")}
          />
          {errors.endTime?.message && (
            <p className="text-xs text-rose-600 dark:text-rose-400">
              {errors.endTime.message.toString()}
            </p>
          )}
        </div>
      </div>

      {state.error && (
        <p className="text-sm text-rose-600 dark:text-rose-400">
          {state.message || "Unable to save lesson."}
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
          className="w-full sm:w-auto h-10 sm:h-9 px-4 rounded-xl bg-slate-900 dark:bg-sky-500 text-white dark:text-slate-950 text-xs font-semibold hover:bg-slate-800 dark:hover:bg-sky-400 transition-colors whitespace-nowrap shrink-0 inline-flex items-center justify-center"
        >
          {type === "create" ? "Create Lesson" : "Save Changes"}
        </button>
      </div>
    </form>
  );
};

export default LessonForm;
