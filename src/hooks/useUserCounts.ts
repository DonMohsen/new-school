import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api-client";

export function useUserCounts() {
  return useQuery({
    queryKey: ["dashboard", "user-counts"],
    queryFn: () => apiFetch("/api/dashboard/user-counts"),
  });
}
