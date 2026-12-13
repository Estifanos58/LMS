"use client";

import dynamic from "next/dynamic";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { toast } from "react-toastify";

const AttendanceForm = dynamic(() => import("./forms/AttendanceForm"), {
  loading: () => (
    <p className="text-sm text-slate-500 dark:text-slate-400 py-4">
      Loading attendance form...
    </p>
  ),
});
const AnnouncementForm = dynamic(() => import("./forms/AnnouncementForm"), {
  loading: () => (
    <p className="text-sm text-slate-500 dark:text-slate-400 py-4">
      Loading notice form...
    </p>
  ),
});
const EventForm = dynamic(() => import("./forms/EventForm"), {
  loading: () => (
    <p className="text-sm text-slate-500 dark:text-slate-400 py-4">
      Loading event form...
    </p>
  ),
});
const ExamForm = dynamic(() => import("./forms/ExamForm"), {
  loading: () => (
    <p className="text-sm text-slate-500 dark:text-slate-400 py-4">
      Loading exam form...
    </p>
  ),
});
const StudentForm = dynamic(() => import("./forms/StudentForm"), {
  loading: () => (
    <p className="text-sm text-slate-500 dark:text-slate-400 py-4">
      Loading student form...
    </p>
  ),
});
const ResultForm = dynamic(() => import("./forms/ResultForm"), {
  loading: () => (
    <p className="text-sm text-slate-500 dark:text-slate-400 py-4">
      Loading grade form...
    </p>
  ),
});

type ModalKind =
  | "attendance"
  | "result"
  | "announcement"
  | "event"
  | "exam"
  | "student";

type ActionIconKind =
  | "attendance"
  | "announcement"
  | "event"
  | "exam"
  | "student"
  | "export"
  | "schedule"
  | "assignments"
  | "results";

interface QuickActionItem {
  id: string;
  label: string;
  description: string;
  icon: ActionIconKind;
  modal?: ModalKind;
  href?: string;
  exportEntity?: "students" | "attendance" | "results";
}

const ActionGlyph = ({ kind }: { kind: ActionIconKind }) => {
  const props = {
    className: "w-4 h-4 shrink-0",
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "1.8",
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true as const,
  };

  switch (kind) {
    case "attendance":
      return (
        <svg {...props}>
          <rect width="18" height="18" x="3" y="4" rx="2" />
          <path d="M16 2v4" />
          <path d="M8 2v4" />
          <path d="M3 10h18" />
          <path d="m9 15 2 2 4-4" />
        </svg>
      );
    case "announcement":
      return (
        <svg {...props}>
          <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
          <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
        </svg>
      );
    case "event":
      return (
        <svg {...props}>
          <rect width="18" height="18" x="3" y="4" rx="2" />
          <path d="M16 2v4" />
          <path d="M8 2v4" />
          <path d="M3 10h18" />
          <path d="M8 14h.01" />
          <path d="M12 14h.01" />
          <path d="M16 14h.01" />
        </svg>
      );
    case "exam":
      return (
        <svg {...props}>
          <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" />
          <polyline points="14 2 14 8 20 8" />
          <path d="m9 15 2 2 4-4" />
        </svg>
      );
    case "student":
      return (
        <svg {...props}>
          <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
          <circle cx="9" cy="7" r="4" />
          <line x1="19" x2="19" y1="8" y2="14" />
          <line x1="22" x2="16" y1="11" y2="11" />
        </svg>
      );
    case "export":
      return (
        <svg {...props}>
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
          <polyline points="7 10 12 15 17 10" />
          <line x1="12" x2="12" y1="15" y2="3" />
        </svg>
      );
    case "schedule":
      return (
        <svg {...props}>
          <circle cx="12" cy="12" r="10" />
          <polyline points="12 6 12 12 16 14" />
        </svg>
      );
    case "assignments":
      return (
        <svg {...props}>
          <rect width="8" height="4" x="8" y="2" rx="1" ry="1" />
          <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
          <path d="M9 12h6" />
          <path d="M9 16h6" />
        </svg>
      );
    case "results":
      return (
        <svg {...props}>
          <path d="M3 3v18h18" />
          <path d="m19 9-5 5-4-4-3 3" />
        </svg>
      );
  }
};

