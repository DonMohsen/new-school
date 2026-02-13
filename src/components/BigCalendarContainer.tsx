"use client";

import BigCalendar from "./BigCalender";
import { adjustScheduleToCurrentWeek } from "@/lib/utils";
import { useCalendar } from "@/hooks/useCalendar";

const BigCalendarContainer = ({
  type,
  id,
}: {
  type: "teacherId" | "classId";
  id: string | number;
}) => {
  const { data: res, isLoading } = useCalendar(type, id);

  const data = (res?.data || []).map((lesson: any) => ({
    title: lesson.name,
    start: new Date(lesson.startTime),
    end: new Date(lesson.endTime),
  }));

  const schedule = adjustScheduleToCurrentWeek(data);

  return (
    <div className="">
      {isLoading ? <div className="p-4 text-sm text-gray-500">Loading...</div> : <BigCalendar data={schedule} />}
    </div>
  );
};

export default BigCalendarContainer;
