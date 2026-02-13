import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api-client";

export function useParents(params: { page: number; search?: string }) {
  const { page, search } = params;
  const qs = new URLSearchParams();
  qs.set("page", String(page));
  if (search) qs.set("search", search);

  return useQuery({
    queryKey: ["parents", page, search ?? ""],
    queryFn: () => apiFetch(`/api/parents?${qs.toString()}`),
  });
}
