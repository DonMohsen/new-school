import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api-client";

export function useMeStudents() {
  return useQuery({
    queryKey: ["me", "students"],
    queryFn: () => apiFetch("/api/me/students"),
  });
}
