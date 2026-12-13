import ExportCsvButton from "@/components/ExportCsvButton";
import FormContainer from "@/components/FormContainer";
import Pagination from "@/components/Pagination";
import Table from "@/components/Table";
import { TableResetFilterButton, TableSortButton } from "@/components/TableControls";
import TableSearch from "@/components/TableSearch";
import prisma from "@/lib/prisma";
import { getAuthSession } from "@/lib/auth";
import { ITEM_PER_PAGE } from "@/lib/settings";
import { Class, Grade, Prisma, Teacher } from "@prisma/client";

type ClassList = Class & { supervisor: Teacher | null; grade: Grade | null };

const ClassListPage = async ({
  searchParams,
}: {
  searchParams: { [key: string]: string | undefined };
}) => {
  const { sessionClaims } = await getAuthSession();
  const role = (sessionClaims?.metadata as { role?: string })?.role;

  const columns = [
    { header: "Class Name", accessor: "name" },
    { header: "Capacity", accessor: "capacity", className: "hidden md:table-cell" },
    { header: "Grade", accessor: "grade", className: "hidden md:table-cell" },
    { header: "Supervisor", accessor: "supervisor", className: "hidden md:table-cell" },
    ...(role === "admin" ? [{ header: "Actions", accessor: "action" }] : []),
  ];

  const renderRow = (item: ClassList) => (
    <tr
      key={item.id}
      className="text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-50/90 dark:hover:bg-slate-800/45 transition-colors duration-150"
    >
      <td className="py-3 sm:py-3.5 pl-3 sm:pl-3.5 pr-2">
        <div className="min-w-0">
          <p className="font-medium text-slate-900 dark:text-slate-100">
            {item.name}
          </p>
          <p className="md:hidden text-xs text-slate-500 dark:text-slate-400 tabular-nums truncate mt-0.5">
            Grade {item.grade?.level ?? item.name?.[0] ?? "-"} · Cap {item.capacity}
            {item.supervisor
              ? ` · ${item.supervisor.name} ${item.supervisor.surname}`
              : ""}
          </p>
        </div>
      </td>
      <td className="hidden md:table-cell py-3.5 px-2 tabular-nums">
        {item.capacity}
      </td>
      <td className="hidden md:table-cell py-3.5 px-2 tabular-nums">
        Grade {item.grade?.level ?? item.name?.[0] ?? "-"}
      </td>
      <td className="hidden md:table-cell py-3.5 px-2">
        {item.supervisor ? `${item.supervisor.name} ${item.supervisor.surname}` : "-"}
      </td>
      {role === "admin" && (
        <td className="py-3 sm:py-3.5 pl-2 pr-3">
          <div className="flex items-center gap-1.5 sm:gap-2">
            <FormContainer table="class" type="update" data={item} />
            <FormContainer table="class" type="delete" id={item.id} />
          </div>
        </td>
      )}
    </tr>
  );

  const { page, sort, ...queryParams } = searchParams;
  const parsedPage = page ? parseInt(page, 10) : 1;
  const p = Number.isFinite(parsedPage) && parsedPage > 0 ? parsedPage : 1;

  const query: Prisma.ClassWhereInput = {};

  if (queryParams) {
    for (const [key, value] of Object.entries(queryParams)) {
      if (value !== undefined && value !== "") {
        switch (key) {
          case "supervisorId":
            query.supervisorId = value;
            break;
          case "search":
            query.name = { contains: value, mode: "insensitive" };
            break;
          default:
            break;
        }
      }
    }
  }

  const orderBy: Prisma.ClassOrderByWithRelationInput = {
    name: sort === "desc" ? "desc" : "asc",
  };

  const [data, count] = await prisma.$transaction([
    prisma.class.findMany({
      where: query,
      include: { supervisor: true, grade: true },
      orderBy,
      take: ITEM_PER_PAGE,
      skip: ITEM_PER_PAGE * (p - 1),
    }),
    prisma.class.count({ where: query }),
  ]);

  return (
    <div className="p-3 sm:p-4 lg:p-6">
      <div className="bg-white dark:bg-[#0f172a] border border-slate-200/85 dark:border-slate-800/90 rounded-2xl p-4 sm:p-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-lg font-semibold tracking-tight text-slate-900 dark:text-slate-50">
              All Classes
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
              {count} active section{count === 1 ? "" : "s"}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
            <TableSearch />
            <ExportCsvButton entity="classes" label="Export CSV" />
            <TableResetFilterButton />
            <TableSortButton />
            {role === "admin" && <FormContainer table="class" type="create" />}
          </div>
        </div>
        <Table columns={columns} renderRow={renderRow} data={data} />
        <Pagination page={p} count={count} />
      </div>
    </div>
  );
};

export default ClassListPage;