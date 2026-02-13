"use client";

import { useEvents } from "@/hooks/useEvents";

const EventList = ({ dateParam }: { dateParam: string | undefined }) => {
  const { data: res, isLoading } = useEvents({ limit: 50 });
  const date = dateParam ? new Date(dateParam) : new Date();
  const start = new Date(date.setHours(0, 0, 0, 0));
  const end = new Date(date.setHours(23, 59, 59, 999));
  const data = (res?.data || []).filter((event: any) => {
    const t = new Date(event.startTime);
    return t >= start && t <= end;
  });

  if (isLoading) {
    return <div className="text-sm text-gray-500">Loading...</div>;
  }

  return data.map((event: any) => (
    <div
      className="p-5 rounded-md border-2 border-gray-100 border-t-4 odd:border-t-lamaSky even:border-t-lamaPurple"
      key={event.id}
    >
      <div className="flex items-center justify-between">
        <h1 className="font-semibold text-gray-600">{event.title}</h1>
        <span className="text-gray-300 text-xs">
          {new Date(event.startTime).toLocaleTimeString("en-UK", {
            hour: "2-digit",
            minute: "2-digit",
            hour12: false,
          })}
        </span>
      </div>
      <p className="mt-2 text-gray-400 text-sm">{event.description}</p>
    </div>
  ));
};

export default EventList;
