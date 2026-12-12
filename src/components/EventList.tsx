import prisma from "@/lib/prisma";

const EventList = async ({ dateParam }: { dateParam: string | undefined }) => {
  const parsed = dateParam ? new Date(dateParam) : new Date();
  const baseDate = Number.isNaN(parsed.getTime()) ? new Date() : parsed;

  const startOfDay = new Date(baseDate);
  startOfDay.setHours(0, 0, 0, 0);

  const endOfDay = new Date(baseDate);
  endOfDay.setHours(23, 59, 59, 999);

  const data = await prisma.event.findMany({
    where: {
      startTime: {
        gte: startOfDay,
        lte: endOfDay,
      },
    },
    orderBy: { startTime: "asc" },
  });

  if (data.length === 0) {
    return (
      <p className="py-4 text-xs text-slate-500 dark:text-slate-400">
        No events scheduled for this date.
      </p>
    );
  }

  return data.map((event) => (
    <div className="py-3.5 first:pt-1 last:pb-0" key={event.id}>
      <div className="flex items-baseline justify-between gap-3">
        <h3 className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
          {event.title}
        </h3>
        <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400 shrink-0">
          {event.startTime.toLocaleTimeString("en-GB", {
            hour: "2-digit",
            minute: "2-digit",
            hour12: false,
          })}
        </span>
      </div>
      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
        {event.description}
      </p>
    </div>
  ));
};

export default EventList;