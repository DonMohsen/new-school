"use client";

import FormModal from "./FormModal";
import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api-client";

export type FormContainerProps = {
  table:
    | "teacher"
    | "student"
    | "parent"
    | "subject"
    | "class"
    | "lesson"
    | "exam"
    | "assignment"
    | "result"
    | "attendance"
    | "event"
    | "announcement";
  type: "create" | "update" | "delete";
  data?: any;
  id?: number | string;
};

const FormContainer = ({ table, type, data, id }: FormContainerProps) => {
  const { data: relatedData } = useQuery({
    queryKey: ["form-data", table],
    queryFn: () => apiFetch(`/api/form-data?table=${table}`),
    enabled: type !== "delete",
  });

  return (
    <div className="">
      <FormModal
        table={table}
        type={type}
        data={data}
        id={id}
        relatedData={relatedData}
      />
    </div>
  );
};

export default FormContainer;
