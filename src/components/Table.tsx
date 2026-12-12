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
    <div className="w-full overflow-x-auto">
      <table className="w-full mt-5 border-collapse text-left">
        <thead>
          <tr className="border-b border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-500 dark:text-slate-400">
            {columns.map((col) => (
              <th
                key={col.accessor}
                className={`py-3 px-2 first:pl-3 last:pr-3 font-medium whitespace-nowrap ${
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
          className="table-rows-animate divide-y divide-slate-100 dark:divide-slate-800/80"
        >
          {validData.length > 0 ? (
            validData.map((item) => renderRow(item))
          ) : (
            <tr>
              <td
                colSpan={Math.max(columns.length, 1)}
                className="py-12 text-center text-sm text-slate-500 dark:text-slate-400"
              >
                No records found matching your current filter.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
};

export default Table;