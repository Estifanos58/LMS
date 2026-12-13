import ExportCsvButton from "@/components/ExportCsvButton";
import FormContainer from "@/components/FormContainer";
import Pagination from "@/components/Pagination";
import Table from "@/components/Table";
import { TableResetFilterButton, TableSortButton } from "@/components/TableControls";
import TableSearch from "@/components/TableSearch";
import prisma from "@/lib/prisma";
import { getAuthSession } from "@/lib/auth";
import { ITEM_PER_PAGE } from "@/lib/settings";
import { Announcement, Class, Prisma } from "@prisma/client";

type AnnouncementList = Announcement & { class: Class | null };

const AnnouncementListPage = async ({
  searchParams,
}: {
  searchParams: { [key: string]: string | undefined };
}) => {
  const { userId, sessionClaims } = await getAuthSession();
  const role = (sessionClaims?.metadata as { role?: string })?.role;
  const currentUserId = userId;

  const columns = [
    { header: "Title", accessor: "title" },
    { header: "Audience", accessor: "class", className: "hidden sm:table-cell" },
    { header: "Date", accessor: "date", className: "hidden md:table-cell" },
    ...(role === "admin" ? [{ header: "Actions", accessor: "action" }] : []),
  ];

  const renderRow = (item: AnnouncementList) => {
    const formattedDate = new Intl.DateTimeFormat("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }).format(item.date);
    const audience = item.class?.name || "All Campus";

    return (
      <tr
        key={item.id}
        className="text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-50/90 dark:hover:bg-slate-800/45 transition-colors duration-150"
      >
        <td className="py-3 sm:py-3.5 pl-3 sm:pl-3.5 pr-2">
          <div className="flex flex-col min-w-0">
            <span className="font-medium text-slate-900 dark:text-slate-100">
              {item.title}
            </span>
            <p className="md:hidden text-[11px] text-slate-500 dark:text-slate-400 tabular-nums mt-0.5">
              {formattedDate}
              <span className="sm:hidden"> · {audience}</span>
            </p>
          </div>
        </td>
        <td className="hidden sm:table-cell py-3.5 px-2">{audience}</td>
        <td className="hidden md:table-cell py-3.5 px-2 tabular-nums">
          {formattedDate}
        </td>
        {role === "admin" && (
          <td className="py-3 sm:py-3.5 pl-2 pr-3">
            <div className="flex items-center gap-1.5 sm:gap-2">
              <FormContainer table="announcement" type="update" data={item} />
              <FormContainer table="announcement" type="delete" id={item.id} />
            </div>
          </td>
        )}
      </tr>
    );
  };

  const { page, sort, ...queryParams } = searchParams;
  const parsedPage = page ? parseInt(page, 10) : 1;
  const p = Number.isFinite(parsedPage) && parsedPage > 0 ? parsedPage : 1;

  const query: Prisma.AnnouncementWhereInput = {};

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

  const orderBy: Prisma.AnnouncementOrderByWithRelationInput = {
    date: sort === "asc" ? "asc" : "desc",
  };

  const [data, count] = await prisma.$transaction([
    prisma.announcement.findMany({
      where: query,
      include: { class: true },
      orderBy,
      take: ITEM_PER_PAGE,
      skip: ITEM_PER_PAGE * (p - 1),
    }),
    prisma.announcement.count({ where: query }),
  ]);

  return (
    <div className="p-3 sm:p-4 lg:p-6">
      <div className="bg-white dark:bg-[#0f172a] border border-slate-200/85 dark:border-slate-800/90 rounded-2xl p-4 sm:p-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-lg font-semibold tracking-tight text-slate-900 dark:text-slate-50">
              All Announcements
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
              {count} posted announcement{count === 1 ? "" : "s"}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
            <TableSearch />
            <ExportCsvButton entity="announcements" label="Export CSV" />
            <TableResetFilterButton />
            <TableSortButton />
            {role === "admin" && (
              <FormContainer table="announcement" type="create" />
            )}
          </div>
        </div>
        <Table columns={columns} renderRow={renderRow} data={data} />
        <Pagination page={p} count={count} />
      </div>
    </div>
  );
};

export default AnnouncementListPage;