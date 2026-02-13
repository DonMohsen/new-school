import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api-client";

export function useAnnouncements(params: { page?: number; search?: string; limit?: number } = {}) {
  const { page = 1, search, limit } = params;
  const qs = new URLSearchParams();
  qs.set("page", String(page));
  if (search) qs.set("search", search);
  if (limit) qs.set("limit", String(limit));

  return useQuery({
    queryKey: ["announcements", page, search ?? "", limit ?? ""],
    queryFn: () => apiFetch(`/api/announcements?${qs.toString()}`),
  });
}
