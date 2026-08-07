import React from "react";
import { Activity } from "lucide-react";

interface HealthScoreGaugeProps {
  score: number;
  streak: number;
}

export const HealthScoreGauge: React.FC<HealthScoreGaugeProps> = ({ score, streak }) => {
  const getScoreColor = (s: number) => {
    if (s >= 80) return { text: "text-emerald-400", border: "#10b981", bg: "bg-emerald-500/10", tag: "OPTIMAL" };
    if (s >= 60) return { text: "text-cyan-400", border: "#06b6d4", bg: "bg-cyan-500/10", tag: "GOOD" };
    if (s >= 40) return { text: "text-amber-400", border: "#f59e0b", bg: "bg-amber-500/10", tag: "MODERATE" };
    return { text: "text-rose-400", border: "#f43f5e", bg: "bg-rose-500/10", tag: "NEEDS ATTENTION" };
  };

  const info = getScoreColor(score);
  const size = 140;
  const strokeWidth = 12;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;

  return (
    <div className="glass-card p-6 flex flex-col sm:flex-row items-center justify-between gap-6 relative overflow-hidden">
      <div className="absolute -right-10 -bottom-10 w-40 h-40 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="flex flex-col gap-2 text-center sm:text-left">
        <div className="flex items-center gap-2 justify-center sm:justify-start">
          <Activity className="w-5 h-5 text-emerald-400" />
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Health Index Score</span>
        </div>
        <h3 className="text-2xl font-extrabold text-white">Daily Wellness Rating</h3>
        <p className="text-sm text-slate-400 max-w-xs">
          Calculated from caloric balance, hydration targets, workout volume, and weight tracking.
        </p>
        <div className="flex items-center gap-3 mt-2 justify-center sm:justify-start">
          <span className={`px-3 py-1 rounded-full text-xs font-bold ${info.bg} ${info.text} border border-slate-700`}>
            STATUS: {info.tag}
          </span>
          <span className="px-3 py-1 rounded-full text-xs font-bold bg-amber-500/10 text-amber-400 border border-amber-500/30">
            🔥 {streak} DAY STREAK
          </span>
        </div>
      </div>

      <div className="relative flex items-center justify-center shrink-0">
        <svg width={size} height={size} className="transform -rotate-90">
          <circle cx={size / 2} cy={size / 2} r={radius} stroke="#1e293b" strokeWidth={strokeWidth} fill="transparent" />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke={info.border}
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
            fill="transparent"
            className="transition-all duration-1000 ease-out"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className={`text-3xl font-black ${info.text}`}>{score}</span>
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">/ 100 PTS</span>
        </div>
      </div>
    </div>
  );
};
