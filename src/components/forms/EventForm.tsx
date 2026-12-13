"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { eventSchema, EventSchema } from "@/lib/formValidationSchemas";
import { createEvent, updateEvent } from "@/lib/actions";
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

const EventForm = ({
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

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<EventSchema>({
    resolver: zodResolver(eventSchema),
    defaultValues: {
      id: data?.id,
      title: data?.title ?? "",
      description: data?.description ?? "",
      startTime: toLocalDateTimeValue(data?.startTime, 1) as unknown as Date,
      endTime: toLocalDateTimeValue(data?.endTime, 2) as unknown as Date,
      classId: data?.classId ?? ("" as unknown as null),
    },
  });

  const [state, formAction] = useFormState(
    type === "create" ? createEvent : updateEvent,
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
          ? "Event added to school calendar."
          : "Event updated successfully."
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
          {type === "create" ? "Schedule School Event" : "Update Event"}
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
          Add an activity or assembly to the campus event calendar.
        </p>
      </div>

      {data?.id && <input type="hidden" {...register("id")} />}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="event-title"
            className="text-xs font-medium text-slate-600 dark:text-slate-300"
          >
            Event Title
          </label>
          <input
            id="event-title"
            type="text"
            placeholder="e.g., Science Exhibition"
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
            htmlFor="event-audience"
            className="text-xs font-medium text-slate-600 dark:text-slate-300"
          >
            Audience
          </label>
          <select
            id="event-audience"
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

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="event-start"
            className="text-xs font-medium text-slate-600 dark:text-slate-300"
          >
            Start Time
          </label>
          <input
            id="event-start"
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
            htmlFor="event-end"
            className="text-xs font-medium text-slate-600 dark:text-slate-300"
          >
            End Time
          </label>
          <input
            id="event-end"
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

        <div className="flex flex-col gap-1.5 sm:col-span-2">
          <label
            htmlFor="event-description"
            className="text-xs font-medium text-slate-600 dark:text-slate-300"
          >
            Description
          </label>
          <textarea
            id="event-description"
            rows={3}
            placeholder="Location, agenda, or preparation notes..."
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
          {state.message || "Unable to schedule event."}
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
          {type === "create" ? "Schedule Event" : "Save Changes"}
        </button>
      </div>
    </form>
  );
};

export default EventForm;
