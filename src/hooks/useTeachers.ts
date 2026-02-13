import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api-client";

type TeachersResponse = {
  data: Array<any>;
  count: number;
};

export function useTeachers(params: { page: number; classId?: string; search?: string }) {
  const { page, classId, search } = params;
  const qs = new URLSearchParams();
  qs.set("page", String(page));
  if (classId) qs.set("classId", classId);
  if (search) qs.set("search", search);

  return useQuery({
    queryKey: ["teachers", page, classId ?? "", search ?? ""],
    queryFn: () => apiFetch<TeachersResponse>(`/api/teachers?${qs.toString()}`),
  });
}
