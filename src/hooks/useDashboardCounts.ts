import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api-client";

export function useDashboardCounts() {
  return useQuery({
    queryKey: ["dashboard", "counts"],
    queryFn: () => apiFetch("/api/dashboard/counts"),
  });
}
