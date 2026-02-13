import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api-client";

type ClassesResponse = {
  data: Array<any>;
  count: number;
};

export function useClasses(params: {
  page: number;
  supervisorId?: string;
  search?: string;
}) {
  const { page, supervisorId, search } = params;
  const qs = new URLSearchParams();
  qs.set("page", String(page));
  if (supervisorId) qs.set("supervisorId", supervisorId);
  if (search) qs.set("search", search);

  return useQuery({
    queryKey: ["classes", page, supervisorId ?? "", search ?? ""],
    queryFn: () => apiFetch<ClassesResponse>(`/api/classes?${qs.toString()}`),
  });
}
