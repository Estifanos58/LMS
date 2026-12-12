import ExportCsvButton from "@/components/ExportCsvButton";
import Pagination from "@/components/Pagination";
import Table from "@/components/Table";
import { TableResetFilterButton, TableSortButton } from "@/components/TableControls";
import TableSearch from "@/components/TableSearch";
import { getAuthSession } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { ITEM_PER_PAGE } from "@/lib/settings";
import { Announcement, Class, Prisma } from "@prisma/client";

type MessageNotice = Announcement & { class: Class | null };

const MessagesListPage = async ({
  searchParams,
}: {
  searchParams: { [key: string]: string | undefined };
}) => {
  const { userId, sessionClaims } = await getAuthSession();
  const role = (sessionClaims?.metadata as { role?: string })?.role;
  const currentUserId = userId;

  const columns = [
    { header: "Subject", accessor: "title" },
    { header: "Message", accessor: "description", className: "hidden md:table-cell" },
    { header: "Audience", accessor: "class" },
    { header: "Date", accessor: "date", className: "hidden md:table-cell" },
  ];

  const renderRow = (item: MessageNotice) => (
    <tr
      key={item.id}
      className="text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-50/90 dark:hover:bg-slate-800/45 transition-colors duration-150"
    >
      <td className="py-3.5 pl-3.5 pr-2 font-medium text-slate-900 dark:text-slate-100">
        {item.title}
      </td>
      <td className="hidden md:table-cell py-3.5 px-2 text-slate-600 dark:text-slate-400 max-w-md truncate">
        {item.description}
      </td>
      <td className="py-3.5 px-2">{item.class?.name || "All Campus"}</td>
      <td className="hidden md:table-cell py-3.5 pl-2 pr-3 tabular-nums">
        {new Intl.DateTimeFormat("en-GB", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        }).format(item.date)}
      </td>
    </tr>
  );

  const { page, sort, ...queryParams } = searchParams;
  const parsedPage = page ? parseInt(page, 10) : 1;
  const p = Number.isFinite(parsedPage) && parsedPage > 0 ? parsedPage : 1;

  const query: Prisma.AnnouncementWhereInput = {};

  if (queryParams?.search) {
    query.OR = [
      { title: { contains: queryParams.search, mode: "insensitive" } },
      { description: { contains: queryParams.search, mode: "insensitive" } },
    ];
  }

  const roleConditions = {
    teacher: currentUserId ? { lessons: { some: { teacherId: currentUserId } } } : {},
    student: currentUserId ? { students: { some: { id: currentUserId } } } : {},
    parent: currentUserId ? { students: { some: { parentId: currentUserId } } } : {},
  };

  if (role && role !== "admin") {
    query.AND = [
      {
        OR: [
          { classId: null },
          { class: roleConditions[role as keyof typeof roleConditions] || {} },
        ],
      },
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
    <div className="p-4 lg:p-6">
      <div className="bg-white dark:bg-[#0f172a] border border-slate-200/85 dark:border-slate-800/90 rounded-2xl p-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-lg font-semibold tracking-tight text-slate-900 dark:text-slate-50">
              Campus Messages
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
              {count} campus notice{count === 1 ? "" : "s"}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <TableSearch />
            <ExportCsvButton entity="messages" label="Export CSV" />
            <TableResetFilterButton />
            <TableSortButton />
          </div>
        </div>
        <Table columns={columns} renderRow={renderRow} data={data} />
        <Pagination page={p} count={count} />
      </div>
    </div>
  );
};

export default MessagesListPage;
