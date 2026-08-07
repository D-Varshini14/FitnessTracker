import React from "react";

interface MacroRingProps {
  label: string;
  actual: number;
  target: number;
  unit: string;
  color: "emerald" | "cyan" | "amber" | "violet" | "rose";
  size?: number;
  strokeWidth?: number;
}

export const MacroRing: React.FC<MacroRingProps> = ({
  label,
  actual,
  target,
  unit,
  color,
  size = 120,
  strokeWidth = 10,
}) => {
  const percent = Math.min(100, Math.round((actual / Math.max(1, target)) * 100));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (percent / 100) * circumference;

  const strokeColors = {
    emerald: "#10b981",
    cyan: "#06b6d4",
    amber: "#f59e0b",
    violet: "#8b5cf6",
    rose: "#f43f5e",
  };

  const glowClasses = {
    emerald: "shadow-emerald-500/20",
    cyan: "shadow-cyan-500/20",
    amber: "shadow-amber-500/20",
    violet: "shadow-violet-500/20",
    rose: "shadow-rose-500/20",
  };

  return (
    <div className="flex flex-col items-center justify-center text-center">
      <div className={`relative flex items-center justify-center rounded-full ${glowClasses[color]}`}>
        <svg width={size} height={size} className="transform -rotate-90">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke="#1e293b"
            strokeWidth={strokeWidth}
            fill="transparent"
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke={strokeColors[color]}
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            fill="transparent"
            className="transition-all duration-1000 ease-out"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-lg font-bold text-white">{percent}%</span>
          <span className="text-[10px] text-slate-400 font-medium tracking-tight">
            {actual}/{target} {unit}
          </span>
        </div>
      </div>
      <span className="mt-2 text-xs font-semibold uppercase tracking-wider text-slate-300">
        {label}
      </span>
    </div>
  );
};
