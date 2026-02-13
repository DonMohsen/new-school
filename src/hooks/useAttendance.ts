import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api-client";

export function useAttendance(studentId?: string) {
  return useQuery({
    queryKey: ["attendance", studentId ?? ""],
    queryFn: () => apiFetch(`/api/attendance?studentId=${studentId}`),
    enabled: !!studentId,
  });
}
