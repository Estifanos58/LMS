"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import {
  announcementSchema,
  AnnouncementSchema,
} from "@/lib/formValidationSchemas";
import { createAnnouncement, updateAnnouncement } from "@/lib/actions";
import { useFormState } from "react-dom";
import { Dispatch, SetStateAction, useEffect, useMemo } from "react";
import { toast } from "react-toastify";
import { useRouter } from "next/navigation";

type ClassOption = {
  id: number;
  name: string;
};

const fieldClass =
  "h-10 rounded-xl border border-slate-200/95 dark:border-slate-800 bg-white dark:bg-[#080c14] px-3 text-base sm:text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500/40 focus-visible:border-sky-500 dark:focus-visible:border-sky-400 w-full transition-colors";

const AnnouncementForm = ({
  type,
  data,
  setOpen,
  relatedData,
}: {
  type: "create" | "update";
  data?: any;
  setOpen: Dispatch<SetStateAction<boolean>>;
  relatedData?: {
    classes?: ClassOption[];
  };
}) => {
  const classes = useMemo(
    () => relatedData?.classes ?? [],
    [relatedData?.classes]
  );

  const defaultDate = data?.date
    ? new Date(data.date).toISOString().slice(0, 10)
    : new Date().toISOString().slice(0, 10);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<AnnouncementSchema>({
    resolver: zodResolver(announcementSchema),
    defaultValues: {
      id: data?.id,
      title: data?.title ?? "",
      description: data?.description ?? "",
      date: defaultDate as unknown as Date,
      classId: data?.classId ?? ("" as unknown as null),
    },
  });

  const [state, formAction] = useFormState(
    type === "create" ? createAnnouncement : updateAnnouncement,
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
          ? "Notice published to campus board."
          : "Notice updated successfully."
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
          {type === "create" ? "Create Campus Notice" : "Update Notice"}
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
          Publish an announcement to all campus members or a specific class.
        </p>
      </div>

      {data?.id && <input type="hidden" {...register("id")} />}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="flex flex-col gap-1.5 sm:col-span-2">
          <label
            htmlFor="notice-title"
            className="text-xs font-medium text-slate-600 dark:text-slate-300"
          >
            Notice Title
          </label>
          <input
            id="notice-title"
            type="text"
            placeholder="e.g., Midterm Exam Schedule Published"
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
            htmlFor="notice-date"
            className="text-xs font-medium text-slate-600 dark:text-slate-300"
          >
            Publish Date
          </label>
          <input
            id="notice-date"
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
          <label
            htmlFor="notice-audience"
            className="text-xs font-medium text-slate-600 dark:text-slate-300"
          >
            Audience
          </label>
          <select
            id="notice-audience"
            className={fieldClass}
            {...register("classId")}
          >
            <option value="">All Campus (Everyone)</option>
            {classes.map((cls) => (
              <option key={cls.id} value={cls.id}>
                Class {cls.name}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1.5 sm:col-span-2">
          <label
            htmlFor="notice-description"
            className="text-xs font-medium text-slate-600 dark:text-slate-300"
          >
            Message Details
          </label>
          <textarea
            id="notice-description"
            rows={4}
            placeholder="Share key dates, instructions, or action items..."
            className="rounded-xl border border-slate-200/95 dark:border-slate-800 bg-white dark:bg-[#080c14] p-3 text-base sm:text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500/40 focus-visible:border-sky-500 dark:focus-visible:border-sky-400 w-full transition-colors resize-y"
            {...register("description")}
          />
          {errors.description?.message && (
            <p className="text-xs text-rose-600 dark:text-rose-400">
              {errors.description.message.toString()}
            </p>
          )}
        </div>
      </div>

      {state.error && (
        <p className="text-sm text-rose-600 dark:text-rose-400">
          {state.message || "Unable to save notice."}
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
          {type === "create" ? "Publish Notice" : "Save Changes"}
        </button>
      </div>
    </form>
  );
};

export default AnnouncementForm;
