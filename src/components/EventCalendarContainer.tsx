import Link from "next/link";
import EventCalendar from "./EventCalendar";
import EventList from "./EventList";

const EventCalendarContainer = async ({
  searchParams,
}: {
  searchParams: { [keys: string]: string | undefined };
}) => {
  const { date } = searchParams;

  return (
    <div className="bg-white dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800/80 rounded-2xl p-5 flex flex-col gap-5 shadow-sm shadow-slate-900/[0.02] dark:shadow-none">
      <EventCalendar />
      <div className="border-t border-slate-100 dark:border-slate-800/80 pt-4">
        <div className="flex items-center justify-between gap-2 mb-3">
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Upcoming Events
          </h2>
          <Link
            href="/list/events"
            className="text-xs font-medium text-sky-600 dark:text-sky-400 hover:text-sky-700 dark:hover:text-sky-300 transition-colors whitespace-nowrap shrink-0"
          >
            View all →
          </Link>
        </div>
        <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
          <EventList dateParam={date} />
        </div>
      </div>
    </div>
  );
};

export default EventCalendarContainer;