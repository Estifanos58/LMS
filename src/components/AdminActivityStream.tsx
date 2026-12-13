"use client";

import type { ActivityStreamItem } from "@/lib/activityStream";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";

type FilterKind = "all" | "grade" | "attendance";
type ConnectionState = "connecting" | "live" | "reconnecting";

const MAX_STREAM_ITEMS = 24;

function formatAbsoluteTimestamp(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "-";
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(date);
}

function formatRelativeOrAbsolute(iso: string, nowMs: number | null): string {
  if (nowMs === null) {
    return formatAbsoluteTimestamp(iso);
  }
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "-";
  const diffSec = Math.floor((nowMs - date.getTime()) / 1000);
  if (diffSec < 0) return formatAbsoluteTimestamp(iso);
  if (diffSec < 45) return "Just now";
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`;
  if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h ago`;
  return formatAbsoluteTimestamp(iso);
}

function getActionLabel(actionType: ActivityStreamItem["actionType"]): string {
  switch (actionType) {
    case "grade_submitted":
      return "Grade submitted";
    case "grade_updated":
      return "Grade updated";
    case "attendance_recorded":
      return "Attendance marked";
    case "attendance_updated":
      return "Attendance updated";
  }
}

const ActivityGlyph = ({ category }: { category: ActivityStreamItem["category"] }) => {
  if (category === "grade") {
    return (
      <svg
        className="w-4 h-4 shrink-0"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M3 3v18h18" />
        <path d="m19 9-5 5-4-4-3 3" />
      </svg>
    );
  }

  return (
    <svg
      className="w-4 h-4 shrink-0"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect width="18" height="18" x="3" y="4" rx="2" />
      <path d="M16 2v4" />
      <path d="M8 2v4" />
      <path d="M3 10h18" />
      <path d="m9 15 2 2 4-4" />
    </svg>
  );
};

