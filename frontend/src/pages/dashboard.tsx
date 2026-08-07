import { useEffect, useState } from "react";
import Link from "next/link";
import Layout from "@/components/Layout";
import ProtectedRoute from "@/components/ProtectedRoute";
import Modal from "@/components/Modal";
import { HealthScoreGauge } from "@/components/HealthScoreGauge";
import { MacroRing } from "@/components/MacroRing";
import { ToastContainer, ToastMessage } from "@/components/Toast";
import { dashboardApi, nutritionApi, workoutApi } from "@/lib/api";
import { DashboardData } from "@/types";
import {
  Flame,
  Droplets,
  Dumbbell,
  Utensils,
  Plus,
  Scale,
  Sparkles,
  ArrowUpRight,
  Trophy,
  Activity,
  CheckCircle2,
  LineChart,
} from "lucide-react";

function DashboardContent() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // Modals
  const [showWaterModal, setShowWaterModal] = useState(false);
  const [showMealModal, setShowMealModal] = useState(false);
  const [waterInput, setWaterInput] = useState(250);

  // Quick Meal Form
  const [mealForm, setMealForm] = useState({
    name: "",
    meal_type: "breakfast",
    calories: 400,
    protein_g: 30,
    carbs_g: 45,
    fats_g: 10,
    fiber_g: 5,
  });

  const addToast = (type: "success" | "error" | "info", text: string) => {
    setToasts((prev) => [...prev, { id: Date.now().toString(), type, text }]);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const loadDashboard = () => {
    setLoading(true);
    dashboardApi
      .getSummary()
      .then((res) => setData(res))
      .catch(() => addToast("error", "Failed to refresh dashboard data."))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const handleQuickAddWater = async (amount: number) => {
    try {
      const todayStr = new Date().toISOString().split("T")[0];
      await nutritionApi.logWater(amount, todayStr);
      addToast("success", `Logged +${amount}ml of water!`);
      setShowWaterModal(false);
      loadDashboard();
    } catch {
      addToast("error", "Failed to log water.");
    }
  };

  const handleQuickLogMeal = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const todayStr = new Date().toISOString().split("T")[0];
      await nutritionApi.logMeal({ ...mealForm, date: todayStr } as any);
      addToast("success", `Logged meal: ${mealForm.name}!`);
      setShowMealModal(false);
      setMealForm({ name: "", meal_type: "breakfast", calories: 400, protein_g: 30, carbs_g: 45, fats_g: 10, fiber_g: 5 });
      loadDashboard();
    } catch {
      addToast("error", "Failed to log meal.");
    }
  };

  if (loading && !data) {
    return (
      <div className="flex h-[60vh] flex-col items-center justify-center gap-3 text-slate-400">
        <div className="w-10 h-10 border-4 border-emerald-500/30 border-t-emerald-500 rounded-full animate-spin" />
        <p className="text-sm font-medium">Loading your fitness dashboard...</p>
      </div>
    );
  }

  if (!data) return <p className="text-slate-400">Could not load dashboard data.</p>;

  const actuals = data.today_actuals;
  const targets = data.targets;

  return (
    <div className="space-y-8">
      <ToastContainer toasts={toasts} onClose={removeToast} />

      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-white tracking-tight flex items-center gap-2">
            {data.welcome_message} <Flame className="w-6 h-6 text-amber-400 fill-amber-400" />
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            Goal: <span className="text-emerald-400 font-semibold uppercase">{data.fitness_goal.replace("_", " ")}</span> &middot; Activity: <span className="text-slate-300 font-medium">{data.activity_level.replace("_", " ")}</span>
          </p>
        </div>

        {/* Quick Action Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => handleQuickAddWater(250)}
            className="btn-outline text-xs border-cyan-500/30 text-cyan-300 hover:bg-cyan-500/10"
          >
            <Droplets className="w-3.5 h-3.5 text-cyan-400" /> +250ml Water
          </button>

          <button
            onClick={() => setShowMealModal(true)}
            className="btn-outline text-xs border-emerald-500/30 text-emerald-300 hover:bg-emerald-500/10"
          >
            <Utensils className="w-3.5 h-3.5 text-emerald-400" /> + Log Meal
          </button>

          <Link href="/workouts" className="btn-emerald text-xs">
            <Dumbbell className="w-3.5 h-3.5" /> Start Workout
          </Link>
        </div>
      </div>

      {/* Health Score Gauge Banner */}
      <HealthScoreGauge score={data.health_score} streak={data.active_streak_days} />

      {/* Macro & Hydration Tracker Grid */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-lg font-extrabold text-white">Today&apos;s Nutrition & Hydration</h2>
            <p className="text-xs text-slate-400">Live progress relative to your calculated TDEE & macro targets</p>
          </div>
          <Link href="/profile" className="text-xs font-semibold text-emerald-400 hover:underline flex items-center gap-1">
            Adjust BMR/Targets <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="glass-card p-6 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-6">
          <MacroRing label="Calories" actual={actuals.calories} target={targets.calories} unit="kcal" color="emerald" />
          <MacroRing label="Protein" actual={actuals.protein_g} target={targets.protein_g} unit="g" color="amber" />
          <MacroRing label="Carbs" actual={actuals.carbs_g} target={targets.carbs_g} unit="g" color="violet" />
          <MacroRing label="Fats" actual={actuals.fats_g} target={targets.fats_g} unit="g" color="rose" />
          <MacroRing label="Fiber" actual={actuals.fiber_g} target={targets.fiber_g} unit="g" color="emerald" />
          <MacroRing label="Water" actual={actuals.water_ml} target={targets.water_ml} unit="ml" color="cyan" />
        </div>
      </div>

      {/* Middle Grid: Workouts + Smart Insights */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Workout & Weight Summary */}
        <div className="lg:col-span-7 space-y-6">
          {/* Workouts */}
          <div className="glass-card p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Dumbbell className="w-5 h-5 text-violet-400" /> Workout Summary
              </h3>
              <Link href="/workouts" className="text-xs font-semibold text-violet-400 hover:underline flex items-center gap-1">
                Workout Studio <ArrowUpRight className="w-3 h-3" />
              </Link>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-800">
                <span className="text-xs text-slate-400 block">Total Completed</span>
                <span className="text-2xl font-black text-white">{data.workout_summary.total_completed}</span>
              </div>
              <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-800">
                <span className="text-xs text-slate-400 block">This Week</span>
                <span className="text-2xl font-black text-violet-400">
                  {data.workout_summary.completed_this_week} / {targets.weekly_workout_goal}
                </span>
              </div>
              <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-800">
                <span className="text-xs text-slate-400 block">Badges Unlocked</span>
                <span className="text-2xl font-black text-amber-400">{data.unlocked_badges_count}</span>
              </div>
            </div>

            {data.workout_summary.last_completed && (
              <div className="mt-4 pt-4 border-t border-slate-800/80 flex items-center justify-between text-xs">
                <span className="text-slate-400">Latest completed session:</span>
                <span className="font-semibold text-emerald-400">
                  {data.workout_summary.last_completed.workout__title}
                </span>
              </div>
            )}
          </div>

          {/* Weight & BMI Card */}
          <div className="glass-card p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                <Scale className="w-6 h-6" />
              </div>
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Body Weight Tracker</span>
                <div className="text-2xl font-black text-white mt-0.5">
                  {data.current_weight_kg ? `${data.current_weight_kg} kg` : "Not logged yet"}
                  {data.target_weight_kg && (
                    <span className="text-xs font-semibold text-slate-400 ml-2">
                      (Target: {data.target_weight_kg} kg)
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-400">
                  BMI: <span className="font-bold text-white">{data.bmi ?? "—"}</span> ({data.bmi_category ?? "N/A"}) &middot; BMR: <span className="font-bold text-cyan-400">{data.bmr ?? "—"}</span> kcal
                </p>
              </div>
            </div>
            <Link href="/weight-tracker" className="btn-outline text-xs shrink-0">
              Log Weight Progress
            </Link>
          </div>
        </div>

        {/* Smart Health Insights */}
        <div className="lg:col-span-5 glass-card p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-amber-400" /> Smart Health Advisor
              </h3>
              <span className="badge-amber">AI Insights</span>
            </div>

            <div className="space-y-3">
              {data.health_insights.map((insight, idx) => (
                <div
                  key={idx}
                  className={`p-3.5 rounded-xl border text-xs flex items-start gap-3 ${
                    insight.type === "success"
                      ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-200"
                      : insight.type === "warning"
                      ? "border-amber-500/30 bg-amber-500/10 text-amber-200"
                      : "border-cyan-500/30 bg-cyan-500/10 text-cyan-200"
                  }`}
                >
                  <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0" />
                  <div>
                    <h4 className="font-bold text-white mb-0.5">{insight.title}</h4>
                    <p className="leading-relaxed opacity-90">{insight.message}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-800 flex justify-between items-center">
            <Link href="/analytics" className="text-xs font-semibold text-slate-400 hover:text-white flex items-center gap-1">
              <LineChart className="w-3.5 h-3.5 text-emerald-400" /> View Analytics Charts
            </Link>
            <Link href="/challenges" className="text-xs font-semibold text-amber-400 hover:underline flex items-center gap-1">
              <Trophy className="w-3.5 h-3.5" /> Challenges & Badges
            </Link>
          </div>
        </div>
      </div>

      {/* Quick Meal Modal */}
      <Modal open={showMealModal} onClose={() => setShowMealModal(false)} title="Log a Meal">
        <form onSubmit={handleQuickLogMeal} className="space-y-4">
          <div>
            <label className="label">Meal Name</label>
            <input
              className="input-field"
              placeholder="e.g. Chicken Rice Bowl"
              value={mealForm.name}
              onChange={(e) => setMealForm({ ...mealForm, name: e.target.value })}
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Meal Type</label>
              <select
                className="input-field"
                value={mealForm.meal_type}
                onChange={(e) => setMealForm({ ...mealForm, meal_type: e.target.value as any })}
              >
                <option value="breakfast">Breakfast</option>
                <option value="lunch">Lunch</option>
                <option value="dinner">Dinner</option>
                <option value="snack">Snack</option>
              </select>
            </div>
            <div>
              <label className="label">Calories (kcal)</label>
              <input
                type="number"
                className="input-field"
                value={mealForm.calories}
                onChange={(e) => setMealForm({ ...mealForm, calories: Number(e.target.value) })}
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-4 gap-2">
            <div>
              <label className="label">Protein (g)</label>
              <input
                type="number"
                className="input-field text-xs"
                value={mealForm.protein_g}
                onChange={(e) => setMealForm({ ...mealForm, protein_g: Number(e.target.value) })}
              />
            </div>
            <div>
              <label className="label">Carbs (g)</label>
              <input
                type="number"
                className="input-field text-xs"
                value={mealForm.carbs_g}
                onChange={(e) => setMealForm({ ...mealForm, carbs_g: Number(e.target.value) })}
              />
            </div>
            <div>
              <label className="label">Fats (g)</label>
              <input
                type="number"
                className="input-field text-xs"
                value={mealForm.fats_g}
                onChange={(e) => setMealForm({ ...mealForm, fats_g: Number(e.target.value) })}
              />
            </div>
            <div>
              <label className="label">Fiber (g)</label>
              <input
                type="number"
                className="input-field text-xs"
                value={mealForm.fiber_g}
                onChange={(e) => setMealForm({ ...mealForm, fiber_g: Number(e.target.value) })}
              />
            </div>
          </div>

          <button type="submit" className="btn-emerald w-full py-2.5">
            Log Meal Entry
          </button>
        </form>
      </Modal>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <ProtectedRoute>
      <Layout>
        <DashboardContent />
      </Layout>
    </ProtectedRoute>
  );
}