export interface QuickActionsRelatedData {
  lessons: {
    id: number;
    name: string;
    classId: number;
    class: { name: string } | null;
    subject: { name: string } | null;
  }[];
  students: {
    id: string;
    name: string;
    surname: string;
    classId: number;
    class: { name: string } | null;
  }[];
  classes: {
    id: number;
    name: string;
    capacity: number;
    _count: { students: number };
  }[];
  grades: {
    id: number;
    level: number;
  }[];
  exams: {
    id: number;
    title: string;
    lesson: {
      classId: number;
      class: { name: string } | null;
      subject: { name: string } | null;
    } | null;
  }[];
  assignments: {
    id: number;
    title: string;
    lesson: {
      classId: number;
      class: { name: string } | null;
      subject: { name: string } | null;
    } | null;
  }[];
  parents?: {
    id: string;
    name: string;
    surname: string;
    username: string;
  }[];
}

const QuickActionsFab = ({
  role,
  relatedData,
}: {
  role: string;
  relatedData: QuickActionsRelatedData;
}) => {
  const router = useRouter();
  const pathname = usePathname();
  const containerRef = useRef<HTMLDivElement>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeModal, setActiveModal] = useState<ModalKind | null>(null);
  const [exportingEntity, setExportingEntity] = useState<string | null>(null);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  const actions = useMemo<QuickActionItem[]>(() => {
    if (role === "admin") {
      return [
        {
          id: "record-attendance",
          label: "Record Attendance",
          description: "Mark present or absent for a lesson",
          icon: "attendance",
          modal: "attendance",
        },
        {
          id: "submit-grade",
          label: "Submit Grade",
          description: "Record an exam or assignment score",
          icon: "results",
          modal: "result",
        },
        {
          id: "create-notice",
          label: "Create Notice",
          description: "Post a campus or class announcement",
          icon: "announcement",
          modal: "announcement",
        },
        {
          id: "schedule-event",
          label: "Schedule Event",
          description: "Add an upcoming school event",
          icon: "event",
          modal: "event",
        },
        {
          id: "schedule-exam",
          label: "Schedule Exam",
          description: "Create a new exam timetable entry",
          icon: "exam",
          modal: "exam",
        },
        {
          id: "add-student",
          label: "Add Student",
          description: "Enroll a new learner profile",
          icon: "student",
          modal: "student",
        },
        {
          id: "export-students",
          label: "Export Students CSV",
          description: "Download student directory spreadsheet",
          icon: "export",
          exportEntity: "students",
        },
      ];
    }

    if (role === "teacher") {
      return [
        {
          id: "record-attendance",
          label: "Record Attendance",
          description: "Mark presence for your scheduled lesson",
          icon: "attendance",
          modal: "attendance",
        },
        {
          id: "submit-grade",
          label: "Submit Grade",
          description: "Score an exam or assignment",
          icon: "results",
          modal: "result",
        },
        {
          id: "create-notice",
          label: "Create Notice",
          description: "Share an announcement with classes",
          icon: "announcement",
          modal: "announcement",
        },
        {
          id: "schedule-exam",
          label: "Schedule Exam",
          description: "Add an exam for your subject",
          icon: "exam",
          modal: "exam",
        },
        {
          id: "view-lessons",
          label: "Teaching Lessons",
          description: "Open class timetable & lesson list",
          icon: "schedule",
          href: "/list/lessons",
        },
        {
          id: "export-attendance",
          label: "Export Attendance CSV",
          description: "Download attendance records",
          icon: "export",
          exportEntity: "attendance",
        },
      ];
    }

    if (role === "student") {
      return [
        {
          id: "assignments",
          label: "My Assignments",
          description: "Check upcoming deadlines and tasks",
          icon: "assignments",
          href: "/list/assignments",
        },
        {
          id: "results",
          label: "Exam Results",
          description: "Review recent assessment scores",
          icon: "results",
          href: "/list/results",
        },
        {
          id: "attendance",
          label: "Attendance Log",
          description: "Inspect class attendance history",
          icon: "attendance",
          href: "/list/attendance",
        },
        {
          id: "notices",
          label: "Campus Notices",
          description: "Read latest school announcements",
          icon: "announcement",
          href: "/list/announcements",
        },
        {
          id: "export-results",
          label: "Export Results CSV",
          description: "Download your academic scores",
          icon: "export",
          exportEntity: "results",
        },
      ];
    }

    return [
      {
        id: "results",
        label: "Student Results",
        description: "Review child assessment performance",
        icon: "results",
        href: "/list/results",
      },
      {
        id: "attendance",
        label: "Attendance Log",
        description: "Track daily class attendance",
        icon: "attendance",
        href: "/list/attendance",
      },
      {
        id: "events",
        label: "School Events",
        description: "View upcoming campus calendar",
        icon: "event",
        href: "/list/events",
      },
      {
        id: "notices",
        label: "Campus Notices",
        description: "Read latest school announcements",
        icon: "announcement",
        href: "/list/announcements",
      },
      {
        id: "export-attendance",
        label: "Export Attendance CSV",
        description: "Download attendance summary",
        icon: "export",
        exportEntity: "attendance",
      },
    ];
  }, [role]);

  useEffect(() => {
    if (!activeModal) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [activeModal]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (activeModal) {
          setActiveModal(null);
        } else if (menuOpen) {
          setMenuOpen(false);
        }
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activeModal, menuOpen]);

  useEffect(() => {
    if (!menuOpen) return;
    const handlePointerDown = (e: PointerEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [menuOpen]);

  const handleExport = async (entity: "students" | "attendance" | "results") => {
    if (exportingEntity) return;
    setExportingEntity(entity);
    try {
      const res = await fetch(`/api/export?entity=${entity}`, {
        method: "GET",
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || "Unable to export CSV");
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
      toast.success(`Exported ${entity} to CSV`);
      setMenuOpen(false);
    } catch (err: any) {
      toast.error(err?.message || "Unable to export CSV right now.");
    } finally {
      setExportingEntity(null);
    }
  };

  const handleActionClick = (item: QuickActionItem) => {
    if (item.modal) {
      setMenuOpen(false);
      setActiveModal(item.modal);
      return;
    }
    if (item.exportEntity) {
      handleExport(item.exportEntity);
      return;
    }
    if (item.href) {
      setMenuOpen(false);
      router.push(item.href);
    }
  };

  const closeModal = (nextOpen: boolean | ((prev: boolean) => boolean)) => {
    const resolved =
      typeof nextOpen === "function" ? nextOpen(activeModal !== null) : nextOpen;
    if (!resolved) {
      setActiveModal(null);
    }
  };

  const roleTitle = role.charAt(0).toUpperCase() + role.slice(1);

  const modalOverlay =
    activeModal && typeof document !== "undefined"
      ? createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`Quick action: ${activeModal}`}
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-[2px] z-[100] flex items-end sm:items-center justify-center p-0 sm:p-6 overflow-y-auto overscroll-contain"
            onClick={(e) => {
              if (e.target === e.currentTarget) {
                setActiveModal(null);
              }
            }}
          >
            <div className="bg-white dark:bg-[#0f172a] border border-slate-200/90 dark:border-slate-800/90 text-slate-900 dark:text-slate-100 rounded-t-2xl sm:rounded-2xl relative w-full max-w-2xl max-h-[92dvh] sm:max-h-[88dvh] flex flex-col overflow-hidden shadow-2xl">
              <div className="sm:hidden flex items-center justify-between px-4 pt-2.5 pb-1 shrink-0">
                <span className="w-10 h-1 rounded-full bg-slate-200 dark:bg-slate-700 mx-auto" aria-hidden="true" />
              </div>
              <button
                type="button"
                aria-label="Close modal"
                onClick={() => setActiveModal(null)}
                className="absolute top-3 right-3 sm:top-4 sm:right-4 z-10 h-9 w-9 sm:h-8 sm:w-8 inline-flex items-center justify-center rounded-xl text-slate-500 dark:text-slate-400 bg-white/95 dark:bg-[#0f172a]/95 border border-slate-200/80 dark:border-slate-800 sm:border-transparent hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-100 transition-colors touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500/40"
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
                {activeModal === "attendance" && (
                  <AttendanceForm
                    type="create"
                    setOpen={closeModal}
                    relatedData={{
                      lessons: relatedData.lessons,
                      students: relatedData.students,
                    }}
                  />
                )}
                {activeModal === "result" && (
                  <ResultForm
                    type="create"
                    setOpen={closeModal}
                    relatedData={{
                      students: relatedData.students,
                      exams: relatedData.exams,
                      assignments: relatedData.assignments,
                    }}
                  />
                )}
                {activeModal === "announcement" && (
                  <AnnouncementForm
                    type="create"
                    setOpen={closeModal}
                    relatedData={{ classes: relatedData.classes }}
                  />
                )}
                {activeModal === "event" && (
                  <EventForm
                    type="create"
                    setOpen={closeModal}
                    relatedData={{ classes: relatedData.classes }}
                  />
                )}
                {activeModal === "exam" && (
                  <ExamForm
                    type="create"
                    setOpen={closeModal}
                    relatedData={{ lessons: relatedData.lessons }}
                  />
                )}
                {activeModal === "student" && (
                  <StudentForm
                    type="create"
                    setOpen={closeModal}
                    relatedData={{
                      classes: relatedData.classes,
                      grades: relatedData.grades,
                      parents: relatedData.parents,
                    }}
                  />
                )}
              </div>
            </div>
          </div>,
          document.body
        )
      : null;

  return (
    <>
      <div
        ref={containerRef}
        className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-30 flex flex-col items-end gap-3 pointer-events-none"
      >
        {menuOpen && (
          <div
            role="menu"
            aria-label="Quick actions menu"
            className="pointer-events-auto w-[calc(100vw-2rem)] max-w-80 rounded-2xl border border-slate-200/90 dark:border-slate-800/90 bg-white/95 dark:bg-[#0f172a]/95 backdrop-blur-md shadow-2xl shadow-slate-900/15 dark:shadow-black/50 overflow-hidden origin-bottom-right transition-all duration-150"
          >
            <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-800/90 flex items-center justify-between gap-2 bg-slate-50/80 dark:bg-[#080c14]/70">
              <div>
                <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                  Quick Actions
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  {roleTitle} workspace shortcuts
                </p>
              </div>
              <span className="text-[10px] font-mono text-slate-400 dark:text-slate-500">
                ESC
              </span>
            </div>

            <div className="p-2 flex flex-col gap-1 max-h-[60dvh] overflow-y-auto overscroll-contain">
              {actions.map((item) => {
                const isLoading =
                  Boolean(item.exportEntity) &&
                  exportingEntity === item.exportEntity;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="menuitem"
                    disabled={isLoading}
                    onClick={() => handleActionClick(item)}
                    className="group w-full flex items-center gap-3 px-2.5 py-2 rounded-xl text-left hover:bg-slate-100/80 dark:hover:bg-slate-800/80 transition-colors touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500/40 disabled:opacity-60"
                  >
                    <span className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-sky-400 group-hover:bg-sky-50 dark:group-hover:bg-sky-500/15 group-hover:text-sky-600 dark:group-hover:text-sky-300 flex items-center justify-center transition-colors shrink-0">
                      <ActionGlyph kind={item.icon} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">
                        {isLoading ? "Preparing CSV..." : item.label}
                      </span>
                      <span className="block text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                        {item.description}
                      </span>
                    </span>
                    <svg
                      className="w-3.5 h-3.5 text-slate-300 dark:text-slate-600 group-hover:text-slate-500 dark:group-hover:text-slate-300 transition-colors shrink-0"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="m9 18 6-6-6-6" />
                    </svg>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-expanded={menuOpen}
          aria-haspopup="menu"
          aria-label={menuOpen ? "Close quick actions" : "Open quick actions"}
          className="pointer-events-auto touch-manipulation h-11 px-3.5 sm:px-4 rounded-2xl bg-slate-900 dark:bg-sky-500 text-white dark:text-slate-950 hover:bg-slate-800 dark:hover:bg-sky-400 shadow-lg shadow-slate-900/20 dark:shadow-sky-500/20 ring-1 ring-slate-900/10 dark:ring-sky-300/30 inline-flex items-center gap-2 transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500/50"
        >
          <svg
            className={`w-4 h-4 shrink-0 transition-transform duration-200 ${
              menuOpen ? "rotate-45" : "rotate-0"
            }`}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M5 12h14" />
            <path d="M12 5v14" />
          </svg>
          <span className="hidden sm:inline text-xs font-semibold tracking-tight whitespace-nowrap">
            Quick Actions
          </span>
        </button>
      </div>

      {modalOverlay}
    </>
  );
};

export default QuickActionsFab;
