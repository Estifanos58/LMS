"use client";

import {
  deleteAnnouncement,
  deleteAssignment,
  deleteAttendance,
  deleteClass,
  deleteEvent,
  deleteExam,
  deleteLesson,
  deleteParent,
  deleteResult,
  deleteStudent,
  deleteSubject,
  deleteTeacher,
} from "@/lib/actions";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { Dispatch, SetStateAction, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { useFormState } from "react-dom";
import { toast } from "react-toastify";
import { FormContainerProps } from "./FormContainer";

const deleteActionMap = {
  subject: deleteSubject,
  class: deleteClass,
  teacher: deleteTeacher,
  student: deleteStudent,
  exam: deleteExam,
  parent: deleteParent,
  lesson: deleteLesson,
  assignment: deleteAssignment,
  result: deleteResult,
  attendance: deleteAttendance,
  event: deleteEvent,
  announcement: deleteAnnouncement,
};

const FormLoading = () => (
  <p className="text-sm text-slate-500 dark:text-slate-400 py-4">
    Loading form...
  </p>
);

const TeacherForm = dynamic(() => import("./forms/TeacherForm"), {
  loading: FormLoading,
});
const StudentForm = dynamic(() => import("./forms/StudentForm"), {
  loading: FormLoading,
});
const ParentForm = dynamic(() => import("./forms/ParentForm"), {
  loading: FormLoading,
});
const SubjectForm = dynamic(() => import("./forms/SubjectForm"), {
  loading: FormLoading,
});
const ClassForm = dynamic(() => import("./forms/ClassForm"), {
  loading: FormLoading,
});
const LessonForm = dynamic(() => import("./forms/LessonForm"), {
  loading: FormLoading,
});
const ExamForm = dynamic(() => import("./forms/ExamForm"), {
  loading: FormLoading,
});
const AssignmentForm = dynamic(() => import("./forms/AssignmentForm"), {
  loading: FormLoading,
});
const AttendanceForm = dynamic(() => import("./forms/AttendanceForm"), {
  loading: FormLoading,
});
const AnnouncementForm = dynamic(() => import("./forms/AnnouncementForm"), {
  loading: FormLoading,
});
const EventForm = dynamic(() => import("./forms/EventForm"), {
  loading: FormLoading,
});
const ResultForm = dynamic(() => import("./forms/ResultForm"), {
  loading: FormLoading,
});

const forms: {
  [key: string]: (
    setOpen: Dispatch<SetStateAction<boolean>>,
    type: "create" | "update",
    data?: any,
    relatedData?: any
  ) => JSX.Element;
} = {
  subject: (setOpen, type, data, relatedData) => (
    <SubjectForm
      type={type}
      data={data}
      setOpen={setOpen}
      relatedData={relatedData}
    />
  ),
  class: (setOpen, type, data, relatedData) => (
    <ClassForm
      type={type}
      data={data}
      setOpen={setOpen}
      relatedData={relatedData}
    />
  ),
  teacher: (setOpen, type, data, relatedData) => (
    <TeacherForm
      type={type}
      data={data}
      setOpen={setOpen}
      relatedData={relatedData}
    />
  ),
  student: (setOpen, type, data, relatedData) => (
    <StudentForm
      type={type}
      data={data}
      setOpen={setOpen}
      relatedData={relatedData}
    />
  ),
  parent: (setOpen, type, data, relatedData) => (
    <ParentForm
      type={type}
      data={data}
      setOpen={setOpen}
      relatedData={relatedData}
    />
  ),
  lesson: (setOpen, type, data, relatedData) => (
    <LessonForm
      type={type}
      data={data}
      setOpen={setOpen}
      relatedData={relatedData}
    />
  ),
  exam: (setOpen, type, data, relatedData) => (
    <ExamForm
      type={type}
      data={data}
      setOpen={setOpen}
      relatedData={relatedData}
    />
  ),
  assignment: (setOpen, type, data, relatedData) => (
    <AssignmentForm
      type={type}
      data={data}
      setOpen={setOpen}
      relatedData={relatedData}
    />
  ),
  attendance: (setOpen, type, data, relatedData) => (
    <AttendanceForm
      type={type}
      data={data}
      setOpen={setOpen}
      relatedData={relatedData}
    />
  ),
  announcement: (setOpen, type, data, relatedData) => (
    <AnnouncementForm
      type={type}
      data={data}
      setOpen={setOpen}
      relatedData={relatedData}
    />
  ),
  event: (setOpen, type, data, relatedData) => (
    <EventForm
      type={type}
      data={data}
      setOpen={setOpen}
      relatedData={relatedData}
    />
  ),
  result: (setOpen, type, data, relatedData) => (
    <ResultForm
      type={type}
      data={data}
      setOpen={setOpen}
      relatedData={relatedData}
    />
  ),
};

const DeleteForm = ({
  table,
  id,
  setOpen,
}: {
  table: FormContainerProps["table"];
  id: number | string;
  setOpen: Dispatch<SetStateAction<boolean>>;
}) => {
  const [state, formAction] = useFormState(deleteActionMap[table], {
    success: false,
    error: false,
  });

  const router = useRouter();

  useEffect(() => {
    if (state.success) {
      toast(`${table} has been deleted!`);
      setOpen(false);
      router.refresh();
    }
  }, [state, router, setOpen, table]);

  return (
    <form action={formAction} className="p-2 flex flex-col gap-5">
      <input type="text" name="id" defaultValue={id} hidden />
      <div className="flex flex-col items-center text-center space-y-2 pt-1">
        <div className="h-11 w-11 rounded-2xl bg-rose-500/10 dark:bg-rose-500/15 border border-rose-200/80 dark:border-rose-500/30 text-rose-600 dark:text-rose-400 flex items-center justify-center mb-1">
          <svg
            className="w-5 h-5"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M3 6h18" />
            <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
            <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
            <line x1="10" x2="10" y1="11" y2="17" />
            <line x1="14" x2="14" y1="11" y2="17" />
          </svg>
        </div>
        <h2 className="text-base font-semibold text-slate-900 dark:text-slate-50">
          Delete {table}?
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 max-w-sm">
          All associated data will be permanently removed. This action cannot be undone.
        </p>
      </div>
      {state.error && (
        <span className="text-center text-sm text-rose-600 dark:text-rose-400">
          Unable to delete this {table}. It may have linked records.
        </span>
      )}
      <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-center gap-2.5 sm:gap-3">
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="touch-manipulation h-10 sm:h-9 px-4 rounded-xl border border-slate-200/85 dark:border-slate-800 bg-white dark:bg-[#080c14] text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/70 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500/40"
        >
          Cancel
        </button>
        <button
          type="submit"
          className="touch-manipulation h-10 sm:h-9 px-4 rounded-xl bg-rose-600 hover:bg-rose-700 dark:bg-rose-500 dark:hover:bg-rose-400 text-white dark:text-slate-950 text-xs font-semibold transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500/40"
        >
          Confirm Delete
        </button>
      </div>
    </form>
  );
};

const ActionIcon = ({ type }: { type: "create" | "update" | "delete" }) => {
  const props = {
    className: "w-4 h-4",
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "1.75",
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true as const,
  };

  if (type === "create") {
    return (
      <svg {...props}>
        <path d="M5 12h14" />
        <path d="M12 5v14" />
      </svg>
    );
  }
  if (type === "update") {
    return (
      <svg {...props}>
        <path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />
        <path d="m15 5 4 4" />
      </svg>
    );
  }
  return (
    <svg {...props}>
      <path d="M3 6h18" />
      <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
      <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
    </svg>
  );
};

const FormModal = ({
  table,
  type,
  data,
  id,
  relatedData,
}: FormContainerProps & { relatedData?: any }) => {
  const buttonStyle =
    type === "create"
      ? "h-9 px-3.5 rounded-xl bg-slate-900 dark:bg-sky-500 text-white dark:text-slate-950 hover:bg-slate-800 dark:hover:bg-sky-400 gap-1.5 text-xs font-semibold"
      : type === "update"
      ? "h-8 w-8 rounded-xl border border-slate-200/85 dark:border-slate-800 bg-white dark:bg-[#0f172a] text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/80 hover:text-slate-900 dark:hover:text-slate-100"
      : "h-8 w-8 rounded-xl border border-slate-200/85 dark:border-slate-800 bg-white dark:bg-[#0f172a] text-slate-500 dark:text-slate-400 hover:bg-rose-50 dark:hover:bg-rose-950/50 hover:text-rose-600 dark:hover:text-rose-400 hover:border-rose-200 dark:hover:border-rose-900/70";

  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  const modalOverlay =
    open && typeof document !== "undefined"
      ? createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`${type} ${table}`}
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-[2px] z-[100] flex items-end sm:items-center justify-center p-0 sm:p-6 overflow-y-auto overscroll-contain"
            onClick={(e) => {
              if (e.target === e.currentTarget) setOpen(false);
            }}
          >
            <div className="bg-white dark:bg-[#0f172a] border border-slate-200/90 dark:border-slate-800/90 text-slate-900 dark:text-slate-100 rounded-t-2xl sm:rounded-2xl relative w-full max-w-2xl max-h-[92dvh] sm:max-h-[88dvh] flex flex-col overflow-hidden shadow-2xl">
              <div className="sm:hidden flex items-center justify-between px-4 pt-2.5 pb-1 shrink-0">
                <span className="w-10 h-1 rounded-full bg-slate-200 dark:bg-slate-700 mx-auto" aria-hidden="true" />
              </div>
              <button
                type="button"
                aria-label="Close modal"
                className="touch-manipulation absolute top-3 right-3 sm:top-4 sm:right-4 z-10 h-9 w-9 sm:h-8 sm:w-8 inline-flex items-center justify-center rounded-xl text-slate-500 dark:text-slate-400 bg-white/95 dark:bg-[#0f172a]/95 border border-slate-200/80 dark:border-slate-800 sm:border-transparent hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-100 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500/40"
                onClick={() => setOpen(false)}
              >
                <svg
                  className="w-4 h-4"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M18 6 6 18" />
                  <path d="m6 6 12 12" />
                </svg>
              </button>
              <div className="px-4 pt-1 pb-5 sm:p-6 overflow-y-auto flex-1 min-h-0 overscroll-contain touch-pan-y">
                {type === "delete" && id !== undefined ? (
                  <DeleteForm table={table} id={id} setOpen={setOpen} />
                ) : (type === "create" || type === "update") && forms[table] ? (
                  forms[table](setOpen, type, data, relatedData)
                ) : (
                  <div className="p-4 text-center text-sm text-slate-600 dark:text-slate-400">
                    Editing for {table} records is not configured yet.
                  </div>
                )}
              </div>
            </div>
          </div>,
          document.body
        )
      : null;

  return (
    <>
      <button
        type="button"
        aria-label={`${type} ${table}`}
        title={`${type.charAt(0).toUpperCase() + type.slice(1)} ${table}`}
        className={`touch-manipulation inline-flex items-center justify-center transition-colors duration-150 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500/40 ${buttonStyle}`}
        onClick={() => setOpen(true)}
      >
        <ActionIcon type={type} />
        {type === "create" && (
          <>
            <span className="sm:hidden whitespace-nowrap">Add</span>
            <span className="hidden sm:inline whitespace-nowrap">Add {table}</span>
          </>
        )}
      </button>
      {modalOverlay}
    </>
  );
};

export default FormModal;