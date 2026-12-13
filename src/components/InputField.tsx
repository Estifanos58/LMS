import { FieldError } from "react-hook-form";

type InputFieldProps = {
  label: string;
  type?: string;
  register: any;
  name: string;
  defaultValue?: string;
  error?: FieldError;
  hidden?: boolean;
  className?: string;
  inputProps?: React.InputHTMLAttributes<HTMLInputElement>;
};

const InputField = ({
  label,
  type = "text",
  register,
  name,
  defaultValue,
  error,
  hidden,
  className = "w-full",
  inputProps,
}: InputFieldProps) => {
  return (
    <div className={hidden ? "hidden" : `flex flex-col gap-1.5 ${className}`}>
      <label className="text-xs font-medium text-slate-600 dark:text-slate-300">
        {label}
      </label>
      <input
        type={type}
        {...register(name)}
        className="h-10 rounded-xl border border-slate-200/95 dark:border-slate-800 bg-white dark:bg-[#080c14] px-3 text-base sm:text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500/40 focus-visible:border-sky-500 dark:focus-visible:border-sky-400 w-full transition-colors duration-150"
        {...inputProps}
        defaultValue={defaultValue}
      />
      {error?.message && (
        <p className="text-xs text-rose-600 dark:text-rose-400">
          {error.message.toString()}
        </p>
      )}
    </div>
  );
};

export default InputField;