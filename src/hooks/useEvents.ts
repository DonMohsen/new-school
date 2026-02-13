import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api-client";

export function useEvents(params: { page?: number; search?: string; limit?: number } = {}) {
  const { page = 1, search, limit } = params;
  const qs = new URLSearchParams();
  qs.set("page", String(page));
  if (search) qs.set("search", search);
  if (limit) qs.set("limit", String(limit));

  return useQuery({
    queryKey: ["events", page, search ?? "", limit ?? ""],
    queryFn: () => apiFetch(`/api/events?${qs.toString()}`),
  });
}
