import { FormEvent, useEffect, useState } from "react";
import Layout from "@/components/Layout";
import Modal from "@/components/Modal";
import ProtectedRoute from "@/components/ProtectedRoute";
import { ToastContainer, ToastMessage } from "@/components/Toast";
import { nutritionApi } from "@/lib/api";
import { Meal, MealType, WaterLog } from "@/types";
import {
  Utensils,
  Droplets,
  Plus,
  Trash2,
  Flame,
  CheckCircle2,
  Sparkles,
  BookOpen,
} from "lucide-react";

const todayStr = () => new Date().toISOString().slice(0, 10);

const PRESET_FOODS = [
  { name: "Oatmeal with Protein & Berries", meal_type: "breakfast", calories: 420, protein_g: 30, carbs_g: 50, fats_g: 8, fiber_g: 7 },
  { name: "Grilled Chicken & Quinoa Salad", meal_type: "lunch", calories: 580, protein_g: 45, carbs_g: 55, fats_g: 14, fiber_g: 8 },
  { name: "Baked Salmon & Sweet Potato", meal_type: "dinner", calories: 540, protein_g: 40, carbs_g: 45, fats_g: 18, fiber_g: 6 },
  { name: "Whey Protein Shake + Banana", meal_type: "snack", calories: 280, protein_g: 28, carbs_g: 32, fats_g: 3, fiber_g: 3 },
  { name: "Greek Yogurt & Almond Bowl", meal_type: "snack", calories: 220, protein_g: 20, carbs_g: 15, fats_g: 9, fiber_g: 2 },
];

