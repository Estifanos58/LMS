"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import {
  assignmentSchema,
  AssignmentSchema,
} from "@/lib/formValidationSchemas";
import { createAssignment, updateAssignment } from "@/lib/actions";
import { useFormState } from "react-dom";
import { Dispatch, SetStateAction, useEffect, useMemo } from "react";
import { toast } from "react-toastify";
import { useRouter } from "next/navigation";

const fieldClass =
  "h-10 rounded-xl border border-slate-200/95 dark:border-slate-800 bg-white dark:bg-[#080c14] px-3 text-base sm:text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500/40 focus-visible:border-sky-500 dark:focus-visible:border-sky-400 w-full transition-colors";

const toLocalDateValue = (value?: unknown, offsetDays = 0) => {
  const base = value ? new Date(String(value)) : new Date();
  const d = Number.isNaN(base.getTime()) ? new Date() : base;
  if (!value && offsetDays !== 0) {
    d.setDate(d.getDate() + offsetDays);
  }
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

const AssignmentForm = ({
  type,
  data,
  setOpen,
  relatedData,
}: {
  type: "create" | "update";
  data?: any;
  setOpen: Dispatch<SetStateAction<boolean>>;
  relatedData?: {
    lessons?: {
      id: number;
      name: string;
      class?: { name: string } | null;
      subject?: { name: string } | null;
    }[];
  };
}) => {
  const lessons = useMemo(
    () => relatedData?.lessons ?? [],
    [relatedData?.lessons]
  );

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<AssignmentSchema>({
    resolver: zodResolver(assignmentSchema),
    defaultValues: {
      id: data?.id ?? undefined,
      title: data?.title ?? "",
      startDate: toLocalDateValue(data?.startDate, 0) as unknown as Date,
      dueDate: toLocalDateValue(data?.dueDate, 7) as unknown as Date,
      lessonId: (data?.lessonId ?? lessons[0]?.id ?? "") as unknown as number,
    },
  });

  const [state, formAction] = useFormState(
    type === "create" ? createAssignment : updateAssignment,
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
          ? "Assignment created."
          : "Assignment updated."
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
          {type === "create" ? "Create Assignment" : "Update Assignment"}
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
          Set coursework title, assigned lesson, and submission deadline.
        </p>
      </div>

      {data?.id && <input type="hidden" {...register("id")} />}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="assignment-title"
            className="text-xs font-medium text-slate-600 dark:text-slate-300"
          >
            Assignment Title
          </label>
          <input
            id="assignment-title"
            type="text"
            placeholder="e.g., Chapter 4 Problem Set"
            className={fieldClass}
            {...register("title")}
          />
          {errors.title?.message && (
            <p className="text-xs text-rose-600 dark:text-rose-400">
              {errors.title.message.toString()}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="assignment-lesson"
            className="text-xs font-medium text-slate-600 dark:text-slate-300"
          >
            Lesson
          </label>
          <select
            id="assignment-lesson"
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
          <label
            htmlFor="assignment-start"
            className="text-xs font-medium text-slate-600 dark:text-slate-300"
          >
            Start Date
          </label>
          <input
            id="assignment-start"
            type="date"
            className={`${fieldClass} tabular-nums`}
            {...register("startDate")}
          />
          {errors.startDate?.message && (
            <p className="text-xs text-rose-600 dark:text-rose-400">
              {errors.startDate.message.toString()}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="assignment-due"
            className="text-xs font-medium text-slate-600 dark:text-slate-300"
          >
            Due Date
          </label>
          <input
            id="assignment-due"
            type="date"
            className={`${fieldClass} tabular-nums`}
            {...register("dueDate")}
          />
          {errors.dueDate?.message && (
            <p className="text-xs text-rose-600 dark:text-rose-400">
              {errors.dueDate.message.toString()}
            </p>
          )}
        </div>
      </div>

      {state.error && (
        <p className="text-sm text-rose-600 dark:text-rose-400">
          {state.message || "Unable to save assignment."}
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
          disabled={lessons.length === 0}
          className="w-full sm:w-auto h-10 sm:h-9 px-4 rounded-xl bg-slate-900 dark:bg-sky-500 text-white dark:text-slate-950 text-xs font-semibold hover:bg-slate-800 dark:hover:bg-sky-400 disabled:opacity-50 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 inline-flex items-center justify-center"
        >
          {type === "create" ? "Create Assignment" : "Save Changes"}
        </button>
      </div>
    </form>
  );
};

export default AssignmentForm;
