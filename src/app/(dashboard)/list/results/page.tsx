import ExportCsvButton from "@/components/ExportCsvButton";
import FormContainer from "@/components/FormContainer";
import Pagination from "@/components/Pagination";
import Table from "@/components/Table";
import { TableResetFilterButton, TableSortButton } from "@/components/TableControls";
import TableSearch from "@/components/TableSearch";
import prisma from "@/lib/prisma";
import { getAuthSession } from "@/lib/auth";
import { ITEM_PER_PAGE } from "@/lib/settings";
import { Prisma } from "@prisma/client";

type ResultList = {
  id: number;
  title: string;
  studentId: string;
  examId: number | null;
  assignmentId: number | null;
  studentName: string;
  studentSurname: string;
  teacherName: string;
  teacherSurname: string;
  score: number;
  className: string;
  startTime: Date | null;
};

const ResultListPage = async ({
  searchParams,
}: {
  searchParams: { [key: string]: string | undefined };
}) => {
  const { userId, sessionClaims } = await getAuthSession();
  const role = (sessionClaims?.metadata as { role?: string })?.role;
  const currentUserId = userId;

  const canModify = role === "admin" || role === "teacher";

  const columns = [
    { header: "Assessment", accessor: "title" },
    { header: "Student", accessor: "student", className: "hidden sm:table-cell" },
    { header: "Score", accessor: "score", className: "whitespace-nowrap" },
    { header: "Teacher", accessor: "teacher", className: "hidden md:table-cell" },
    { header: "Class", accessor: "class", className: "hidden md:table-cell" },
    { header: "Date", accessor: "date", className: "hidden md:table-cell" },
    ...(canModify ? [{ header: "Actions", accessor: "action" }] : []),
  ];

  const renderRow = (item: ResultList) => {
    const formattedDate = item.startTime
      ? new Intl.DateTimeFormat("en-GB", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        }).format(item.startTime)
      : "-";
    const teacherName =
      item.teacherName || item.teacherSurname
        ? `${item.teacherName} ${item.teacherSurname}`.trim()
        : "";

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
            <p className="sm:hidden text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
              {item.studentName} {item.studentSurname}
            </p>
            <p className="md:hidden text-[11px] text-slate-400 dark:text-slate-500 tabular-nums mt-0.5">
              {item.className !== "-" ? `${item.className} · ` : ""}
              {formattedDate}
              {teacherName ? ` · ${teacherName}` : ""}
            </p>
          </div>
        </td>
        <td className="hidden sm:table-cell py-3.5 px-2">
          {item.studentName} {item.studentSurname}
        </td>
        <td className="py-3 sm:py-3.5 px-2 font-mono tabular-nums font-medium text-slate-900 dark:text-slate-100 whitespace-nowrap">
          {item.score}%
        </td>
        <td className="hidden md:table-cell py-3.5 px-2">
          {teacherName || "-"}
        </td>
        <td className="hidden md:table-cell py-3.5 px-2">{item.className}</td>
        <td className="hidden md:table-cell py-3.5 px-2 tabular-nums">
          {formattedDate}
        </td>
        {canModify && (
          <td className="py-3 sm:py-3.5 pl-2 pr-3">
            <div className="flex items-center gap-1.5 sm:gap-2">
              <FormContainer table="result" type="update" data={item} />
              <FormContainer table="result" type="delete" id={item.id} />
            </div>
          </td>
        )}
      </tr>
    );
  };

  const { page, sort, ...queryParams } = searchParams;
  const parsedPage = page ? parseInt(page, 10) : 1;
  const p = Number.isFinite(parsedPage) && parsedPage > 0 ? parsedPage : 1;

  const andConditions: Prisma.ResultWhereInput[] = [];

  if (queryParams) {
    for (const [key, value] of Object.entries(queryParams)) {
      if (value !== undefined && value !== "") {
        switch (key) {
          case "studentId":
            andConditions.push({ studentId: value });
            break;
          case "search":
            andConditions.push({
              OR: [
                { exam: { title: { contains: value, mode: "insensitive" } } },
                { assignment: { title: { contains: value, mode: "insensitive" } } },
                { student: { name: { contains: value, mode: "insensitive" } } },
                { student: { surname: { contains: value, mode: "insensitive" } } },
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
    case "admin":
      break;
    case "teacher":
      if (currentUserId) {
        andConditions.push({
          OR: [
            { exam: { lesson: { teacherId: currentUserId } } },
            { assignment: { lesson: { teacherId: currentUserId } } },
          ],
        });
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

  const query: Prisma.ResultWhereInput =
    andConditions.length > 0 ? { AND: andConditions } : {};

  const orderBy: Prisma.ResultOrderByWithRelationInput = {
    score: sort === "desc" ? "desc" : "asc",
  };

  const [dataRes, count] = await prisma.$transaction([
    prisma.result.findMany({
      where: query,
      include: {
        student: { select: { name: true, surname: true } },
        exam: {
          include: {
            lesson: {
              select: {
                class: { select: { name: true } },
                teacher: { select: { name: true, surname: true } },
              },
            },
          },
        },
        assignment: {
          include: {
            lesson: {
              select: {
                class: { select: { name: true } },
                teacher: { select: { name: true, surname: true } },
              },
            },
          },
        },
      },
      orderBy,
      take: ITEM_PER_PAGE,
      skip: ITEM_PER_PAGE * (p - 1),
    }),
    prisma.result.count({ where: query }),
  ]);

  const data: ResultList[] = dataRes.flatMap((item) => {
    const assessment = item.exam || item.assignment;
    if (!assessment) return [];

    const isExam = "startTime" in assessment;

    return [
      {
        id: item.id,
        title: assessment.title,
        studentId: item.studentId,
        examId: item.examId,
        assignmentId: item.assignmentId,
        studentName: item.student.name,
        studentSurname: item.student.surname,
        teacherName: assessment.lesson?.teacher?.name || "",
        teacherSurname: assessment.lesson?.teacher?.surname || "",
        score: item.score,
        className: assessment.lesson?.class?.name || "-",
        startTime: isExam ? assessment.startTime : assessment.startDate,
      },
    ];
  });

  return (
    <div className="p-3 sm:p-4 lg:p-6">
      <div className="bg-white dark:bg-[#0f172a] border border-slate-200/85 dark:border-slate-800/90 rounded-2xl p-4 sm:p-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-lg font-semibold tracking-tight text-slate-900 dark:text-slate-50">
              All Results
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
              {count} recorded assessment{count === 1 ? "" : "s"}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
            <TableSearch />
            <ExportCsvButton entity="results" label="Export CSV" />
            <TableResetFilterButton />
            <TableSortButton />
            {canModify && <FormContainer table="result" type="create" />}
          </div>
        </div>
        <Table columns={columns} renderRow={renderRow} data={data} />
        <Pagination page={p} count={count} />
      </div>
    </div>
  );
};

export default ResultListPage;