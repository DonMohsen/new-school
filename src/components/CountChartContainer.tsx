"use client";

import Image from "next/image";
import CountChart from "./CountChart";
import { useDashboardCounts } from "@/hooks/useDashboardCounts";

const CountChartContainer = () => {
  const { data: res, isLoading } = useDashboardCounts();
  const data = res?.data || [];
  const boys = data.find((d: any) => d.sex === "MALE")?._count?.sex || 0;
  const girls = data.find((d: any) => d.sex === "FEMALE")?._count?.sex || 0;
  const total = boys + girls || 1;

  return (
    <div className="bg-white rounded-xl w-full h-full p-4">
      {/* TITLE */}
      <div className="flex justify-between items-center">
        <h1 className="text-lg font-semibold">Students</h1>
        <Image src="/moreDark.png" alt="" width={20} height={20} />
      </div>
      {/* CHART */}
      <CountChart boys={boys} girls={girls} />
      {/* BOTTOM */}
      <div className="flex justify-center gap-16">
        <div className="flex flex-col gap-1">
          <div className="w-5 h-5 bg-lamaSky rounded-full" />
          <h1 className="font-bold">{isLoading ? "…" : boys}</h1>
          <h2 className="text-xs text-gray-300">
            Boys ({Math.round((boys / total) * 100)}%)
          </h2>
        </div>
        <div className="flex flex-col gap-1">
          <div className="w-5 h-5 bg-lamaYellow rounded-full" />
          <h1 className="font-bold">{isLoading ? "…" : girls}</h1>
          <h2 className="text-xs text-gray-300">
            Girls ({Math.round((girls / total) * 100)}%)
          </h2>
        </div>
      </div>
    </div>
  );
};

export default CountChartContainer;
