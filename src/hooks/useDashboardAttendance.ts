import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api-client";

export function useDashboardAttendance() {
  return useQuery({
    queryKey: ["dashboard", "attendance"],
    queryFn: () => apiFetch("/api/dashboard/attendance"),
  });
}
