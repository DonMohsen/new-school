import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api-client";

export function useAssignments(params: {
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
    queryKey: ["assignments", page, classId ?? "", teacherId ?? "", search ?? ""],
    queryFn: () => apiFetch(`/api/assignments?${qs.toString()}`),
  });
}
