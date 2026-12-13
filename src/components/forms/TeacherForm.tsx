"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import InputField from "../InputField";
import { Dispatch, SetStateAction, useEffect, useState } from "react";
import { teacherSchema, TeacherSchema } from "@/lib/formValidationSchemas";
import { useFormState } from "react-dom";
import { createTeacher, updateTeacher } from "@/lib/actions";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";
import { CldUploadWidget } from "next-cloudinary";

const selectClass =
  "h-10 rounded-xl border border-slate-200/95 dark:border-slate-800 bg-white dark:bg-[#080c14] px-3 text-base sm:text-sm text-slate-900 dark:text-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500/40 focus-visible:border-sky-500 dark:focus-visible:border-sky-400 w-full transition-colors";

const toDateInputValue = (value?: unknown) => {
  if (!value) return "";
  const d = new Date(String(value));
  if (Number.isNaN(d.getTime())) return "";
  return d.toISOString().split("T")[0];
};

const TeacherForm = ({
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
  const { subjects = [] } = relatedData || {};

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<TeacherSchema>({
    resolver: zodResolver(teacherSchema),
    defaultValues: {
      id: data?.id ?? undefined,
      username: data?.username ?? "",
      email: data?.email ?? "",
      password: "",
      name: data?.name ?? "",
      surname: data?.surname ?? "",
      phone: data?.phone ?? "",
      address: data?.address ?? "",
      bloodType: data?.bloodType ?? "",
      birthday: toDateInputValue(data?.birthday) as unknown as Date,
      sex: data?.sex ?? "MALE",
      subjects: Array.isArray(data?.subjects)
        ? data.subjects.map((s: any) => String(s?.id ?? s))
        : [],
    },
  });

  const [img, setImg] = useState<{ secure_url?: string } | undefined>(
    data?.img ? { secure_url: data.img } : undefined
  );

  const [state, formAction] = useFormState(
    type === "create" ? createTeacher : updateTeacher,
    {
      success: false,
      error: false,
    }
  );

  const onSubmit = handleSubmit((values) => {
    formAction({ ...values, img: img?.secure_url ?? data?.img });
  });

  const router = useRouter();

  useEffect(() => {
    if (state.success) {
      toast.success(
        `Teacher has been ${type === "create" ? "created" : "updated"}!`
      );
      setOpen(false);
      router.refresh();
    }
  }, [state.success, router, type, setOpen]);

  return (
    <form className="flex flex-col gap-5" onSubmit={onSubmit}>
      <div className="pr-8">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-50">
          {type === "create" ? "Create a new teacher" : "Update teacher"}
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
          Manage faculty credentials, profile details, and assigned subjects.
        </p>
      </div>

      {data?.id && <input type="hidden" {...register("id")} />}

      <div className="space-y-3">
        <span className="block text-xs text-slate-500 dark:text-slate-400 font-medium">
          Authentication Information
        </span>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <InputField
            label="Username"
            name="username"
            register={register}
            error={errors?.username}
          />
          <InputField
            label="Email"
            name="email"
            type="email"
            register={register}
            error={errors?.email}
          />
          <InputField
            label={type === "update" ? "New Password (optional)" : "Password"}
            name="password"
            type="password"
            register={register}
            error={errors?.password}
            inputProps={{
              placeholder:
                type === "update" ? "Leave blank to keep" : "Min 8 characters",
            }}
          />
        </div>
      </div>

      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">
            Personal Information
          </span>
          {process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME ? (
            <CldUploadWidget
              uploadPreset="school"
              onSuccess={(result, { widget }) => {
                setImg(result.info as { secure_url?: string });
                widget.close();
              }}
            >
              {({ open }) => (
                <button
                  type="button"
                  className="h-8 px-3 rounded-xl border border-slate-200/85 dark:border-slate-800 bg-slate-50 dark:bg-[#080c14] text-xs font-medium text-slate-700 dark:text-slate-200 inline-flex items-center gap-2 hover:bg-slate-100 dark:hover:bg-slate-800/70 transition-colors"
                  onClick={() => open()}
                >
                  <span>{img?.secure_url ? "Change photo" : "Upload photo"}</span>
                </button>
              )}
            </CldUploadWidget>
          ) : (
            <label className="touch-manipulation h-8 px-3 rounded-xl border border-slate-200/85 dark:border-slate-800 bg-slate-50 dark:bg-[#080c14] text-xs font-medium text-slate-700 dark:text-slate-200 inline-flex items-center gap-2 cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800/70 transition-colors">
              <span>{img?.secure_url ? "Photo ready" : "Upload photo"}</span>
              <input
                type="file"
                accept="image/*"
                className="sr-only"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  const reader = new FileReader();
                  reader.onload = () =>
                    setImg({ secure_url: String(reader.result || "") });
                  reader.readAsDataURL(file);
                }}
              />
            </label>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <InputField
            label="First Name"
            name="name"
            register={register}
            error={errors.name}
          />
          <InputField
            label="Last Name"
            name="surname"
            register={register}
            error={errors.surname}
          />
          <InputField
            label="Phone"
            name="phone"
            register={register}
            error={errors.phone}
          />
          <InputField
            label="Address"
            name="address"
            register={register}
            error={errors.address}
          />
          <InputField
            label="Blood Type"
            name="bloodType"
            register={register}
            error={errors.bloodType}
          />
          <InputField
            label="Birthday"
            name="birthday"
            register={register}
            error={errors.birthday}
            type="date"
          />

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="teacher-sex"
              className="text-xs font-medium text-slate-600 dark:text-slate-300"
            >
              Sex
            </label>
            <select
              id="teacher-sex"
              className={selectClass}
              {...register("sex")}
            >
              <option value="MALE">Male</option>
              <option value="FEMALE">Female</option>
            </select>
            {errors.sex?.message && (
              <p className="text-xs text-rose-600 dark:text-rose-400">
                {errors.sex.message.toString()}
              </p>
            )}
          </div>

          <div className="flex flex-col gap-1.5 sm:col-span-2">
            <label
              htmlFor="teacher-subjects"
              className="text-xs font-medium text-slate-600 dark:text-slate-300"
            >
              Subjects (tap or Ctrl/Cmd-click to select multiple)
            </label>
            <select
              id="teacher-subjects"
              multiple
              className="min-h-[112px] rounded-xl border border-slate-200/95 dark:border-slate-800 bg-white dark:bg-[#080c14] p-2.5 text-base sm:text-sm text-slate-900 dark:text-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500/40 focus-visible:border-sky-500 dark:focus-visible:border-sky-400 w-full transition-colors"
              {...register("subjects")}
            >
              {subjects.map((subject: { id: number; name: string }) => (
                <option value={String(subject.id)} key={subject.id}>
                  {subject.name}
                </option>
              ))}
            </select>
            {errors.subjects?.message && (
              <p className="text-xs text-rose-600 dark:text-rose-400">
                {errors.subjects.message.toString()}
              </p>
            )}
          </div>
        </div>
      </div>

      {state.error && (
        <span className="text-sm text-rose-600 dark:text-rose-400">
          Something went wrong!
        </span>
      )}

      <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2.5 pt-3 border-t border-slate-200/80 dark:border-slate-800">
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="touch-manipulation w-full sm:w-auto h-10 sm:h-9 px-4 rounded-xl border border-slate-200/85 dark:border-slate-800 bg-white dark:bg-[#080c14] text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/70 transition-colors whitespace-nowrap shrink-0 inline-flex items-center justify-center"
        >
          Cancel
        </button>
        <button
          type="submit"
          className="touch-manipulation w-full sm:w-auto h-10 sm:h-9 px-4 rounded-xl bg-slate-900 dark:bg-sky-500 text-white dark:text-slate-950 text-xs font-semibold hover:bg-slate-800 dark:hover:bg-sky-400 transition-colors whitespace-nowrap shrink-0 inline-flex items-center justify-center"
        >
          {type === "create" ? "Create Teacher" : "Save Changes"}
        </button>
      </div>
    </form>
  );
};

export default TeacherForm;