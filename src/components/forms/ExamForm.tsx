"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import InputField from "../InputField";
import { examSchema, ExamSchema } from "@/lib/formValidationSchemas";
import { createExam, updateExam } from "@/lib/actions";
import { useFormState } from "react-dom";
import { Dispatch, SetStateAction, useEffect } from "react";
import { toast } from "react-toastify";
import { useRouter } from "next/navigation";

const toLocalDateTimeValue = (value?: unknown, offsetHours = 0) => {
  const base = value ? new Date(String(value)) : new Date();
  const d = Number.isNaN(base.getTime()) ? new Date() : base;
  if (!value) {
    d.setHours(d.getHours() + offsetHours, 0, 0, 0);
  }
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
};

const ExamForm = ({
  type,
  data,
  setOpen,
  relatedData,
}: {
  type: "create" | "update";
  data?: any;
  setOpen: Dispatch<SetStateAction<boolean>>;
  relatedData?: any;
}) => {
  const { lessons = [] } = relatedData || {};

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ExamSchema>({
    resolver: zodResolver(examSchema),
    defaultValues: {
      id: data?.id ?? undefined,
      title: data?.title ?? "",
      startTime: toLocalDateTimeValue(data?.startTime, 1) as unknown as Date,
      endTime: toLocalDateTimeValue(data?.endTime, 2) as unknown as Date,
      lessonId: (data?.lessonId ?? lessons[0]?.id ?? "") as unknown as number,
    },
  });

  const [state, formAction] = useFormState(
    type === "create" ? createExam : updateExam,
    {
      success: false,
      error: false,
    }
  );

  const onSubmit = handleSubmit((values) => {
    formAction(values);
  });

  const router = useRouter();

  useEffect(() => {
    if (state.success) {
      toast.success(
        `Exam has been ${type === "create" ? "created" : "updated"}!`
      );
      setOpen(false);
      router.refresh();
    }
  }, [state.success, router, type, setOpen]);

  return (
    <form className="flex flex-col gap-5" onSubmit={onSubmit}>
      <div className="pr-8">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-50">
          {type === "create" ? "Create a new exam" : "Update exam"}
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
          Schedule an assessment window for a class lesson.
        </p>
      </div>

      {data?.id && <input type="hidden" {...register("id")} />}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <InputField
          label="Exam title"
          name="title"
          register={register}
          error={errors?.title}
        />

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="exam-lesson"
            className="text-xs font-medium text-slate-600 dark:text-slate-300"
          >
            Lesson
          </label>
          <select
            id="exam-lesson"
            className="h-10 rounded-xl border border-slate-200/95 dark:border-slate-800 bg-white dark:bg-[#080c14] px-3 text-base sm:text-sm text-slate-900 dark:text-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500/40 focus-visible:border-sky-500 dark:focus-visible:border-sky-400 w-full transition-colors"
            {...register("lessonId")}
          >
            {lessons.map(
              (lesson: {
                id: number;
                name: string;
                class?: { name: string } | null;
              }) => (
                <option value={lesson.id} key={lesson.id}>
                  {lesson.name}
                  {lesson.class?.name ? ` · Class ${lesson.class.name}` : ""}
                </option>
              )
            )}
          </select>
          {errors.lessonId?.message && (
            <p className="text-xs text-rose-600 dark:text-rose-400">
              {errors.lessonId.message.toString()}
            </p>
          )}
        </div>

        <InputField
          label="Start Date & Time"
          name="startTime"
          register={register}
          error={errors?.startTime}
          type="datetime-local"
        />

        <InputField
          label="End Date & Time"
          name="endTime"
          register={register}
          error={errors?.endTime}
          type="datetime-local"
        />
      </div>

      {state.error && (
        <p className="text-sm text-rose-600 dark:text-rose-400">
          Something went wrong! Unable to save exam.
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
          {type === "create" ? "Create Exam" : "Save Changes"}
        </button>
      </div>
    </form>
  );
};

export default ExamForm;