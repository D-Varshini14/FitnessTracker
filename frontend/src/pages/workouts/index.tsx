import { useEffect, useState } from "react";
import Link from "next/link";
import Layout from "@/components/Layout";
import ProtectedRoute from "@/components/ProtectedRoute";
import Modal from "@/components/Modal";
import { ToastContainer, ToastMessage } from "@/components/Toast";
import { workoutApi } from "@/lib/api";
import { Workout, WorkoutCategory } from "@/types";
import {
  Dumbbell,
  Search,
  Plus,
  Flame,
  Clock,
  Zap,
  ArrowRight,
  Filter,
  CheckCircle2,
} from "lucide-react";

const categories: { value: WorkoutCategory | "all"; label: string }[] = [
  { value: "all", label: "All Catalog" },
  { value: "cardio", label: "Cardio" },
  { value: "strength", label: "Strength" },
  { value: "yoga", label: "Yoga" },
];

function WorkoutsContent() {
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [category, setCategory] = useState<WorkoutCategory | "all">("all");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // Create Custom Workout Modal
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [createForm, setCreateForm] = useState({
    title: "",
    description: "",
    category: "cardio" as WorkoutCategory,
    difficulty: "beginner" as any,
    duration_minutes: 30,
    calories_burned: 250,
    image_url: "",
  });

  const addToast = (type: "success" | "error" | "info", text: string) => {
    setToasts((prev) => [...prev, { id: Date.now().toString(), type, text }]);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const loadWorkouts = () => {
    setLoading(true);
    const params: any = {};
    if (category !== "all") params.category = category;
    workoutApi
      .getWorkouts(params)
      .then((res) => {
        setWorkouts(res || []);
      })
      .catch(() => addToast("error", "Failed to load workouts."))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadWorkouts();
  }, [category]);

  const handleCreateWorkout = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await workoutApi.createWorkout(createForm);
      addToast("success", `Created workout: "${createForm.title}"!`);
      setShowCreateModal(false);
      setCreateForm({
        title: "",
        description: "",
        category: "cardio",
        difficulty: "beginner",
        duration_minutes: 30,
        calories_burned: 250,
        image_url: "",
      });
      loadWorkouts();
    } catch {
      addToast("error", "Failed to create workout.");
    }
  };

  const filteredWorkouts = workouts.filter((w) =>
    w.title.toLowerCase().includes(search.toLowerCase()) ||
    w.description.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-8">
      <ToastContainer toasts={toasts} onClose={removeToast} />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-white tracking-tight flex items-center gap-2">
            Workout Studio <Dumbbell className="w-6 h-6 text-violet-400" />
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Choose a routine, launch live interactive workout sessions, or log custom training blocks.
          </p>
        </div>

        <button onClick={() => setShowCreateModal(true)} className="btn-emerald text-xs self-start sm:self-auto">
          <Plus className="w-4 h-4" /> Create Custom Workout
        </button>
      </div>

      {/* Filter Controls */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-4 glass-card p-4">
        {/* Category Pills */}
        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
          {categories.map((c) => (
            <button
              key={c.value}
              onClick={() => setCategory(c.value)}
              className={`rounded-xl px-4 py-2 text-xs font-semibold tracking-wide transition ${
                category === c.value
                  ? "bg-violet-500/20 text-violet-300 border border-violet-500/40 shadow-sm"
                  : "bg-slate-900 text-slate-400 hover:bg-slate-800 hover:text-white"
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="relative w-full md:w-72">
          <input
            type="text"
            placeholder="Search workouts..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input-field pl-9 text-xs"
          />
          <Search className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
        </div>
      </div>

      {/* Workouts Grid */}
      {loading ? (
        <div className="flex h-48 items-center justify-center text-slate-400 text-sm">
          Loading routines catalog...
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredWorkouts.map((w) => (
            <div
              key={w.id}
              className="glass-card-hover overflow-hidden flex flex-col justify-between group relative"
            >
              {/* Card Image Banner */}
              {w.image_url ? (
                <div className="h-40 w-full overflow-hidden relative">
                  <img
                    src={w.image_url}
                    alt={w.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent" />
                  <div className="absolute top-3 left-3 flex gap-2">
                    <span className="badge-violet capitalize">{w.category}</span>
                    <span className="badge-amber capitalize">{w.difficulty}</span>
                  </div>
                </div>
              ) : (
                <div className="p-5 pb-0 flex items-center justify-between">
                  <span className="badge-violet capitalize">{w.category}</span>
                  <span className="badge-amber capitalize">{w.difficulty}</span>
                </div>
              )}

              <div className="p-5 space-y-2 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="text-lg font-extrabold text-white group-hover:text-violet-400 transition">
                    {w.title}
                  </h3>
                  <p className="text-xs text-slate-400 line-clamp-2 mt-1 leading-relaxed">
                    {w.description || "High-performance training session tailored for endurance and strength."}
                  </p>
                </div>

                <div className="pt-4 border-t border-slate-800/80 flex items-center justify-between text-xs font-semibold text-slate-300">
                  <span className="flex items-center gap-1.5 text-slate-400">
                    <Clock className="w-3.5 h-3.5 text-cyan-400" /> {w.duration_minutes} min
                  </span>
                  <span className="flex items-center gap-1.5 text-slate-400">
                    <Flame className="w-3.5 h-3.5 text-amber-400" /> {w.calories_burned} kcal
                  </span>
                  <Link
                    href={`/workouts/${w.id}`}
                    className="btn-emerald text-[11px] py-1.5 px-3"
                  >
                    Start Session <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>
              </div>
            </div>
          ))}

          {filteredWorkouts.length === 0 && (
            <div className="col-span-full glass-card p-12 text-center text-slate-400 space-y-3">
              <Dumbbell className="w-10 h-10 mx-auto text-slate-600" />
              <p className="text-base font-semibold text-white">No workouts found matching your query.</p>
              <button onClick={() => { setCategory("all"); setSearch(""); }} className="btn-outline text-xs">
                Reset Filters
              </button>
            </div>
          )}
        </div>
      )}

      {/* Create Custom Workout Modal */}
      <Modal open={showCreateModal} onClose={() => setShowCreateModal(false)} title="Create New Custom Workout">
        <form onSubmit={handleCreateWorkout} className="space-y-4">
          <div>
            <label className="label">Title</label>
            <input
              className="input-field"
              placeholder="e.g. Morning Core Shred"
              value={createForm.title}
              onChange={(e) => setCreateForm({ ...createForm, title: e.target.value })}
              required
            />
          </div>

          <div>
            <label className="label">Description</label>
            <textarea
              className="input-field min-h-[80px]"
              placeholder="Describe exercise sets and rep counts..."
              value={createForm.description}
              onChange={(e) => setCreateForm({ ...createForm, description: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Category</label>
              <select
                className="input-field"
                value={createForm.category}
                onChange={(e) => setCreateForm({ ...createForm, category: e.target.value as any })}
              >
                <option value="cardio">Cardio</option>
                <option value="strength">Strength</option>
                <option value="yoga">Yoga</option>
              </select>
            </div>

            <div>
              <label className="label">Difficulty</label>
              <select
                className="input-field"
                value={createForm.difficulty}
                onChange={(e) => setCreateForm({ ...createForm, difficulty: e.target.value as any })}
              >
                <option value="beginner">Beginner</option>
                <option value="intermediate">Intermediate</option>
                <option value="advanced">Advanced</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Duration (Minutes)</label>
              <input
                type="number"
                className="input-field"
                value={createForm.duration_minutes}
                onChange={(e) => setCreateForm({ ...createForm, duration_minutes: Number(e.target.value) })}
                required
              />
            </div>
            <div>
              <label className="label">Estimated Calories Burned</label>
              <input
                type="number"
                className="input-field"
                value={createForm.calories_burned}
                onChange={(e) => setCreateForm({ ...createForm, calories_burned: Number(e.target.value) })}
                required
              />
            </div>
          </div>

          <div>
            <label className="label">Cover Image URL (Optional)</label>
            <input
              type="url"
              className="input-field"
              placeholder="https://..."
              value={createForm.image_url}
              onChange={(e) => setCreateForm({ ...createForm, image_url: e.target.value })}
            />
          </div>

          <button type="submit" className="btn-emerald w-full py-2.5">
            Save & Add to Catalog
          </button>
        </form>
      </Modal>
    </div>
  );
}

export default function WorkoutsPage() {
  return (
    <ProtectedRoute>
      <Layout>
        <WorkoutsContent />
      </Layout>
    </ProtectedRoute>
  );
}
