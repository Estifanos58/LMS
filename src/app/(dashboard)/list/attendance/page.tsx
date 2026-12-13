import ExportCsvButton from "@/components/ExportCsvButton";
import FormContainer from "@/components/FormContainer";
import Pagination from "@/components/Pagination";
import Table from "@/components/Table";
import { TableResetFilterButton, TableSortButton } from "@/components/TableControls";
import TableSearch from "@/components/TableSearch";
import { getAuthSession } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { ITEM_PER_PAGE } from "@/lib/settings";
import { Attendance, Prisma } from "@prisma/client";

type AttendanceList = Attendance & {
  student: { name: string; surname: string } | null;
  lesson: {
    name: string;
    class: { name: string } | null;
    subject: { name: string } | null;
  } | null;
};

const AttendanceListPage = async ({
  searchParams,
}: {
  searchParams: { [key: string]: string | undefined };
}) => {
  const { userId, sessionClaims } = await getAuthSession();
  const role = (sessionClaims?.metadata as { role?: string })?.role;
  const currentUserId = userId;
  const canModify = role === "admin" || role === "teacher";

  const columns = [
    { header: "Student", accessor: "student" },
    { header: "Lesson", accessor: "lesson", className: "hidden sm:table-cell" },
    { header: "Class", accessor: "class", className: "hidden md:table-cell" },
    { header: "Date", accessor: "date", className: "hidden md:table-cell" },
    { header: "Status", accessor: "status" },
    ...(canModify ? [{ header: "Actions", accessor: "action" }] : []),
  ];

  const renderRow = (item: AttendanceList) => {
    const formattedDate = new Intl.DateTimeFormat("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }).format(item.date);

    return (
      <tr
        key={item.id}
        className="text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-50/90 dark:hover:bg-slate-800/45 transition-colors duration-150"
      >
        <td className="py-3 sm:py-3.5 pl-3 sm:pl-3.5 pr-2">
          <div className="flex flex-col min-w-0">
            <span className="font-medium text-slate-900 dark:text-slate-100">
              {item.student ? `${item.student.name} ${item.student.surname}` : "-"}
            </span>
            <p className="sm:hidden text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
              {item.lesson?.subject?.name || item.lesson?.name || "-"}
            </p>
            <p className="md:hidden text-[11px] text-slate-400 dark:text-slate-500 tabular-nums mt-0.5">
              {item.lesson?.class?.name ? `Class ${item.lesson.class.name} · ` : ""}
              {formattedDate}
            </p>
          </div>
        </td>
        <td className="hidden sm:table-cell py-3.5 px-2">
          {item.lesson?.subject?.name || item.lesson?.name || "-"}
        </td>
        <td className="hidden md:table-cell py-3.5 px-2">
          {item.lesson?.class?.name || "-"}
        </td>
        <td className="hidden md:table-cell py-3.5 px-2 tabular-nums">
          {formattedDate}
        </td>
        <td className="py-3 sm:py-3.5 px-2 whitespace-nowrap">
          <span
            className={`inline-flex items-center gap-1.5 text-xs font-medium ${
              item.present
                ? "text-emerald-700 dark:text-emerald-400"
                : "text-rose-700 dark:text-rose-400"
            }`}
          >
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                item.present ? "bg-emerald-500" : "bg-rose-500"
              }`}
              aria-hidden="true"
            />
            {item.present ? "Present" : "Absent"}
          </span>
        </td>
        {canModify && (
          <td className="py-3 sm:py-3.5 pl-2 pr-3">
            <div className="flex items-center gap-1.5 sm:gap-2">
              <FormContainer table="attendance" type="update" data={item} />
              <FormContainer table="attendance" type="delete" id={item.id} />
            </div>
          </td>
        )}
      </tr>
    );
  };

  const { page, sort, ...queryParams } = searchParams;
  const parsedPage = page ? parseInt(page, 10) : 1;
  const p = Number.isFinite(parsedPage) && parsedPage > 0 ? parsedPage : 1;

  const andConditions: Prisma.AttendanceWhereInput[] = [];

  if (queryParams) {
    for (const [key, value] of Object.entries(queryParams)) {
      if (value !== undefined && value !== "") {
        switch (key) {
          case "search":
            andConditions.push({
              OR: [
                { student: { name: { contains: value, mode: "insensitive" } } },
                { student: { surname: { contains: value, mode: "insensitive" } } },
                { lesson: { name: { contains: value, mode: "insensitive" } } },
              ],
            });
            break;
          default:
            break;
        }
      }
    }
  }

  switch (role) {
    case "teacher":
      if (currentUserId) {
        andConditions.push({ lesson: { teacherId: currentUserId } });
      }
      break;
    case "student":
      if (currentUserId) {
        andConditions.push({ studentId: currentUserId });
      }
      break;
    case "parent":
      if (currentUserId) {
        andConditions.push({ student: { parentId: currentUserId } });
      }
      break;
    default:
      break;
  }

  const query: Prisma.AttendanceWhereInput =
    andConditions.length > 0 ? { AND: andConditions } : {};

  const orderBy: Prisma.AttendanceOrderByWithRelationInput = {
    date: sort === "asc" ? "asc" : "desc",
  };

  const [data, count] = await prisma.$transaction([
    prisma.attendance.findMany({
      where: query,
      include: {
        student: { select: { name: true, surname: true } },
        lesson: {
          select: {
            name: true,
            class: { select: { name: true } },
            subject: { select: { name: true } },
          },
        },
      },
      orderBy,
      take: ITEM_PER_PAGE,
      skip: ITEM_PER_PAGE * (p - 1),
    }),
    prisma.attendance.count({ where: query }),
  ]);

  return (
    <div className="p-3 sm:p-4 lg:p-6">
      <div className="bg-white dark:bg-[#0f172a] border border-slate-200/85 dark:border-slate-800/90 rounded-2xl p-4 sm:p-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-lg font-semibold tracking-tight text-slate-900 dark:text-slate-50">
              All Attendance
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
              {count} attendance log entr{count === 1 ? "y" : "ies"}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
            <TableSearch />
            <ExportCsvButton entity="attendance" label="Export CSV" />
            <TableResetFilterButton />
            <TableSortButton />
            {canModify && <FormContainer table="attendance" type="create" />}
          </div>
        </div>
        <Table columns={columns} renderRow={renderRow} data={data} />
        <Pagination page={p} count={count} />
      </div>
    </div>
  );
};

export default AttendanceListPage;
