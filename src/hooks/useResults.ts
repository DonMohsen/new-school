import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api-client";

export function useResults(params: { page: number; studentId?: string; search?: string }) {
  const { page, studentId, search } = params;
  const qs = new URLSearchParams();
  qs.set("page", String(page));
  if (studentId) qs.set("studentId", studentId);
  if (search) qs.set("search", search);

  return useQuery({
    queryKey: ["results", page, studentId ?? "", search ?? ""],
    queryFn: () => apiFetch(`/api/results?${qs.toString()}`),
  });
}
