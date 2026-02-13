"use client";

import { useAttendance } from "@/hooks/useAttendance";

type AttendanceDay = {
  date: string;
  present: boolean;
};

const StudentAttendanceCard = ({ id }: { id: string }) => {
  const { data, isLoading } = useAttendance(id);
  const attendance: AttendanceDay[] = data?.data ?? [];
  const yearStart = new Date(new Date().getFullYear(), 0, 1);
  const filtered = attendance.filter((day) => new Date(day.date) >= yearStart);

  const totalDays = filtered.length;
  const presentDays = filtered.filter((day) => day.present).length;
  const percentage = totalDays ? (presentDays / totalDays) * 100 : 0;
  return (
    <div className="">
      <h1 className="text-xl font-semibold">
        {isLoading ? "-" : `${Math.round(percentage)}%`}
      </h1>
      <span className="text-sm text-gray-400">Attendance</span>
    </div>
  );
};

export default StudentAttendanceCard;
