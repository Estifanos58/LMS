import ExportCsvButton from "@/components/ExportCsvButton";
import FormContainer from "@/components/FormContainer";
import Pagination from "@/components/Pagination";
import Table from "@/components/Table";
import { TableResetFilterButton, TableSortButton } from "@/components/TableControls";
import TableSearch from "@/components/TableSearch";
import prisma from "@/lib/prisma";
import { getAuthSession } from "@/lib/auth";
import { ITEM_PER_PAGE } from "@/lib/settings";
import { Parent, Prisma, Student } from "@prisma/client";

type ParentList = Parent & { students: Student[] };

const ParentListPage = async ({
  searchParams,
}: {
  searchParams: { [key: string]: string | undefined };
}) => {
  const { sessionClaims } = await getAuthSession();
  const role = (sessionClaims?.metadata as { role?: string })?.role;

  const columns = [
    { header: "Parent / Guardian", accessor: "info" },
    { header: "Student Names", accessor: "students", className: "hidden md:table-cell" },
    { header: "Phone", accessor: "phone", className: "hidden lg:table-cell" },
    { header: "Address", accessor: "address", className: "hidden lg:table-cell" },
    ...(role === "admin" ? [{ header: "Actions", accessor: "action" }] : []),
  ];

  const renderRow = (item: ParentList) => (
    <tr
      key={item.id}
      className="block md:table-row rounded-2xl md:rounded-none border border-slate-200/85 md:border-0 dark:border-slate-800/90 bg-slate-50/45 md:bg-transparent dark:bg-[#080c14]/60 md:dark:bg-transparent p-3.5 md:p-0 text-sm text-slate-700 dark:text-slate-300 md:hover:bg-slate-50/90 dark:md:hover:bg-slate-800/45 transition-colors duration-150"
    >
      <td className="block md:table-cell p-0 md:py-3.5 md:pl-3.5 md:pr-2">
        <div className="flex flex-col min-w-0">
          <p className="font-medium text-slate-900 dark:text-slate-100 truncate">
            {item.name} {item.surname}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
            {item.email || "-"}
          </p>
        </div>
        <div className="md:hidden grid grid-cols-2 gap-x-3 gap-y-2 mt-3 pt-2.5 border-t border-slate-200/70 dark:border-slate-800/80 text-xs">
          <div className="col-span-2 min-w-0">
            <span className="block text-[11px] font-medium text-slate-400 dark:text-slate-500">
              Students
            </span>
            <span className="text-slate-700 dark:text-slate-200 break-words block">
              {item.students.map((student) => `${student.name} ${student.surname}`).join(", ") || "-"}
            </span>
          </div>
          <div className="min-w-0">
            <span className="block text-[11px] font-medium text-slate-400 dark:text-slate-500">
              Phone
            </span>
            <span className="tabular-nums text-slate-700 dark:text-slate-200 truncate block">
              {item.phone || "-"}
            </span>
          </div>
          <div className="min-w-0">
            <span className="block text-[11px] font-medium text-slate-400 dark:text-slate-500">
              Address
            </span>
            <span className="text-slate-700 dark:text-slate-200 truncate block">
              {item.address || "-"}
            </span>
          </div>
        </div>
      </td>
      <td className="hidden md:table-cell py-3.5 px-2 max-w-[220px] truncate">
        {item.students.map((student) => `${student.name} ${student.surname}`).join(", ") || "-"}
      </td>
      <td className="hidden lg:table-cell py-3.5 px-2 tabular-nums">
        {item.phone || "-"}
      </td>
      <td className="hidden lg:table-cell py-3.5 px-2 max-w-[220px] truncate">
        {item.address || "-"}
      </td>
      {role === "admin" && (
        <td className="block md:table-cell mt-3 pt-2.5 border-t border-slate-200/70 dark:border-slate-800/80 md:mt-0 md:pt-3.5 md:border-t-0 md:py-3.5 md:pl-2 md:pr-3">
          <div className="flex items-center justify-end md:justify-start gap-2">
            <FormContainer table="parent" type="update" data={item} />
            <FormContainer table="parent" type="delete" id={item.id} />
          </div>
        </td>
      )}
    </tr>
  );

  const { page, sort, ...queryParams } = searchParams;
  const parsedPage = page ? parseInt(page, 10) : 1;
  const p = Number.isFinite(parsedPage) && parsedPage > 0 ? parsedPage : 1;

  const query: Prisma.ParentWhereInput = {};

  if (queryParams) {
    for (const [key, value] of Object.entries(queryParams)) {
      if (value !== undefined && value !== "") {
        switch (key) {
          case "search":
            query.OR = [
              { name: { contains: value, mode: "insensitive" } },
              { surname: { contains: value, mode: "insensitive" } },
            ];
            break;
          default:
            break;
        }
      }
    }
  }

  const orderBy: Prisma.ParentOrderByWithRelationInput = {
    name: sort === "desc" ? "desc" : "asc",
  };

  const [data, count] = await prisma.$transaction([
    prisma.parent.findMany({
      where: query,
      include: { students: true },
      orderBy,
      take: ITEM_PER_PAGE,
      skip: ITEM_PER_PAGE * (p - 1),
    }),
    prisma.parent.count({ where: query }),
  ]);

  return (
    <div className="p-3 sm:p-4 lg:p-6">
      <div className="bg-white dark:bg-[#0f172a] border border-slate-200/85 dark:border-slate-800/90 rounded-2xl p-4 sm:p-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-lg font-semibold tracking-tight text-slate-900 dark:text-slate-50">
              All Parents
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
              {count} registered guardian{count === 1 ? "" : "s"}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
            <TableSearch />
            <ExportCsvButton entity="parents" label="Export CSV" />
            <TableResetFilterButton />
            <TableSortButton />
            {role === "admin" && <FormContainer table="parent" type="create" />}
          </div>
        </div>
        <Table columns={columns} renderRow={renderRow} data={data} />
        <Pagination page={p} count={count} />
      </div>
    </div>
  );
};

export default ParentListPage;