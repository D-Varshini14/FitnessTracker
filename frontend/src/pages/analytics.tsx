import { useEffect, useState } from "react";
import Layout from "@/components/Layout";
import ProtectedRoute from "@/components/ProtectedRoute";
import { ActivityChart } from "@/components/ActivityChart";
import { dashboardApi } from "@/lib/api";
import { AnalyticsData } from "@/types";
import { LineChart, Calendar, Zap, RefreshCw } from "lucide-react";

function AnalyticsContent() {
  const [days, setDays] = useState(7);
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);

  const loadAnalytics = (selectedDays: number) => {
    setLoading(true);
    dashboardApi
      .getAnalytics(selectedDays)
      .then((res) => setData(res))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadAnalytics(days);
  }, [days]);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-white tracking-tight flex items-center gap-2">
            Progress Analytics & Trends <LineChart className="w-6 h-6 text-emerald-400" />
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Historical trends for caloric intake, protein adherence, hydration levels, and workout frequency.
          </p>
        </div>

        {/* Period Selector Buttons */}
        <div className="flex items-center gap-2 bg-slate-900 p-1.5 rounded-xl border border-slate-800 self-start sm:self-auto">
          {[7, 14, 30].map((d) => (
            <button
              key={d}
              onClick={() => setDays(d)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition ${
                days === d
                  ? "bg-emerald-500 text-slate-950 shadow-md"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              {d} Days
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="flex h-64 items-center justify-center text-slate-400 text-sm gap-2">
          <RefreshCw className="w-5 h-5 animate-spin text-emerald-400" /> Loading trend charts...
        </div>
      ) : !data || data.trends.length === 0 ? (
        <p className="text-slate-400 text-sm">No analytics data recorded for this time window.</p>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <ActivityChart
            data={data.trends}
            metric="calories"
            title="Daily Calorie Intake (kcal)"
            unit="kcal"
            color="#10b981"
          />

          <ActivityChart
            data={data.trends}
            metric="protein_g"
            title="Daily Protein Fuel (grams)"
            unit="g"
            color="#f59e0b"
          />

          <ActivityChart
            data={data.trends}
            metric="water_ml"
            title="Hydration Intake (ml)"
            unit="ml"
            color="#06b6d4"
          />

          <ActivityChart
            data={data.trends}
            metric="workouts"
            title="Completed Workouts Count"
            unit="workouts"
            color="#8b5cf6"
          />
        </div>
      )}
    </div>
  );
}

export default function AnalyticsPage() {
  return (
    <ProtectedRoute>
      <Layout>
        <AnalyticsContent />
      </Layout>
    </ProtectedRoute>
  );
}
