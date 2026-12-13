"use client";

import { useState } from "react";
import { toast } from "react-toastify";

interface ExportCsvButtonProps {
  entity:
    | "students"
    | "teachers"
    | "parents"
    | "subjects"
    | "classes"
    | "lessons"
    | "exams"
    | "assignments"
    | "results"
    | "attendance"
    | "events"
    | "announcements"
    | "messages";
  label?: string;
}

const ExportCsvButton = ({ entity, label = "Export CSV" }: ExportCsvButtonProps) => {
  const [exporting, setExporting] = useState(false);

  const handleExport = async () => {
    if (exporting) return;
    setExporting(true);
    try {
      const params = new URLSearchParams(window.location.search);
      params.set("entity", entity);
      const res = await fetch(`/api/export?${params.toString()}`, {
        method: "GET",
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || "Failed to export CSV");
      }

      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      const dateStamp = new Date().toISOString().slice(0, 10);
      a.href = url;
      a.download = `kaldis-${entity}-${dateStamp}.csv`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      toast.success(`Exported ${entity} directory to CSV`);
    } catch (err: any) {
      toast.error(err?.message || "Unable to export CSV right now.");
    } finally {
      setExporting(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleExport}
      disabled={exporting}
      title={`Download ${entity} as CSV`}
      className="touch-manipulation h-9 px-3 sm:px-3.5 rounded-xl border border-slate-200/85 dark:border-slate-800/90 bg-white dark:bg-[#0f172a] hover:bg-slate-50 dark:hover:bg-slate-800/70 text-slate-700 dark:text-slate-200 text-xs font-medium inline-flex items-center gap-1.5 sm:gap-2 transition-colors duration-150 whitespace-nowrap shrink-0 disabled:opacity-60 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500/40"
    >
      <svg
        className="w-3.5 h-3.5 shrink-0"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
        <polyline points="7 10 12 15 17 10" />
        <line x1="12" y1="15" x2="12" y2="3" />
      </svg>
      <span>{exporting ? "Exporting..." : label}</span>
    </button>
  );
};

export default ExportCsvButton;
