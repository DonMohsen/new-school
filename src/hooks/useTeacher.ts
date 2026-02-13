"use client";

import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api-client";

export function useTeacher(id?: string) {
  return useQuery({
    queryKey: ["teacher", id ?? ""],
    queryFn: () => apiFetch(`/api/teachers/${id}`),
    enabled: !!id,
  });
}
