import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api-client";

export function useCalendar(type: "teacherId" | "classId", id?: string | number) {
  return useQuery({
    queryKey: ["calendar", type, id ?? ""],
    queryFn: () => apiFetch(`/api/calendar?type=${type}&id=${id}`),
    enabled: !!id,
  });
}
