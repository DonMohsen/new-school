import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api-client";

type ExamsResponse = {
  data: Array<any>;
  count: number;
};

export function useExams(params: {
  page: number;
  classId?: string;
  teacherId?: string;
  search?: string;
}) {
  const { page, classId, teacherId, search } = params;
  const qs = new URLSearchParams();
  qs.set("page", String(page));
  if (classId) qs.set("classId", classId);
  if (teacherId) qs.set("teacherId", teacherId);
  if (search) qs.set("search", search);

  return useQuery({
    queryKey: ["exams", page, classId ?? "", teacherId ?? "", search ?? ""],
    queryFn: () => apiFetch<ExamsResponse>(`/api/exams?${qs.toString()}`),
  });
}
