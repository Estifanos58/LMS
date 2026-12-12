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
    { header: "Class", accessor: "class" },
    { header: "Date", accessor: "date", className: "hidden md:table-cell" },
    { header: "Start Time", accessor: "startTime", className: "hidden md:table-cell" },
    { header: "End Time", accessor: "endTime", className: "hidden md:table-cell" },
    ...(role === "admin" ? [{ header: "Actions", accessor: "action" }] : []),
  ];

  const renderRow = (item: EventList) => (
    <tr
      key={item.id}
      className="text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition-colors"
    >
      <td className="py-3.5 pl-3 pr-2 font-medium text-slate-900 dark:text-slate-100">
        {item.title}
      </td>
      <td className="py-3.5 px-2">{item.class?.name || "All Campus"}</td>
      <td className="hidden md:table-cell py-3.5 px-2 tabular-nums">
        {new Intl.DateTimeFormat("en-GB", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        }).format(item.startTime)}
      </td>
      <td className="hidden md:table-cell py-3.5 px-2 font-mono text-xs tabular-nums">
        {item.startTime.toLocaleTimeString("en-GB", {
          hour: "2-digit",
          minute: "2-digit",
          hour12: false,
        })}
      </td>
      <td className="hidden md:table-cell py-3.5 px-2 font-mono text-xs tabular-nums">
        {item.endTime.toLocaleTimeString("en-GB", {
          hour: "2-digit",
          minute: "2-digit",
          hour12: false,
        })}
      </td>
      {role === "admin" && (
        <td className="py-3.5 pl-2 pr-3">
          <div className="flex items-center gap-2">
            <FormContainer table="event" type="update" data={item} />
            <FormContainer table="event" type="delete" id={item.id} />
          </div>
        </td>
      )}
    </tr>
  );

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
    <div className="p-4 lg:p-6">
      <div className="bg-white dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800/80 rounded-2xl p-5 shadow-sm shadow-slate-900/[0.02] dark:shadow-none">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-lg font-semibold tracking-tight text-slate-900 dark:text-slate-100">
              All Events
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
              {count} campus event{count === 1 ? "" : "s"}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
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