import { FormEvent, useEffect, useState } from "react";
import Layout from "@/components/Layout";
import ProtectedRoute from "@/components/ProtectedRoute";
import { ToastContainer, ToastMessage } from "@/components/Toast";
import { weightApi, profileApi } from "@/lib/api";
import { WeightLog, Profile } from "@/types";
import { Scale, Plus, Trash2, TrendingDown, Target, Calendar } from "lucide-react";

const todayStr = () => new Date().toISOString().slice(0, 10);

function WeightTrackerContent() {
  const [logs, setLogs] = useState<WeightLog[]>([]);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const [form, setForm] = useState({
    weight_kg: "75",
    date: todayStr(),
    notes: "",
  });

  const addToast = (type: "success" | "error" | "info", text: string) => {
    setToasts((prev) => [...prev, { id: Date.now().toString(), type, text }]);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const loadData = () => {
    setLoading(true);
    Promise.all([weightApi.getWeightLogs(), profileApi.getProfile()])
      .then(([logsRes, profRes]) => {
        setLogs(logsRes || []);
        setProfile(profRes);
        if (profRes.weight_kg) setForm((prev) => ({ ...prev, weight_kg: profRes.weight_kg!.toString() }));
      })
      .catch(() => addToast("error", "Failed to load weight records."))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await weightApi.logWeight({
        weight_kg: Number(form.weight_kg),
        date: form.date,
        notes: form.notes,
      });
      addToast("success", `Logged weight: ${form.weight_kg} kg!`);
      setForm({ weight_kg: form.weight_kg, date: todayStr(), notes: "" });
      loadData();
    } catch {
      addToast("error", "Could not save log. You may have already logged a weight for this date.");
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await weightApi.deleteWeightLog(id);
      addToast("info", "Weight log deleted.");
      loadData();
    } catch {
      addToast("error", "Failed to delete log.");
    }
  };

  const latestWeight = logs.length > 0 ? logs[0].weight_kg : profile?.weight_kg;
  const targetWeight = profile?.target_weight_kg;
  const diffToTarget = latestWeight && targetWeight ? Math.abs(latestWeight - targetWeight) : null;

  return (
    <div className="space-y-8">
      <ToastContainer toasts={toasts} onClose={removeToast} />

      {/* Header */}
      <div>
        <h1 className="text-3xl font-black text-white tracking-tight flex items-center gap-2">
          Weight & Body Composition Tracker <Scale className="w-6 h-6 text-emerald-400" />
        </h1>
        <p className="text-sm text-slate-400 mt-1">
          Monitor your body weight progress, evaluate BMI trends, and track your milestone projection.
        </p>
      </div>

      {/* Top Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="glass-card p-6 border-slate-800">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Current Weight</span>
          <div className="text-3xl font-black text-white mt-1">
            {latestWeight ? `${latestWeight} kg` : "—"}
          </div>
          <span className="text-xs text-slate-400 mt-1 block">BMI: {profile?.bmi ?? "—"} ({profile?.bmi_category ?? "N/A"})</span>
        </div>

        <div className="glass-card p-6 border-emerald-500/30 glow-emerald">
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">Target Goal Weight</span>
          <div className="text-3xl font-black text-emerald-300 mt-1">
            {targetWeight ? `${targetWeight} kg` : "Not set"}
          </div>
          <span className="text-xs text-slate-400 mt-1 block">
            {diffToTarget !== null ? `${diffToTarget.toFixed(1)} kg remaining` : "Set target in Profile"}
          </span>
        </div>

        <div className="glass-card p-6 border-slate-800">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Total Entries Logged</span>
          <div className="text-3xl font-black text-cyan-300 mt-1">{logs.length}</div>
          <span className="text-xs text-slate-400 mt-1 block">Consistency tracks results</span>
        </div>
      </div>

      {/* Form + History Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Form */}
        <div className="lg:col-span-5 glass-card p-6 sm:p-8 space-y-4">
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <Plus className="w-5 h-5 text-emerald-400" /> Log Weight Check-in
          </h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="label">Weight (kg)</label>
              <input
                type="number"
                step="0.1"
                className="input-field"
                value={form.weight_kg}
                onChange={(e) => setForm({ ...form, weight_kg: e.target.value })}
                required
              />
            </div>

            <div>
              <label className="label">Date</label>
              <input
                type="date"
                className="input-field"
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
                required
              />
            </div>

            <div>
              <label className="label">Notes (Optional)</label>
              <input
                className="input-field text-xs"
                placeholder="e.g. Fasted morning check-in"
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
              />
            </div>

            <button type="submit" className="btn-emerald w-full py-2.5">
              Save Weight Entry
            </button>
          </form>
        </div>

        {/* History List */}
        <div className="lg:col-span-7 glass-card p-6 space-y-4">
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <Calendar className="w-5 h-5 text-cyan-400" /> Weight Progress Timeline
          </h2>

          {loading ? (
            <p className="text-xs text-slate-400">Loading history...</p>
          ) : logs.length === 0 ? (
            <p className="text-xs text-slate-400 italic">No weight entries logged yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400 uppercase tracking-wider">
                    <th className="py-3 px-2">Date</th>
                    <th className="py-3 px-2">Weight (kg)</th>
                    <th className="py-3 px-2">Notes</th>
                    <th className="py-3 px-2 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {logs.map((l) => (
                    <tr key={l.id} className="hover:bg-slate-900/40 transition">
                      <td className="py-3 px-2 text-slate-400">{l.date}</td>
                      <td className="py-3 px-2 font-bold text-white text-sm">{l.weight_kg} kg</td>
                      <td className="py-3 px-2 text-slate-400">{l.notes || "—"}</td>
                      <td className="py-3 px-2 text-right">
                        <button
                          onClick={() => handleDelete(l.id)}
                          className="p-1 text-slate-500 hover:text-rose-400 transition"
                          title="Delete entry"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function WeightTrackerPage() {
  return (
    <ProtectedRoute>
      <Layout>
        <WeightTrackerContent />
      </Layout>
    </ProtectedRoute>
  );
}
