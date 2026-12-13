"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { parentSchema, ParentSchema } from "@/lib/formValidationSchemas";
import { createParent, updateParent } from "@/lib/actions";
import { useFormState } from "react-dom";
import { Dispatch, SetStateAction, useEffect } from "react";
import { toast } from "react-toastify";
import { useRouter } from "next/navigation";

const fieldClass =
  "h-10 rounded-xl border border-slate-200/95 dark:border-slate-800 bg-white dark:bg-[#080c14] px-3 text-base sm:text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500/40 focus-visible:border-sky-500 dark:focus-visible:border-sky-400 w-full transition-colors";

const ParentForm = ({
  type,
  data,
  setOpen,
}: {
  type: "create" | "update";
  data?: any;
  setOpen: Dispatch<SetStateAction<boolean>>;
  relatedData?: any;
}) => {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ParentSchema>({
    resolver: zodResolver(parentSchema),
    defaultValues: {
      id: data?.id ?? undefined,
      username: data?.username ?? "",
      email: data?.email ?? "",
      password: "",
      name: data?.name ?? "",
      surname: data?.surname ?? "",
      phone: data?.phone ?? "",
      address: data?.address ?? "",
    },
  });

  const [state, formAction] = useFormState(
    type === "create" ? createParent : updateParent,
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
          ? "Parent account created."
          : "Parent profile updated."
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
          {type === "create" ? "Add Parent / Guardian" : "Update Parent / Guardian"}
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
          Manage guardian contact details and portal credentials.
        </p>
      </div>

      {data?.id && <input type="hidden" {...register("id")} />}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="parent-username"
            className="text-xs font-medium text-slate-600 dark:text-slate-300"
          >
            Username
          </label>
          <input
            id="parent-username"
            type="text"
            className={fieldClass}
            {...register("username")}
          />
          {errors.username?.message && (
            <p className="text-xs text-rose-600 dark:text-rose-400">
              {errors.username.message.toString()}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="parent-email"
            className="text-xs font-medium text-slate-600 dark:text-slate-300"
          >
            Email
          </label>
          <input
            id="parent-email"
            type="email"
            className={fieldClass}
            {...register("email")}
          />
          {errors.email?.message && (
            <p className="text-xs text-rose-600 dark:text-rose-400">
              {errors.email.message.toString()}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="parent-password"
            className="text-xs font-medium text-slate-600 dark:text-slate-300"
          >
            {type === "create" ? "Password" : "New Password (optional)"}
          </label>
          <input
            id="parent-password"
            type="password"
            className={fieldClass}
            {...register("password")}
          />
          {errors.password?.message && (
            <p className="text-xs text-rose-600 dark:text-rose-400">
              {errors.password.message.toString()}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="parent-name"
            className="text-xs font-medium text-slate-600 dark:text-slate-300"
          >
            First Name
          </label>
          <input
            id="parent-name"
            type="text"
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
            htmlFor="parent-surname"
            className="text-xs font-medium text-slate-600 dark:text-slate-300"
          >
            Last Name
          </label>
          <input
            id="parent-surname"
            type="text"
            className={fieldClass}
            {...register("surname")}
          />
          {errors.surname?.message && (
            <p className="text-xs text-rose-600 dark:text-rose-400">
              {errors.surname.message.toString()}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="parent-phone"
            className="text-xs font-medium text-slate-600 dark:text-slate-300"
          >
            Phone
          </label>
          <input
            id="parent-phone"
            type="text"
            className={`${fieldClass} tabular-nums`}
            {...register("phone")}
          />
          {errors.phone?.message && (
            <p className="text-xs text-rose-600 dark:text-rose-400">
              {errors.phone.message.toString()}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-1.5 sm:col-span-2 lg:col-span-3">
          <label
            htmlFor="parent-address"
            className="text-xs font-medium text-slate-600 dark:text-slate-300"
          >
            Address
          </label>
          <input
            id="parent-address"
            type="text"
            className={fieldClass}
            {...register("address")}
          />
          {errors.address?.message && (
            <p className="text-xs text-rose-600 dark:text-rose-400">
              {errors.address.message.toString()}
            </p>
          )}
        </div>
      </div>

      {state.error && (
        <p className="text-sm text-rose-600 dark:text-rose-400">
          {state.message || "Unable to save parent record."}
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
          {type === "create" ? "Create Parent" : "Save Changes"}
        </button>
      </div>
    </form>
  );
};

export default ParentForm;
