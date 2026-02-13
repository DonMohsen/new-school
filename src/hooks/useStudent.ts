"use client";

import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api-client";

export function useStudent(id?: string) {
  return useQuery({
    queryKey: ["student", id ?? ""],
    queryFn: () => apiFetch(`/api/students/${id}`),
    enabled: !!id,
  });
}