function NutritionContent() {
  const [meals, setMeals] = useState<Meal[]>([]);
  const [waterLogs, setWaterLogs] = useState<WaterLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const [mealModalOpen, setMealModalOpen] = useState(false);
  const [mealForm, setMealForm] = useState({
    name: "",
    meal_type: "breakfast" as MealType,
    calories: "450",
    protein_g: "35",
    carbs_g: "45",
    fats_g: "12",
    fiber_g: "6",
  });

  const addToast = (type: "success" | "error" | "info", text: string) => {
    setToasts((prev) => [...prev, { id: Date.now().toString(), type, text }]);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const loadData = async () => {
    setLoading(true);
    try {
      const [mealsRes, waterRes] = await Promise.all([
        nutritionApi.getMeals(),
        nutritionApi.getWaterLogs(todayStr()),
      ]);
      setMeals(mealsRes || []);
      setWaterLogs(waterRes || []);
    } catch {
      addToast("error", "Failed to load nutrition data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const totalWaterToday = waterLogs.reduce((sum, w) => sum + w.amount_ml, 0);
  const todayMeals = meals.filter((m) => m.date === todayStr());
  const totalCaloriesToday = todayMeals.reduce((sum, m) => sum + m.calories, 0);
  const totalProteinToday = todayMeals.reduce((sum, m) => sum + m.protein_g, 0);
  const totalCarbsToday = todayMeals.reduce((sum, m) => sum + m.carbs_g, 0);
  const totalFatsToday = todayMeals.reduce((sum, m) => sum + m.fats_g, 0);

  const handleAddWater = async (amount: number) => {
    try {
      await nutritionApi.logWater(amount, todayStr());
      addToast("success", `Logged +${amount}ml water!`);
      loadData();
    } catch {
      addToast("error", "Failed to log water.");
    }
  };

  const handleDeleteMeal = async (id: number) => {
    try {
      await nutritionApi.deleteMeal(id);
      addToast("info", "Meal removed.");
      loadData();
    } catch {
      addToast("error", "Could not delete meal.");
    }
  };

  const submitMeal = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await nutritionApi.logMeal({
        name: mealForm.name,
        meal_type: mealForm.meal_type,
        calories: Number(mealForm.calories) || 0,
        protein_g: Number(mealForm.protein_g) || 0,
        carbs_g: Number(mealForm.carbs_g) || 0,
        fats_g: Number(mealForm.fats_g) || 0,
        fiber_g: Number(mealForm.fiber_g) || 0,
        date: todayStr(),
      });
      addToast("success", `Logged meal: "${mealForm.name}"!`);
      setMealModalOpen(false);
      setMealForm({ name: "", meal_type: "breakfast", calories: "450", protein_g: "35", carbs_g: "45", fats_g: "12", fiber_g: "6" });
      loadData();
    } catch {
      addToast("error", "Failed to save meal.");
    }
  };

  const handlePresetSelect = (preset: typeof PRESET_FOODS[0]) => {
    setMealForm({
      name: preset.name,
      meal_type: preset.meal_type as MealType,
      calories: preset.calories.toString(),
      protein_g: preset.protein_g.toString(),
      carbs_g: preset.carbs_g.toString(),
      fats_g: preset.fats_g.toString(),
      fiber_g: preset.fiber_g.toString(),
    });
  };

  return (
    <div className="space-y-8">
      <ToastContainer toasts={toasts} onClose={removeToast} />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-white tracking-tight flex items-center gap-2">
            Nutrition & Hydration Studio <Utensils className="w-6 h-6 text-emerald-400" />
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Track daily meals, calories, macronutrient distribution, and hydration.
          </p>
        </div>

        <button onClick={() => setMealModalOpen(true)} className="btn-emerald text-xs self-start sm:self-auto">
          <Plus className="w-4 h-4" /> Log Custom Meal
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Calories & Macros Today */}
        <div className="glass-card p-6 flex flex-col justify-between space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Today&apos;s Caloric Fuel</span>
            <span className="badge-emerald">{todayMeals.length} Meals Logged</span>
          </div>

          <div className="flex items-baseline gap-2">
            <span className="text-4xl font-black text-white">{totalCaloriesToday}</span>
            <span className="text-slate-400 text-sm font-semibold">kcal logged today</span>
          </div>

          <div className="grid grid-cols-3 gap-3 pt-2 border-t border-slate-800">
            <div className="bg-slate-950/60 p-3 rounded-xl border border-amber-500/20">
              <span className="text-[10px] text-amber-400 font-bold uppercase block">Protein</span>
              <span className="text-lg font-bold text-white">{round(totalProteinToday)}g</span>
            </div>
            <div className="bg-slate-950/60 p-3 rounded-xl border border-violet-500/20">
              <span className="text-[10px] text-violet-400 font-bold uppercase block">Carbs</span>
              <span className="text-lg font-bold text-white">{round(totalCarbsToday)}g</span>
            </div>
            <div className="bg-slate-950/60 p-3 rounded-xl border border-rose-500/20">
              <span className="text-[10px] text-rose-400 font-bold uppercase block">Fats</span>
              <span className="text-lg font-bold text-white">{round(totalFatsToday)}g</span>
            </div>
          </div>
        </div>

        {/* Water Intake Tracker */}
        <div className="glass-card p-6 flex flex-col justify-between space-y-4 border-cyan-500/30 glow-cyan">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-cyan-400 flex items-center gap-1.5">
              <Droplets className="w-4 h-4 text-cyan-400" /> Hydration Tracker
            </span>
            <span className="badge-cyan">Daily Goal: 2,500 ml</span>
          </div>

          <div className="flex items-baseline gap-2">
            <span className="text-4xl font-black text-cyan-300">{totalWaterToday}</span>
            <span className="text-slate-400 text-sm font-semibold">ml logged today</span>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-800">
            <span className="text-xs text-slate-400 mr-2">Quick Add:</span>
            {[250, 500, 750, 1000].map((amt) => (
              <button
                key={amt}
                onClick={() => handleAddWater(amt)}
                className="btn-outline text-xs py-1.5 px-3 border-cyan-500/30 text-cyan-300 hover:bg-cyan-500/10"
              >
                +{amt}ml
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Preset Foods Quick Logger */}
      <div className="glass-card p-6 border-slate-800 space-y-4">
        <div className="flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-emerald-400" />
          <h3 className="text-base font-bold text-white">Common Food Catalog Templates</h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {PRESET_FOODS.map((food, idx) => (
            <button
              key={idx}
              onClick={() => {
                handlePresetSelect(food);
                setMealModalOpen(true);
              }}
              className="p-3.5 rounded-xl border border-slate-800 bg-slate-950/60 hover:border-emerald-500/40 hover:bg-slate-900 text-left transition flex flex-col justify-between gap-2"
            >
              <div>
                <span className="text-xs font-bold text-white block line-clamp-1">{food.name}</span>
                <span className="text-[10px] text-emerald-400 font-semibold">{food.calories} kcal</span>
              </div>
              <span className="text-[10px] text-slate-400 uppercase font-medium">P:{food.protein_g}g C:{food.carbs_g}g F:{food.fats_g}g</span>
            </button>
          ))}
        </div>
      </div>

      {/* Meal History Table */}
      <div className="glass-card p-6 space-y-4">
        <h3 className="text-lg font-bold text-white">Meal History Logs</h3>

        {loading ? (
          <p className="text-xs text-slate-400">Loading meals...</p>
        ) : meals.length === 0 ? (
          <p className="text-xs text-slate-400 italic">No meals logged yet. Click &quot;Log Custom Meal&quot; above.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400 uppercase tracking-wider">
                  <th className="py-3 px-2">Date</th>
                  <th className="py-3 px-2">Meal Name</th>
                  <th className="py-3 px-2">Type</th>
                  <th className="py-3 px-2">Calories</th>
                  <th className="py-3 px-2">Protein / Carbs / Fat / Fiber</th>
                  <th className="py-3 px-2 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {meals.map((m) => (
                  <tr key={m.id} className="hover:bg-slate-900/40 transition">
                    <td className="py-3 px-2 text-slate-400">{m.date}</td>
                    <td className="py-3 px-2 font-bold text-white">{m.name}</td>
                    <td className="py-3 px-2 capitalize"><span className="badge-violet">{m.meal_type}</span></td>
                    <td className="py-3 px-2 font-bold text-emerald-400">{m.calories} kcal</td>
                    <td className="py-3 px-2 text-slate-300">
                      {m.protein_g}g P &middot; {m.carbs_g}g C &middot; {m.fats_g}g F &middot; {m.fiber_g}g Fib
                    </td>
                    <td className="py-3 px-2 text-right">
                      <button
                        onClick={() => handleDeleteMeal(m.id)}
                        className="p-1.5 text-slate-500 hover:text-rose-400 transition"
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

      {/* Add Meal Modal */}
      <Modal open={mealModalOpen} onClose={() => setMealModalOpen(false)} title="Log Meal Entry">
        <form onSubmit={submitMeal} className="space-y-4">
          <div>
            <label className="label">Meal Name</label>
            <input
              className="input-field"
              placeholder="e.g. Salmon & Brown Rice"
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
                onChange={(e) => setMealForm({ ...mealForm, meal_type: e.target.value as MealType })}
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
                onChange={(e) => setMealForm({ ...mealForm, calories: e.target.value })}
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
                onChange={(e) => setMealForm({ ...mealForm, protein_g: e.target.value })}
              />
            </div>
            <div>
              <label className="label">Carbs (g)</label>
              <input
                type="number"
                className="input-field text-xs"
                value={mealForm.carbs_g}
                onChange={(e) => setMealForm({ ...mealForm, carbs_g: e.target.value })}
              />
            </div>
            <div>
              <label className="label">Fats (g)</label>
              <input
                type="number"
                className="input-field text-xs"
                value={mealForm.fats_g}
                onChange={(e) => setMealForm({ ...mealForm, fats_g: e.target.value })}
              />
            </div>
            <div>
              <label className="label">Fiber (g)</label>
              <input
                type="number"
                className="input-field text-xs"
                value={mealForm.fiber_g}
                onChange={(e) => setMealForm({ ...mealForm, fiber_g: e.target.value })}
              />
            </div>
          </div>

          <button type="submit" className="btn-emerald w-full py-2.5">
            Save Meal to Log
          </button>
        </form>
      </Modal>
    </div>
  );
}

function round(val: number) {
  return Math.round(val * 10) / 10;
}

export default function NutritionPage() {
  return (
    <ProtectedRoute>
      <Layout>
        <NutritionContent />
      </Layout>
    </ProtectedRoute>
  );
}
