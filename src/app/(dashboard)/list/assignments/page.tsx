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
    { header: "Class", accessor: "class" },
    { header: "Teacher", accessor: "teacher", className: "hidden md:table-cell" },
    { header: "Due Date", accessor: "dueDate", className: "hidden md:table-cell" },
    ...(canModify ? [{ header: "Actions", accessor: "action" }] : []),
  ];

  const renderRow = (item: AssignmentList) => (
    <tr
      key={item.id}
      className="text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-50/90 dark:hover:bg-slate-800/45 transition-colors duration-150"
    >
      <td className="py-3 sm:py-3.5 pl-3 sm:pl-3.5 pr-2">
        <div className="flex flex-col min-w-0">
          <span className="font-medium text-slate-900 dark:text-slate-100">
            {item.lesson?.subject?.name || item.title}
          </span>
          {item.lesson?.subject?.name && item.title && (
            <span className="text-xs text-slate-500 dark:text-slate-400">
              {item.title}
            </span>
          )}
          <span className="md:hidden text-[11px] text-slate-500 dark:text-slate-400 tabular-nums mt-0.5">
            Due{" "}
            {new Intl.DateTimeFormat("en-GB", {
              day: "2-digit",
              month: "short",
              year: "numeric",
            }).format(item.dueDate)}
            {item.lesson?.teacher
              ? ` · ${item.lesson.teacher.name} ${item.lesson.teacher.surname}`
              : ""}
          </span>
        </div>
      </td>
      <td className="py-3 sm:py-3.5 px-2">{item.lesson?.class?.name || "-"}</td>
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
        <td className="py-3 sm:py-3.5 pl-2 pr-3">
          <div className="flex items-center gap-1.5 sm:gap-2">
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