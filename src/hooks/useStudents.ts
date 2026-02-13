import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api-client";

type StudentsResponse = {
  data: Array<any>;
  count: number;
};

export function useStudents(params: { page: number; teacherId?: string; search?: string }) {
  const { page, teacherId, search } = params;
  const qs = new URLSearchParams();
  qs.set("page", String(page));
  if (teacherId) qs.set("teacherId", teacherId);
  if (search) qs.set("search", search);

  return useQuery({
    queryKey: ["students", page, teacherId ?? "", search ?? ""],
    queryFn: () => apiFetch<StudentsResponse>(`/api/students?${qs.toString()}`),
  });
}
