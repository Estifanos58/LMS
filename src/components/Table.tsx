import { Suspense } from "react";
import AnimatedTableBody from "./AnimatedTableBody";

const Table = ({
  columns,
  renderRow,
  data,
}: {
  columns: { header: string; accessor: string; className?: string }[];
  renderRow: (item: any) => React.ReactNode;
  data: any[];
}) => {
  const rows = data.map((item) => (item ? renderRow(item) : null));
  const rowSignature = data.map((item) => item?.id ?? "").join(",");

  return (
    <table className="w-full mt-4">
      <thead>
        <tr className="text-left text-gray-500 text-sm">
          {columns.map((col) => (
            <th key={col.accessor} className={col.className}>
              {col.header}
            </th>
          ))}
        </tr>
      </thead>
      <Suspense fallback={<tbody className="table-rows-animate">{rows}</tbody>}>
        <AnimatedTableBody rowSignature={rowSignature}>{rows}</AnimatedTableBody>
      </Suspense>
    </table>
  );
};

export default Table;