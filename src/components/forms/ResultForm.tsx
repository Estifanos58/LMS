"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { resultSchema, ResultSchema } from "@/lib/formValidationSchemas";
import { createResult, updateResult } from "@/lib/actions";
import { useFormState } from "react-dom";
import { Dispatch, SetStateAction, useEffect, useMemo, useState } from "react";
import { toast } from "react-toastify";
import { useRouter } from "next/navigation";

type StudentOption = {
  id: string;
  name: string;
  surname: string;
  classId?: number;
  class?: { name: string } | null;
};

type AssessmentOption = {
  id: number;
  title: string;
  lesson?: {
    classId?: number;
    class?: { name: string } | null;
    subject?: { name: string } | null;
  } | null;
};

const fieldClass =
  "h-10 rounded-xl border border-slate-200/95 dark:border-slate-800 bg-white dark:bg-[#080c14] px-3 text-base sm:text-sm text-slate-900 dark:text-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500/40 focus-visible:border-sky-500 dark:focus-visible:border-sky-400 w-full transition-colors";

const ResultForm = ({
  type,
  data,
  setOpen,
  relatedData,
}: {
  type: "create" | "update";
  data?: any;
  setOpen: Dispatch<SetStateAction<boolean>>;
  relatedData?: {
    students?: StudentOption[];
    exams?: AssessmentOption[];
    assignments?: AssessmentOption[];
  };
}) => {
  const students = useMemo(
    () => relatedData?.students ?? [],
    [relatedData?.students]
  );
  const exams = useMemo(() => relatedData?.exams ?? [], [relatedData?.exams]);
  const assignments = useMemo(
    () => relatedData?.assignments ?? [],
    [relatedData?.assignments]
  );

  const initialExamId = data?.examId ? Number(data.examId) : null;
  const initialAssignmentId = data?.assignmentId
    ? Number(data.assignmentId)
    : null;

  const fallbackExamId =
    !initialExamId && !initialAssignmentId && exams.length > 0
      ? exams[0].id
      : null;
  const fallbackAssignmentId =
    !initialExamId &&
    !initialAssignmentId &&
    fallbackExamId === null &&
    assignments.length > 0
      ? assignments[0].id
      : null;

  const resolvedExamId = initialExamId ?? fallbackExamId;
  const resolvedAssignmentId = initialAssignmentId ?? fallbackAssignmentId;

  const [assessmentKey, setAssessmentKey] = useState<string>(() => {
    if (resolvedExamId) return `exam:${resolvedExamId}`;
    if (resolvedAssignmentId) return `assignment:${resolvedAssignmentId}`;
    return "";
  });

  const [showAllStudents, setShowAllStudents] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<ResultSchema>({
    resolver: zodResolver(resultSchema),
    defaultValues: {
      id: data?.id,
      score: typeof data?.score === "number" ? data.score : 85,
      studentId: data?.studentId ?? students[0]?.id ?? "",
      examId: resolvedExamId,
      assignmentId: resolvedAssignmentId,
    },
  });

  const currentStudentId = watch("studentId");

  const activeAssessment = useMemo(() => {
    if (assessmentKey.startsWith("exam:")) {
      const id = Number(assessmentKey.slice(5));
      return exams.find((e) => e.id === id) ?? null;
    }
    if (assessmentKey.startsWith("assignment:")) {
      const id = Number(assessmentKey.slice(11));
      return assignments.find((a) => a.id === id) ?? null;
    }
    return null;
  }, [assessmentKey, exams, assignments]);

  const activeClassId = activeAssessment?.lesson?.classId;

  const filteredStudents = useMemo(() => {
    if (showAllStudents || !activeClassId) {
      return students;
    }
    const matching = students.filter((s) => s.classId === activeClassId);
    return matching.length > 0 ? matching : students;
  }, [students, activeClassId, showAllStudents]);

  useEffect(() => {
    if (type === "create" && filteredStudents.length > 0) {
      const exists = filteredStudents.some((s) => s.id === currentStudentId);
      if (!exists) {
        setValue("studentId", filteredStudents[0].id);
      }
    }
  }, [filteredStudents, currentStudentId, setValue, type]);

  const handleAssessmentChange = (value: string) => {
    setAssessmentKey(value);
    if (value.startsWith("exam:")) {
      setValue("examId", Number(value.slice(5)));
      setValue("assignmentId", null);
    } else if (value.startsWith("assignment:")) {
      setValue("examId", null);
      setValue("assignmentId", Number(value.slice(11)));
    } else {
      setValue("examId", null);
      setValue("assignmentId", null);
    }
  };

  const [state, formAction] = useFormState(
    type === "create" ? createResult : updateResult,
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
          ? "Grade submitted successfully."
          : "Grade record updated."
      );
      setOpen(false);
      router.refresh();
    }
  }, [state.success, router, type, setOpen]);

  const onSubmit = handleSubmit((values) => {
    formAction(values);
  });

  const hasAssessments = exams.length > 0 || assignments.length > 0;

  return (
    <form className="flex flex-col gap-5" onSubmit={onSubmit}>
      <div className="pr-8">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-50">
          {type === "create" ? "Submit Grade" : "Update Grade"}
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
          Record an exam or assignment score for a student.
        </p>
      </div>

      {data?.id && <input type="hidden" {...register("id")} />}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="sm:col-span-2 flex flex-col gap-1.5">
          <label
            htmlFor="result-assessment"
            className="text-xs font-medium text-slate-600 dark:text-slate-300"
          >
            Exam or Assignment
          </label>
          <select
            id="result-assessment"
            value={assessmentKey}
            onChange={(e) => handleAssessmentChange(e.target.value)}
            className={fieldClass}
          >
            {!hasAssessments ? (
              <option value="">No exams or assignments available</option>
            ) : (
              <>
                {exams.length > 0 && (
                  <optgroup label="Exams">
                    {exams.map((exam) => (
                      <option key={`exam-${exam.id}`} value={`exam:${exam.id}`}>
                        {exam.title}
                        {exam.lesson?.class?.name
                          ? ` · Class ${exam.lesson.class.name}`
                          : ""}
                        {exam.lesson?.subject?.name
                          ? ` (${exam.lesson.subject.name})`
                          : ""}
                      </option>
                    ))}
                  </optgroup>
                )}
                {assignments.length > 0 && (
                  <optgroup label="Assignments">
                    {assignments.map((assignment) => (
                      <option
                        key={`assignment-${assignment.id}`}
                        value={`assignment:${assignment.id}`}
                      >
                        {assignment.title}
                        {assignment.lesson?.class?.name
                          ? ` · Class ${assignment.lesson.class.name}`
                          : ""}
                        {assignment.lesson?.subject?.name
                          ? ` (${assignment.lesson.subject.name})`
                          : ""}
                      </option>
                    ))}
                  </optgroup>
                )}
              </>
            )}
          </select>
          {errors.examId?.message && (
            <p className="text-xs text-rose-600 dark:text-rose-400">
              {errors.examId.message.toString()}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="result-student"
              className="text-xs font-medium text-slate-600 dark:text-slate-300"
            >
              Student
            </label>
            {activeClassId && (
              <button
                type="button"
                onClick={() => setShowAllStudents((prev) => !prev)}
                className="text-[11px] font-medium text-sky-600 dark:text-sky-400 hover:underline"
              >
                {showAllStudents ? "Filter by class" : "Show all students"}
              </button>
            )}
          </div>
          <select
            id="result-student"
            className={fieldClass}
            {...register("studentId")}
          >
            {filteredStudents.length === 0 ? (
              <option value="">No students available</option>
            ) : (
              filteredStudents.map((student) => (
                <option key={student.id} value={student.id}>
                  {student.name} {student.surname}
                  {student.class?.name ? ` (${student.class.name})` : ""}
                </option>
              ))
            )}
          </select>
          {errors.studentId?.message && (
            <p className="text-xs text-rose-600 dark:text-rose-400">
              {errors.studentId.message.toString()}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="result-score"
            className="text-xs font-medium text-slate-600 dark:text-slate-300"
          >
            Score (0–100%)
          </label>
          <input
            id="result-score"
            type="number"
            min={0}
            max={100}
            step={1}
            className={`${fieldClass} font-mono tabular-nums`}
            {...register("score")}
          />
          {errors.score?.message && (
            <p className="text-xs text-rose-600 dark:text-rose-400">
              {errors.score.message.toString()}
            </p>
          )}
        </div>
      </div>

      {state.error && (
        <p className="text-sm text-rose-600 dark:text-rose-400">
          {state.message || "Unable to save grade."}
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
          disabled={!hasAssessments || filteredStudents.length === 0}
          className="w-full sm:w-auto h-10 sm:h-9 px-4 rounded-xl bg-slate-900 dark:bg-sky-500 text-white dark:text-slate-950 text-xs font-semibold hover:bg-slate-800 dark:hover:bg-sky-400 disabled:opacity-50 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 inline-flex items-center justify-center"
        >
          {type === "create" ? "Submit Grade" : "Update Grade"}
        </button>
      </div>
    </form>
  );
};

export default ResultForm;
