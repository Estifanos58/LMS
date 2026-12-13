import React from "react";

const Table = ({
  columns,
  renderRow,
  data,
}: {
  columns: { header: string; accessor: string; className?: string }[];
  renderRow: (item: any) => React.ReactNode;
  data: any[];
}) => {
  const validData = (data || []).filter(Boolean);
  const rowSignature = validData
    .map((item, idx) => `${item?.id ?? idx}`)
    .join(",");

  return (
    <div className="w-full mt-4 sm:mt-5 md:overflow-x-auto">
      <table className="block md:table w-full border-collapse text-left">
        <thead className="hidden md:table-header-group">
          <tr className="bg-slate-50/90 dark:bg-[#080c14]/75 border-y border-slate-200/80 dark:border-slate-800/85 text-xs font-medium text-slate-500 dark:text-slate-400">
            {columns.map((col) => (
              <th
                key={col.accessor}
                className={`py-2.5 sm:py-3 px-2 sm:px-2.5 first:pl-3 sm:first:pl-3.5 last:pr-3 sm:last:pr-3.5 font-medium whitespace-nowrap ${
                  col.className || ""
                }`}
              >
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody
          key={rowSignature || "empty"}
          className="table-rows-animate block md:table-row-group space-y-3 md:space-y-0 md:divide-y md:divide-slate-100 dark:md:divide-slate-800/80"
        >
          {validData.length > 0 ? (
            validData.map((item) => renderRow(item))
          ) : (
            <tr className="block md:table-row">
              <td
                colSpan={Math.max(columns.length, 1)}
                className="block md:table-cell py-14 px-4 text-center"
              >
                <div className="mx-auto flex flex-col items-center max-w-xs">
                  <div className="h-10 w-10 rounded-xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/80 flex items-center justify-center text-slate-400 dark:text-slate-500 mb-3">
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
                      <circle cx="11" cy="11" r="8" />
                      <path d="m21 21-4.3-4.3" />
                    </svg>
                  </div>
                  <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
                    No matching records
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    Try adjusting your search query or clearing active filters.
                  </p>
                </div>
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
};

export default Table;