import React from "react";
import { AnalyticsTrendItem } from "../types";

interface ActivityChartProps {
  data: AnalyticsTrendItem[];
  metric: "calories" | "water_ml" | "weight_kg" | "protein_g" | "workouts";
  title: string;
  unit: string;
  color?: string;
}

export const ActivityChart: React.FC<ActivityChartProps> = ({
  data,
  metric,
  title,
  unit,
  color = "#10b981",
}) => {
  if (!data || data.length === 0) {
    return (
      <div className="glass-card p-6 text-center text-slate-500 text-sm">
        No trend data available for selected period.
      </div>
    );
  }

  const values = data.map((d) => (d[metric] !== null ? Number(d[metric]) : 0));
  const maxVal = Math.max(...values, 1);
  const chartHeight = 160;

  return (
    <div className="glass-card p-6 flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <div>
          <h4 className="text-sm font-bold text-white uppercase tracking-wider">{title}</h4>
          <p className="text-xs text-slate-400">Past {data.length} Days Activity Breakdown</p>
        </div>
        <span className="text-xs font-semibold px-2.5 py-1 rounded-md bg-slate-800 text-slate-300 border border-slate-700">
          Peak: {Math.max(...values)} {unit}
        </span>
      </div>

      <div className="relative w-full h-[180px] pt-4 flex items-end justify-between gap-2 border-b border-slate-800 pb-2">
        {data.map((item, idx) => {
          const val = item[metric] !== null ? Number(item[metric]) : 0;
          const barHeightPercent = Math.max(8, Math.round((val / maxVal) * 100));

          return (
            <div key={idx} className="flex-1 flex flex-col items-center gap-1 group relative">
              {/* Tooltip */}
              <div className="absolute -top-10 opacity-0 group-hover:opacity-100 transition-all pointer-events-none bg-slate-900 border border-slate-700 text-xs font-semibold text-white px-2 py-1 rounded shadow-lg whitespace-nowrap z-20">
                {item.date}: {val} {unit}
              </div>

              <div className="w-full flex items-end justify-center h-[140px]">
                <div
                  style={{
                    height: `${barHeightPercent}%`,
                    backgroundColor: color,
                  }}
                  className="w-full max-w-[28px] rounded-t-md transition-all duration-500 group-hover:opacity-80 glow-emerald"
                />
              </div>

              <span className="text-[10px] font-medium text-slate-400 truncate w-full text-center">
                {item.date}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
