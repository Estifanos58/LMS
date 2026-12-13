import ExportCsvButton from "@/components/ExportCsvButton";
import FormContainer from "@/components/FormContainer";
import Pagination from "@/components/Pagination";
import Table from "@/components/Table";
import { TableResetFilterButton, TableSortButton } from "@/components/TableControls";
import TableSearch from "@/components/TableSearch";
import prisma from "@/lib/prisma";
import { getAuthSession } from "@/lib/auth";
import { ITEM_PER_PAGE } from "@/lib/settings";
import { Assignment, Prisma } from "@prisma/client";

type AssignmentList = Assignment & {
  lesson: {
    subject: { name: string } | null;
    class: { name: string } | null;
    teacher: { name: string; surname: string } | null;
  } | null;
};

const AssignmentListPage = async ({
  searchParams,
}: {
  searchParams: { [key: string]: string | undefined };
}) => {
  const { userId, sessionClaims } = await getAuthSession();
  const role = (sessionClaims?.metadata as { role?: string })?.role;
  const currentUserId = userId;

  const canModify = role === "admin" || role === "teacher";

  const columns = [
    { header: "Subject / Assignment", accessor: "name" },
    { header: "Class", accessor: "class", className: "hidden md:table-cell" },
    { header: "Teacher", accessor: "teacher", className: "hidden md:table-cell" },
    { header: "Due Date", accessor: "dueDate", className: "hidden md:table-cell" },
    ...(canModify ? [{ header: "Actions", accessor: "action" }] : []),
  ];

  const renderRow = (item: AssignmentList) => (
    <tr
      key={item.id}
      className="block md:table-row rounded-2xl md:rounded-none border border-slate-200/85 md:border-0 dark:border-slate-800/90 bg-slate-50/45 md:bg-transparent dark:bg-[#080c14]/60 md:dark:bg-transparent p-3.5 md:p-0 text-sm text-slate-700 dark:text-slate-300 md:hover:bg-slate-50/90 dark:md:hover:bg-slate-800/45 transition-colors duration-150"
    >
      <td className="block md:table-cell p-0 md:py-3.5 md:pl-3.5 md:pr-2">
        <div className="flex flex-col min-w-0">
          <span className="font-medium text-slate-900 dark:text-slate-100">
            {item.lesson?.subject?.name || item.title}
          </span>
          {item.lesson?.subject?.name && item.title && (
            <span className="text-xs text-slate-500 dark:text-slate-400">
              {item.title}
            </span>
          )}
        </div>
        <div className="md:hidden grid grid-cols-3 gap-x-2.5 gap-y-2 mt-3 pt-2.5 border-t border-slate-200/70 dark:border-slate-800/80 text-xs">
          <div className="min-w-0">
            <span className="block text-[11px] font-medium text-slate-400 dark:text-slate-500">
              Class
            </span>
            <span className="text-slate-700 dark:text-slate-200 truncate block">
              {item.lesson?.class?.name || "-"}
            </span>
          </div>
          <div className="min-w-0">
            <span className="block text-[11px] font-medium text-slate-400 dark:text-slate-500">
              Due Date
            </span>
            <span className="tabular-nums text-slate-700 dark:text-slate-200 truncate block">
              {new Intl.DateTimeFormat("en-GB", {
                day: "2-digit",
                month: "short",
                year: "numeric",
              }).format(item.dueDate)}
            </span>
          </div>
          <div className="min-w-0">
            <span className="block text-[11px] font-medium text-slate-400 dark:text-slate-500">
              Teacher
            </span>
            <span className="text-slate-700 dark:text-slate-200 truncate block">
              {item.lesson?.teacher
                ? `${item.lesson.teacher.name} ${item.lesson.teacher.surname}`
                : "-"}
            </span>
          </div>
        </div>
      </td>
      <td className="hidden md:table-cell py-3.5 px-2">{item.lesson?.class?.name || "-"}</td>
      <td className="hidden md:table-cell py-3.5 px-2">
        {item.lesson?.teacher
          ? `${item.lesson.teacher.name} ${item.lesson.teacher.surname}`
          : "-"}
      </td>
      <td className="hidden md:table-cell py-3.5 px-2 tabular-nums">
        {new Intl.DateTimeFormat("en-GB", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        }).format(item.dueDate)}
      </td>
      {canModify && (
        <td className="block md:table-cell mt-3 pt-2.5 border-t border-slate-200/70 dark:border-slate-800/80 md:mt-0 md:pt-3.5 md:border-t-0 md:py-3.5 md:pl-2 md:pr-3">
          <div className="flex items-center justify-end md:justify-start gap-2">
            <FormContainer table="assignment" type="update" data={item} />
            <FormContainer table="assignment" type="delete" id={item.id} />
          </div>
        </td>
      )}
    </tr>
  );

  const { page, sort, ...queryParams } = searchParams;
  const parsedPage = page ? parseInt(page, 10) : 1;
  const p = Number.isFinite(parsedPage) && parsedPage > 0 ? parsedPage : 1;

  const query: Prisma.AssignmentWhereInput = {};
  const lessonFilter: Prisma.LessonWhereInput = {};

  if (queryParams) {
    for (const [key, value] of Object.entries(queryParams)) {
      if (value !== undefined && value !== "") {
        switch (key) {
          case "classId": {
            const classId = parseInt(value, 10);
            if (!Number.isNaN(classId)) {
              lessonFilter.classId = classId;
            }
            break;
          }
          case "teacherId":
            lessonFilter.teacherId = value;
            break;
          case "search":
            lessonFilter.subject = {
              name: { contains: value, mode: "insensitive" },
            };
            break;
          default:
            break;
        }
      }
    }
  }

  switch (role) {
    case "admin":
      break;
    case "teacher":
      if (currentUserId) lessonFilter.teacherId = currentUserId;
      break;
    case "student":
      if (currentUserId) {
        lessonFilter.class = { students: { some: { id: currentUserId } } };
      }
      break;
    case "parent":
      if (currentUserId) {
        lessonFilter.class = { students: { some: { parentId: currentUserId } } };
      }
      break;
    default:
      break;
  }

  if (Object.keys(lessonFilter).length > 0) {
    query.lesson = lessonFilter;
  }

  const orderBy: Prisma.AssignmentOrderByWithRelationInput = {
    dueDate: sort === "desc" ? "desc" : "asc",
  };

  const [data, count] = await prisma.$transaction([
    prisma.assignment.findMany({
      where: query,
      include: {
        lesson: {
          select: {
            subject: { select: { name: true } },
            teacher: { select: { name: true, surname: true } },
            class: { select: { name: true } },
          },
        },
      },
      orderBy,
      take: ITEM_PER_PAGE,
      skip: ITEM_PER_PAGE * (p - 1),
    }),
    prisma.assignment.count({ where: query }),
  ]);

  return (
    <div className="p-3 sm:p-4 lg:p-6">
      <div className="bg-white dark:bg-[#0f172a] border border-slate-200/85 dark:border-slate-800/90 rounded-2xl p-4 sm:p-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-lg font-semibold tracking-tight text-slate-900 dark:text-slate-50">
              All Assignments
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
              {count} coursework assignment{count === 1 ? "" : "s"}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
            <TableSearch />
            <ExportCsvButton entity="assignments" label="Export CSV" />
            <TableResetFilterButton />
            <TableSortButton />
            {canModify && <FormContainer table="assignment" type="create" />}
          </div>
        </div>
        <Table columns={columns} renderRow={renderRow} data={data} />
        <Pagination page={p} count={count} />
      </div>
    </div>
  );
};

export default AssignmentListPage;