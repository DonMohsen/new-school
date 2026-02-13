import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api-client";

export function useMeClass() {
  return useQuery({
    queryKey: ["me", "class"],
    queryFn: () => apiFetch("/api/me/class"),
  });
}
