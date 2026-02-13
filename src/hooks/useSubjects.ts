import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api-client";

type SubjectsResponse = {
  data: Array<any>;
  count: number;
};

export function useSubjects(params: { page: number; search?: string }) {
  const { page, search } = params;
  const qs = new URLSearchParams();
  qs.set("page", String(page));
  if (search) qs.set("search", search);

  return useQuery({
    queryKey: ["subjects", page, search ?? ""],
    queryFn: () => apiFetch<SubjectsResponse>(`/api/subjects?${qs.toString()}`),
  });
}