const AdminActivityStream = ({
  initialActivities,
}: {
  initialActivities: ActivityStreamItem[];
}) => {
  const [items, setItems] = useState<ActivityStreamItem[]>(initialActivities);
  const [filter, setFilter] = useState<FilterKind>("all");
  const [connection, setConnection] = useState<ConnectionState>("connecting");
  const [nowMs, setNowMs] = useState<number | null>(null);
  const [recentEventKeys, setRecentEventKeys] = useState<Record<string, boolean>>({});
  const highlightTimersRef = useRef<Record<string, ReturnType<typeof setTimeout>>>({});

  useEffect(() => {
    setNowMs(Date.now());
    const tick = setInterval(() => {
      setNowMs(Date.now());
    }, 30000);
    return () => clearInterval(tick);
  }, []);

  useEffect(() => {
    const timers = highlightTimersRef.current;
    const source = new EventSource("/api/activity-stream");

    const markRecent = (recordKey: string) => {
      setRecentEventKeys((prev) => ({ ...prev, [recordKey]: true }));
      if (timers[recordKey]) {
        clearTimeout(timers[recordKey]);
      }
      timers[recordKey] = setTimeout(() => {
        setRecentEventKeys((prev) => {
          const next = { ...prev };
          delete next[recordKey];
          return next;
        });
      }, 4500);
    };

    source.onopen = () => {
      setConnection("live");
    };

    source.addEventListener("init", (event: MessageEvent) => {
      try {
        const snapshot = JSON.parse(event.data) as ActivityStreamItem[];
        if (Array.isArray(snapshot)) {
          setItems(snapshot.slice(0, MAX_STREAM_ITEMS));
        }
        setConnection("live");
      } catch {
        // Ignore malformed init frame
      }
    });

    source.addEventListener("activity", (event: MessageEvent) => {
      try {
        const incoming = JSON.parse(event.data) as ActivityStreamItem;
        if (!incoming?.recordKey) return;
        setItems((prev) => {
          const deduped = prev.filter(
            (existing) => existing.recordKey !== incoming.recordKey
          );
          return [incoming, ...deduped].slice(0, MAX_STREAM_ITEMS);
        });
        setNowMs(Date.now());
        markRecent(incoming.recordKey);
        setConnection("live");
      } catch {
        // Ignore malformed event frame
      }
    });

    source.onerror = () => {
      setConnection("reconnecting");
    };

    return () => {
      source.close();
      Object.values(timers).forEach(clearTimeout);
    };
  }, []);

  const counts = useMemo(() => {
    let grades = 0;
    let attendance = 0;
    for (const item of items) {
      if (item.category === "grade") grades++;
      else attendance++;
    }
    return { all: items.length, grades, attendance };
  }, [items]);

  const visibleItems = useMemo(() => {
    if (filter === "all") return items;
    return items.filter((item) => item.category === filter);
  }, [items, filter]);

  const connectionLabel =
    connection === "live"
      ? "Live"
      : connection === "connecting"
      ? "Connecting"
      : "Reconnecting";

  return (
    <section
      aria-label="Real-time grade and attendance activity stream"
      className="bg-white dark:bg-[#0f172a] border border-slate-200/85 dark:border-slate-800/90 rounded-2xl p-4 sm:p-5"
    >
      {/* HEADER */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-800/80">
        <div className="min-w-0">
          <div className="flex items-center gap-2.5 flex-wrap">
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-50">
              Live Activity Stream
            </h2>
            <span
              className="inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-600 dark:text-slate-300"
              title={`Stream connection: ${connectionLabel}`}
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  connection === "live"
                    ? "bg-emerald-500 animate-pulse"
                    : connection === "connecting"
                    ? "bg-sky-500 animate-pulse"
                    : "bg-amber-500"
                }`}
              />
              <span>{connectionLabel}</span>
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Real-time feed of student grade submissions and class attendance updates
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 shrink-0 max-w-full">
          <div
            role="tablist"
            aria-label="Filter activity stream"
            className="inline-flex items-center max-w-full overflow-x-auto p-1 rounded-xl bg-slate-100 dark:bg-[#080c14] border border-slate-200/70 dark:border-slate-800"
          >
            {(
              [
                { key: "all", label: "All", count: counts.all },
                { key: "grade", label: "Grades", count: counts.grades },
                { key: "attendance", label: "Attendance", count: counts.attendance },
              ] as const
            ).map((tab) => {
              const active = filter === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setFilter(tab.key)}
                  className={`h-7 px-2.5 sm:px-3 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? "bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-50 shadow-sm"
                      : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200"
                  }`}
                >
                  <span>{tab.label}</span>
                  <span className="font-mono text-[11px] tabular-nums text-slate-400 dark:text-slate-500">
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-3 text-xs font-medium shrink-0">
            <Link
              href="/list/results"
              className="text-sky-600 dark:text-sky-400 hover:text-sky-700 dark:hover:text-sky-300 transition-colors whitespace-nowrap"
            >
              Results →
            </Link>
            <Link
              href="/list/attendance"
              className="text-sky-600 dark:text-sky-400 hover:text-sky-700 dark:hover:text-sky-300 transition-colors whitespace-nowrap"
            >
              Attendance →
            </Link>
          </div>
        </div>
      </div>

      {/* STREAM LIST */}
      {visibleItems.length === 0 ? (
        <div className="py-10 text-center">
          <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
            No {filter === "all" ? "activity" : filter === "grade" ? "grade" : "attendance"} events recorded yet
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Use Quick Actions in the bottom-right corner to submit a grade or mark attendance.
          </p>
        </div>
      ) : (
        <ul className="divide-y divide-slate-100 dark:divide-slate-800/80 md:max-h-[420px] md:overflow-y-auto md:pr-1">
          {visibleItems.map((item) => {
            const isRecent = Boolean(recentEventKeys[item.recordKey]);
            const actionLabel = getActionLabel(item.actionType);
            const metaParts = [
              item.subjectName,
              item.className && item.className !== "-" ? `Class ${item.className}` : "",
              item.teacherName || "",
            ].filter(Boolean);

            return (
              <li
                key={item.eventId}
                className={`py-3 sm:py-3.5 px-2 -mx-2 rounded-xl flex items-center justify-between gap-2.5 sm:gap-4 transition-colors duration-500 ${
                  isRecent
                    ? "bg-sky-50/70 dark:bg-sky-500/10"
                    : "hover:bg-slate-50/80 dark:hover:bg-slate-800/40"
                }`}
              >
                <div className="flex items-start gap-2.5 sm:gap-3 min-w-0 flex-1">
                  <span
                    className={`mt-0.5 w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                      item.category === "grade"
                        ? "bg-sky-50 dark:bg-sky-500/10 text-sky-600 dark:text-sky-400"
                        : item.present
                        ? "bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                        : "bg-rose-50 dark:bg-rose-500/10 text-rose-600 dark:text-rose-400"
                    }`}
                  >
                    <ActivityGlyph category={item.category} />
                  </span>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline gap-1.5 sm:gap-2 flex-wrap">
                      <span className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                        {item.studentName}
                      </span>
                      <span className="text-xs text-slate-500 dark:text-slate-400">
                        · {actionLabel}
                      </span>
                      {item.assessmentKind && (
                        <span className="text-xs text-slate-400 dark:text-slate-500">
                          · {item.assessmentKind}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                      {item.title}
                      {metaParts.length > 0 ? ` · ${metaParts.join(" · ")}` : ""}
                    </p>
                    <time
                      dateTime={item.timestamp}
                      className="sm:hidden block text-[11px] font-mono tabular-nums text-slate-400 dark:text-slate-500 mt-0.5"
                    >
                      {formatRelativeOrAbsolute(item.timestamp, nowMs)}
                    </time>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 sm:gap-4 shrink-0">
                  {item.category === "grade" ? (
                    <span
                      className={`text-sm font-mono tabular-nums font-semibold ${
                        (item.score ?? 0) >= 85
                          ? "text-emerald-600 dark:text-emerald-400"
                          : (item.score ?? 0) >= 70
                          ? "text-sky-600 dark:text-sky-400"
                          : "text-amber-600 dark:text-amber-400"
                      }`}
                    >
                      {item.score}%
                    </span>
                  ) : (
                    <span
                      className={`text-xs font-semibold whitespace-nowrap ${
                        item.present
                          ? "text-emerald-600 dark:text-emerald-400"
                          : "text-rose-600 dark:text-rose-400"
                      }`}
                    >
                      {item.present ? "Present" : "Absent"}
                    </span>
                  )}

                  <time
                    dateTime={item.timestamp}
                    title={formatAbsoluteTimestamp(item.timestamp)}
                    className="text-xs font-mono tabular-nums text-slate-400 dark:text-slate-500 w-24 text-right hidden sm:block"
                  >
                    {formatRelativeOrAbsolute(item.timestamp, nowMs)}
                  </time>

                  <Link
                    href={item.href}
                    aria-label={`View ${item.studentName} in ${item.category} list`}
                    className="text-slate-400 dark:text-slate-500 hover:text-slate-700 dark:hover:text-slate-200 transition-colors"
                  >
                    <svg
                      className="w-4 h-4"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="m9 18 6-6-6-6" />
                    </svg>
                  </Link>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
};

export default AdminActivityStream;
