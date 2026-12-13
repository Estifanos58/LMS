import ExportCsvButton from "@/components/ExportCsvButton";
import FormContainer from "@/components/FormContainer";
import Pagination from "@/components/Pagination";
import Table from "@/components/Table";
import { TableResetFilterButton, TableSortButton } from "@/components/TableControls";
import TableSearch from "@/components/TableSearch";
import prisma from "@/lib/prisma";
import { getAuthSession } from "@/lib/auth";
import { ITEM_PER_PAGE } from "@/lib/settings";
import { Class, Prisma, Subject, Teacher } from "@prisma/client";
import Image from "next/image";
import Link from "next/link";

type TeacherList = Teacher & { subjects: Subject[]; classes: Class[] };

const TeacherListPage = async ({
  searchParams,
}: {
  searchParams: { [key: string]: string | undefined };
}) => {
  const { sessionClaims } = await getAuthSession();
  const role = (sessionClaims?.metadata as { role?: string })?.role;

  const columns = [
    { header: "Teacher", accessor: "info" },
    { header: "Teacher ID", accessor: "teacherId", className: "hidden md:table-cell" },
    { header: "Subjects", accessor: "subjects", className: "hidden md:table-cell" },
    { header: "Classes", accessor: "classes", className: "hidden md:table-cell" },
    { header: "Phone", accessor: "phone", className: "hidden lg:table-cell" },
    { header: "Address", accessor: "address", className: "hidden lg:table-cell" },
    { header: "Actions", accessor: "action" },
  ];

  const renderRow = (item: TeacherList) => (
    <tr
      key={item.id}
      className="text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-50/90 dark:hover:bg-slate-800/45 transition-colors duration-150"
    >
      <td className="py-3 sm:py-3.5 pl-3 sm:pl-3.5 pr-2">
        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
          <Image
            src={item.img || "/noAvatar.png"}
            alt={`${item.name} ${item.surname}`}
            width={36}
            height={36}
            className="w-9 h-9 rounded-full object-cover ring-1 ring-slate-200 dark:ring-slate-700 shrink-0"
          />
          <div className="min-w-0">
            <p className="font-medium text-slate-900 dark:text-slate-100 truncate">
              {item.name} {item.surname}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
              {item.email || "-"}
            </p>
            <p className="md:hidden text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
              {item.subjects.map((subject) => subject.name).join(", ") || "No subjects"}
              {item.classes.length > 0
                ? ` · ${item.classes.map((c) => c.name).join(", ")}`
                : ""}
            </p>
            {item.phone && (
              <p className="lg:hidden text-[11px] text-slate-400 dark:text-slate-500 tabular-nums truncate mt-0.5">
                {item.phone}
              </p>
            )}
          </div>
        </div>
      </td>
      <td className="hidden md:table-cell py-3.5 px-2 font-mono text-xs tabular-nums text-slate-600 dark:text-slate-400">
        {item.username}
      </td>
      <td className="hidden md:table-cell py-3.5 px-2 max-w-[180px] truncate">
        {item.subjects.map((subject) => subject.name).join(", ") || "-"}
      </td>
      <td className="hidden md:table-cell py-3.5 px-2 max-w-[140px] truncate">
        {item.classes.map((classItem) => classItem.name).join(", ") || "-"}
      </td>
      <td className="hidden lg:table-cell py-3.5 px-2 tabular-nums">
        {item.phone || "-"}
      </td>
      <td className="hidden lg:table-cell py-3.5 px-2 max-w-[200px] truncate">
        {item.address || "-"}
      </td>
      <td className="py-3 sm:py-3.5 pl-2 pr-3">
        <div className="flex items-center gap-1.5 sm:gap-2">
          <Link
            href={`/list/teachers/${item.id}`}
            aria-label={`View ${item.name} ${item.surname}`}
            title="View teacher profile"
            className="h-8 w-8 inline-flex items-center justify-center rounded-xl border border-slate-200/85 dark:border-slate-800 bg-white dark:bg-[#0f172a] text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/80 hover:text-slate-900 dark:hover:text-slate-100 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500/40"
          >
            <svg
              className="w-4 h-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
              <circle cx="12" cy="12" r="3" />
            </svg>
          </Link>
          {role === "admin" && (
            <>
              <FormContainer table="teacher" type="update" data={item} />
              <FormContainer table="teacher" type="delete" id={item.id} />
            </>
          )}
        </div>
      </td>
    </tr>
  );

  const { page, sort, ...queryParams } = searchParams;
  const parsedPage = page ? parseInt(page, 10) : 1;
  const p = Number.isFinite(parsedPage) && parsedPage > 0 ? parsedPage : 1;

  const query: Prisma.TeacherWhereInput = {};

  if (queryParams) {
    for (const [key, value] of Object.entries(queryParams)) {
      if (value !== undefined && value !== "") {
        switch (key) {
          case "classId": {
            const classId = parseInt(value, 10);
            if (!Number.isNaN(classId)) {
              query.lessons = { some: { classId } };
            }
            break;
          }
          case "search":
            query.OR = [
              { name: { contains: value, mode: "insensitive" } },
              { surname: { contains: value, mode: "insensitive" } },
              { username: { contains: value, mode: "insensitive" } },
            ];
            break;
          default:
            break;
        }
      }
    }
  }

  const orderBy: Prisma.TeacherOrderByWithRelationInput = {
    name: sort === "desc" ? "desc" : "asc",
  };

  const [data, count] = await prisma.$transaction([
    prisma.teacher.findMany({
      where: query,
      include: { subjects: true, classes: true },
      orderBy,
      take: ITEM_PER_PAGE,
      skip: ITEM_PER_PAGE * (p - 1),
    }),
    prisma.teacher.count({ where: query }),
  ]);

  return (
    <div className="p-3 sm:p-4 lg:p-6">
      <div className="bg-white dark:bg-[#0f172a] border border-slate-200/85 dark:border-slate-800/90 rounded-2xl p-4 sm:p-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-lg font-semibold tracking-tight text-slate-900 dark:text-slate-50">
              All Teachers
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
              {count} faculty member{count === 1 ? "" : "s"}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
            <TableSearch />
            <ExportCsvButton entity="teachers" label="Export CSV" />
            <TableResetFilterButton />
            <TableSortButton />
            {role === "admin" && <FormContainer table="teacher" type="create" />}
          </div>
        </div>
        <Table columns={columns} renderRow={renderRow} data={data} />
        <Pagination page={p} count={count} />
      </div>
    </div>
  );
};

export default TeacherListPage;