import ExportCsvButton from "@/components/ExportCsvButton";
import FormContainer from "@/components/FormContainer";
import Pagination from "@/components/Pagination";
import Table from "@/components/Table";
import { TableResetFilterButton, TableSortButton } from "@/components/TableControls";
import TableSearch from "@/components/TableSearch";
import prisma from "@/lib/prisma";
import { getAuthSession } from "@/lib/auth";
import { ITEM_PER_PAGE } from "@/lib/settings";
import { Class, Event, Prisma } from "@prisma/client";

type EventList = Event & { class: Class | null };

const EventListPage = async ({
  searchParams,
}: {
  searchParams: { [key: string]: string | undefined };
}) => {
  const { userId, sessionClaims } = await getAuthSession();
  const role = (sessionClaims?.metadata as { role?: string })?.role;
  const currentUserId = userId;

  const columns = [
    { header: "Event Title", accessor: "title" },
    { header: "Class", accessor: "class", className: "hidden md:table-cell" },
    { header: "Date", accessor: "date", className: "hidden md:table-cell" },
    { header: "Start Time", accessor: "startTime", className: "hidden md:table-cell" },
    { header: "End Time", accessor: "endTime", className: "hidden md:table-cell" },
    ...(role === "admin" ? [{ header: "Actions", accessor: "action" }] : []),
  ];

  const renderRow = (item: EventList) => {
    const formattedDate = new Intl.DateTimeFormat("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }).format(item.startTime);
    const startClock = item.startTime.toLocaleTimeString("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });
    const endClock = item.endTime.toLocaleTimeString("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });
    const audience = item.class?.name || "All Campus";

    return (
      <tr
        key={item.id}
        className="block md:table-row rounded-2xl md:rounded-none border border-slate-200/85 md:border-0 dark:border-slate-800/90 bg-slate-50/45 md:bg-transparent dark:bg-[#080c14]/60 md:dark:bg-transparent p-3.5 md:p-0 text-sm text-slate-700 dark:text-slate-300 md:hover:bg-slate-50/90 dark:md:hover:bg-slate-800/45 transition-colors duration-150"
      >
        <td className="block md:table-cell p-0 md:py-3.5 md:pl-3.5 md:pr-2">
          <div className="flex flex-col min-w-0">
            <span className="font-medium text-slate-900 dark:text-slate-100">
              {item.title}
            </span>
          </div>
          <div className="md:hidden grid grid-cols-3 gap-x-2.5 gap-y-2 mt-2.5 pt-2.5 border-t border-slate-200/70 dark:border-slate-800/80 text-xs">
            <div className="min-w-0">
              <span className="block text-[11px] font-medium text-slate-400 dark:text-slate-500">
                Audience
              </span>
              <span className="text-slate-700 dark:text-slate-200 truncate block">
                {audience}
              </span>
            </div>
            <div className="min-w-0">
              <span className="block text-[11px] font-medium text-slate-400 dark:text-slate-500">
                Date
              </span>
              <span className="tabular-nums text-slate-700 dark:text-slate-200 truncate block">
                {formattedDate}
              </span>
            </div>
            <div className="min-w-0">
              <span className="block text-[11px] font-medium text-slate-400 dark:text-slate-500">
                Time
              </span>
              <span className="font-mono tabular-nums text-slate-700 dark:text-slate-200 truncate block">
                {startClock}–{endClock}
              </span>
            </div>
          </div>
        </td>
        <td className="hidden md:table-cell py-3.5 px-2">{audience}</td>
        <td className="hidden md:table-cell py-3.5 px-2 tabular-nums">
          {formattedDate}
        </td>
        <td className="hidden md:table-cell py-3.5 px-2 font-mono text-xs tabular-nums">
          {startClock}
        </td>
        <td className="hidden md:table-cell py-3.5 px-2 font-mono text-xs tabular-nums">
          {endClock}
        </td>
        {role === "admin" && (
          <td className="block md:table-cell mt-3 pt-2.5 border-t border-slate-200/70 dark:border-slate-800/80 md:mt-0 md:pt-3.5 md:border-t-0 md:py-3.5 md:pl-2 md:pr-3">
            <div className="flex items-center justify-end md:justify-start gap-2">
              <FormContainer table="event" type="update" data={item} />
              <FormContainer table="event" type="delete" id={item.id} />
            </div>
          </td>
        )}
      </tr>
    );
  };

  const { page, sort, ...queryParams } = searchParams;
  const parsedPage = page ? parseInt(page, 10) : 1;
  const p = Number.isFinite(parsedPage) && parsedPage > 0 ? parsedPage : 1;

  const query: Prisma.EventWhereInput = {};

  if (queryParams) {
    for (const [key, value] of Object.entries(queryParams)) {
      if (value !== undefined && value !== "") {
        switch (key) {
          case "search":
            query.title = { contains: value, mode: "insensitive" };
            break;
          default:
            break;
        }
      }
    }
  }

  const roleConditions = {
    teacher: currentUserId ? { lessons: { some: { teacherId: currentUserId } } } : {},
    student: currentUserId ? { students: { some: { id: currentUserId } } } : {},
    parent: currentUserId ? { students: { some: { parentId: currentUserId } } } : {},
  };

  if (role && role !== "admin") {
    query.OR = [
      { classId: null },
      { class: roleConditions[role as keyof typeof roleConditions] || {} },
    ];
  }

  const orderBy: Prisma.EventOrderByWithRelationInput = {
    startTime: sort === "desc" ? "desc" : "asc",
  };

  const [data, count] = await prisma.$transaction([
    prisma.event.findMany({
      where: query,
      include: { class: true },
      orderBy,
      take: ITEM_PER_PAGE,
      skip: ITEM_PER_PAGE * (p - 1),
    }),
    prisma.event.count({ where: query }),
  ]);

  return (
    <div className="p-3 sm:p-4 lg:p-6">
      <div className="bg-white dark:bg-[#0f172a] border border-slate-200/85 dark:border-slate-800/90 rounded-2xl p-4 sm:p-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-lg font-semibold tracking-tight text-slate-900 dark:text-slate-50">
              All Events
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
              {count} campus event{count === 1 ? "" : "s"}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
            <TableSearch />
            <ExportCsvButton entity="events" label="Export CSV" />
            <TableResetFilterButton />
            <TableSortButton />
            {role === "admin" && <FormContainer table="event" type="create" />}
          </div>
        </div>
        <Table columns={columns} renderRow={renderRow} data={data} />
        <Pagination page={p} count={count} />
      </div>
    </div>
  );
};

export default EventListPage;