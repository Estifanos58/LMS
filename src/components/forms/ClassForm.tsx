"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import InputField from "../InputField";
import { classSchema, ClassSchema } from "@/lib/formValidationSchemas";
import { createClass, updateClass } from "@/lib/actions";
import { useFormState } from "react-dom";
import { Dispatch, SetStateAction, useEffect } from "react";
import { toast } from "react-toastify";
import { useRouter } from "next/navigation";

const selectClass =
  "h-10 rounded-xl border border-slate-200/95 dark:border-slate-800 bg-white dark:bg-[#080c14] px-3 text-base sm:text-sm text-slate-900 dark:text-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500/40 focus-visible:border-sky-500 dark:focus-visible:border-sky-400 w-full transition-colors";

const ClassForm = ({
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
  const { teachers = [], grades = [] } = relatedData || {};

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ClassSchema>({
    resolver: zodResolver(classSchema),
    defaultValues: {
      id: data?.id ?? undefined,
      name: data?.name ?? "",
      capacity: data?.capacity ?? 24,
      gradeId: data?.gradeId ?? grades[0]?.id ?? 1,
      supervisorId: data?.supervisorId ?? "",
    },
  });

  const [state, formAction] = useFormState(
    type === "create" ? createClass : updateClass,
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
        `Class has been ${type === "create" ? "created" : "updated"}!`
      );
      setOpen(false);
      router.refresh();
    }
  }, [state.success, router, type, setOpen]);

  return (
    <form className="flex flex-col gap-5" onSubmit={onSubmit}>
      <div className="pr-8">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-50">
          {type === "create" ? "Create a new class" : "Update class"}
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
          Set class section name, capacity, grade level, and supervisor.
        </p>
      </div>

      {data?.id && <input type="hidden" {...register("id")} />}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <InputField
          label="Class name"
          name="name"
          register={register}
          error={errors?.name}
        />
        <InputField
          label="Capacity"
          name="capacity"
          type="number"
          register={register}
          error={errors?.capacity}
          inputProps={{ min: 1 }}
        />

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="class-grade"
            className="text-xs font-medium text-slate-600 dark:text-slate-300"
          >
            Grade
          </label>
          <select
            id="class-grade"
            className={selectClass}
            {...register("gradeId")}
          >
            {grades.map((grade: { id: number; level: number }) => (
              <option value={grade.id} key={grade.id}>
                Grade {grade.level}
              </option>
            ))}
          </select>
          {errors.gradeId?.message && (
            <p className="text-xs text-rose-600 dark:text-rose-400">
              {errors.gradeId.message.toString()}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="class-supervisor"
            className="text-xs font-medium text-slate-600 dark:text-slate-300"
          >
            Supervisor
          </label>
          <select
            id="class-supervisor"
            className={selectClass}
            {...register("supervisorId")}
          >
            <option value="">None</option>
            {teachers.map(
              (teacher: { id: string; name: string; surname: string }) => (
                <option value={teacher.id} key={teacher.id}>
                  {teacher.name} {teacher.surname}
                </option>
              )
            )}
          </select>
          {errors.supervisorId?.message && (
            <p className="text-xs text-rose-600 dark:text-rose-400">
              {errors.supervisorId.message.toString()}
            </p>
          )}
        </div>
      </div>

      {state.error && (
        <p className="text-sm text-rose-600 dark:text-rose-400">
          Something went wrong! Unable to save class.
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
          {type === "create" ? "Create Class" : "Save Changes"}
        </button>
      </div>
    </form>
  );
};

export default ClassForm;
