import { FormEvent, useEffect, useState } from "react";
import Layout from "@/components/Layout";
import ProtectedRoute from "@/components/ProtectedRoute";
import { ToastContainer, ToastMessage } from "@/components/Toast";
import { profileApi, nutritionApi } from "@/lib/api";
import { Profile, NutritionRecommendation, SuggestedMeal } from "@/types";
import {
  User,
  Calculator,
  Flame,
  Utensils,
  Droplets,
  Scale,
  Sparkles,
  CheckCircle2,
  Plus,
  Save,
  Activity,
  Target,
} from "lucide-react";

function ProfileContent() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [recommendations, setRecommendations] = useState<NutritionRecommendation | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const [form, setForm] = useState({
    height_cm: "",
    weight_kg: "",
    target_weight_kg: "",
    age: "",
    gender: "male",
    activity_level: "moderate",
    fitness_goal: "weight_loss",
    daily_step_goal: "10000",
    weekly_workout_goal: "4",
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const addToast = (type: "success" | "error" | "info", text: string) => {
    setToasts((prev) => [...prev, { id: Date.now().toString(), type, text }]);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const loadData = () => {
    setLoading(true);
    Promise.all([profileApi.getProfile(), profileApi.getRecommendations()])
      .then(([profData, recData]) => {
        setProfile(profData);
        setRecommendations(recData);
        setForm({
          height_cm: profData.height_cm?.toString() || "175",
          weight_kg: profData.weight_kg?.toString() || "70",
          target_weight_kg: profData.target_weight_kg?.toString() || "65",
          age: profData.age?.toString() || "25",
          gender: profData.gender || "male",
          activity_level: profData.activity_level || "moderate",
          fitness_goal: profData.fitness_goal || "weight_loss",
          daily_step_goal: profData.daily_step_goal?.toString() || "10000",
          weekly_workout_goal: profData.weekly_workout_goal?.toString() || "4",
        });
      })
      .catch(() => addToast("error", "Failed to load profile data."))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadData();
  }, []);

  const update = (key: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm((prev) => ({ ...prev, [key]: e.target.value }));

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload: Partial<Profile> = {
        height_cm: form.height_cm ? Number(form.height_cm) : null,
        weight_kg: form.weight_kg ? Number(form.weight_kg) : null,
        target_weight_kg: form.target_weight_kg ? Number(form.target_weight_kg) : null,
        age: form.age ? Number(form.age) : null,
        gender: form.gender as any,
        activity_level: form.activity_level as any,
        fitness_goal: form.fitness_goal as any,
        daily_step_goal: Number(form.daily_step_goal),
        weekly_workout_goal: Number(form.weekly_workout_goal),
      };
      const updated = await profileApi.updateProfile(payload);
      setProfile(updated);
      const recs = await profileApi.getRecommendations();
      setRecommendations(recs);
      addToast("success", "Profile & Macro targets updated successfully!");
    } catch {
      addToast("error", "Failed to update profile.");
    } finally {
      setSaving(false);
    }
  };

  const handleLogSuggestedMeal = async (meal: SuggestedMeal) => {
    try {
      const todayStr = new Date().toISOString().split("T")[0];
      await nutritionApi.logMeal({
        name: meal.name,
        meal_type: meal.meal_type,
        calories: meal.calories,
        protein_g: meal.protein_g,
        carbs_g: meal.carbs_g,
        fats_g: meal.fats_g,
        fiber_g: meal.fiber_g,
        date: todayStr,
      });
      addToast("success", `Logged recommended meal: "${meal.name}"!`);
    } catch {
      addToast("error", "Failed to log meal.");
    }
  };

  if (loading && !profile) {
    return (
      <div className="flex h-[60vh] items-center justify-center text-slate-400 text-sm">
        Loading Profile & Macro Intelligence...
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      <ToastContainer toasts={toasts} onClose={removeToast} />

      {/* Header Banner */}
      <div>
        <h1 className="text-3xl font-black text-white tracking-tight flex items-center gap-2">
          Profile & Macro Intelligence Hub <Calculator className="w-6 h-6 text-emerald-400" />
        </h1>
        <p className="text-sm text-slate-400 mt-1">
          Automatically calculates your Basal Metabolic Rate (BMR), TDEE, daily calories, macronutrient distribution, and personalized meal plans based on your biology.
        </p>
      </div>

      {/* Computed Macro Target Header Cards */}
      {profile && (
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-4">
          <div className="glass-card p-4 border-slate-800">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">BMR</span>
            <div className="text-2xl font-black text-white mt-1">{profile.bmr ?? "—"}</div>
            <span className="text-[10px] text-slate-500">kcal/day</span>
          </div>

          <div className="glass-card p-4 border-slate-800">
            <span className="text-[10px] font-bold uppercase tracking-wider text-cyan-400">TDEE</span>
            <div className="text-2xl font-black text-cyan-300 mt-1">{profile.tdee ?? "—"}</div>
            <span className="text-[10px] text-slate-500">kcal/day</span>
          </div>

          <div className="glass-card p-4 border-emerald-500/40 bg-emerald-500/5 glow-emerald">
            <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-400">Target Cals</span>
            <div className="text-2xl font-black text-emerald-300 mt-1">{profile.target_calories}</div>
            <span className="text-[10px] text-slate-400">kcal/day</span>
          </div>

          <div className="glass-card p-4 border-amber-500/30">
            <span className="text-[10px] font-bold uppercase tracking-wider text-amber-400">Protein</span>
            <div className="text-2xl font-black text-amber-300 mt-1">{profile.target_protein_g}g</div>
            <span className="text-[10px] text-slate-500">grams/day</span>
          </div>

          <div className="glass-card p-4 border-violet-500/30">
            <span className="text-[10px] font-bold uppercase tracking-wider text-violet-400">Carbs / Fat</span>
            <div className="text-lg font-black text-violet-300 mt-1">{profile.target_carbs_g}g / {profile.target_fats_g}g</div>
            <span className="text-[10px] text-slate-500">grams/day</span>
          </div>

          <div className="glass-card p-4 border-cyan-500/30">
            <span className="text-[10px] font-bold uppercase tracking-wider text-cyan-400">Water Target</span>
            <div className="text-2xl font-black text-cyan-300 mt-1">{(profile.target_water_ml / 1000).toFixed(1)}L</div>
            <span className="text-[10px] text-slate-500">liters/day</span>
          </div>
        </div>
      )}

      {/* Main Grid: Form + Personalized Recommendations */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Profile Settings Form */}
        <div className="lg:col-span-6 glass-card p-6 sm:p-8 flex flex-col gap-6">
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <User className="w-5 h-5 text-emerald-400" /> Biological Parameters
          </h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="label">Height (cm)</label>
                <input type="number" className="input-field" value={form.height_cm} onChange={update("height_cm")} required />
              </div>
              <div>
                <label className="label">Current Weight (kg)</label>
                <input type="number" step="0.1" className="input-field" value={form.weight_kg} onChange={update("weight_kg")} required />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="label">Target Weight (kg)</label>
                <input type="number" step="0.1" className="input-field" value={form.target_weight_kg} onChange={update("target_weight_kg")} />
              </div>
              <div>
                <label className="label">Age</label>
                <input type="number" className="input-field" value={form.age} onChange={update("age")} required />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="label">Gender</label>
                <select className="input-field" value={form.gender} onChange={update("gender")}>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                </select>
              </div>
              <div>
                <label className="label">Fitness Goal</label>
                <select className="input-field" value={form.fitness_goal} onChange={update("fitness_goal")}>
                  <option value="weight_loss">Weight Loss / Cut (-500 kcal)</option>
                  <option value="maintenance">Maintenance (TDEE)</option>
                  <option value="muscle_gain">Muscle Gain / Bulk (+400 kcal)</option>
                </select>
              </div>
            </div>

            <div>
              <label className="label">Activity Level</label>
              <select className="input-field" value={form.activity_level} onChange={update("activity_level")}>
                <option value="sedentary">Sedentary (Little or no exercise - 1.2x)</option>
                <option value="light">Lightly Active (1-3 days/week - 1.375x)</option>
                <option value="moderate">Moderately Active (3-5 days/week - 1.55x)</option>
                <option value="very_active">Very Active (6-7 days/week - 1.725x)</option>
                <option value="extra_active">Extra Active (2x training/day - 1.9x)</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-4 pt-2">
              <div>
                <label className="label">Daily Step Goal</label>
                <input type="number" className="input-field" value={form.daily_step_goal} onChange={update("daily_step_goal")} />
              </div>
              <div>
                <label className="label">Weekly Workout Goal</label>
                <input type="number" className="input-field" value={form.weekly_workout_goal} onChange={update("weekly_workout_goal")} />
              </div>
            </div>

            <button type="submit" className="btn-emerald w-full py-3 mt-4" disabled={saving}>
              <Save className="w-4 h-4" /> {saving ? "Saving Changes..." : "Recalculate & Save Targets"}
            </button>
          </form>
        </div>

        {/* Personalized Nutrition Recommendations & Suggested Meals */}
        <div className="lg:col-span-6 space-y-6">
          {/* Advice Narrative */}
          <div className="glass-card p-6 border-slate-800">
            <h3 className="text-base font-bold text-white flex items-center gap-2 mb-3">
              <Sparkles className="w-5 h-5 text-amber-400" /> Personalized Advice & Strategy
            </h3>
            <div className="space-y-2.5">
              {recommendations?.recommendations.map((adv, idx) => (
                <div key={idx} className="flex items-start gap-2.5 text-xs text-slate-300 bg-slate-950/50 p-3 rounded-xl border border-slate-800">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>{adv}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Goal-Tailored Suggested Meals */}
          <div className="glass-card p-6 border-slate-800">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Utensils className="w-5 h-5 text-emerald-400" /> Curated Goal Meal Suggestions
              </h3>
              <span className="badge-emerald text-[10px]">1-Click Logging</span>
            </div>

            <div className="space-y-3">
              {recommendations?.suggested_meals.map((meal, idx) => (
                <div key={idx} className="bg-slate-950/70 p-4 rounded-xl border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-white">{meal.name}</span>
                      <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded bg-slate-800 text-slate-400">
                        {meal.meal_type}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400">{meal.description}</p>
                    <div className="flex items-center gap-3 text-[11px] text-slate-400 pt-1">
                      <span className="font-bold text-emerald-400">{meal.calories} kcal</span>
                      <span>P: {meal.protein_g}g</span>
                      <span>C: {meal.carbs_g}g</span>
                      <span>F: {meal.fats_g}g</span>
                    </div>
                  </div>

                  <button
                    onClick={() => handleLogSuggestedMeal(meal)}
                    className="btn-outline text-xs py-1.5 px-3 border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/10 shrink-0"
                  >
                    <Plus className="w-3.5 h-3.5" /> Log Meal
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ProfilePage() {
  return (
    <ProtectedRoute>
      <Layout>
        <ProfileContent />
      </Layout>
    </ProtectedRoute>
  );
}
