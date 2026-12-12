import prisma from "@/lib/prisma";

const StudentAttendanceCard = async ({ id }: { id: string }) => {
  const attendance = await prisma.attendance.findMany({
    where: {
      studentId: id,
      date: {
        gte: new Date(new Date().getFullYear(), 0, 1),
      },
    },
  });

  const totalDays = attendance.length;
  const presentDays = attendance.filter((day) => day.present).length;
  const percentage = totalDays > 0 ? Math.round((presentDays / totalDays) * 100) : null;
  return (
    <div>
      <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
        {percentage ?? "-"}%
      </h2>
      <span className="text-xs text-slate-500 dark:text-slate-400">Attendance</span>
    </div>
  );
};

export default StudentAttendanceCard;