import { FormEvent, useEffect, useState } from "react";
import Layout from "@/components/Layout";
import Modal from "@/components/Modal";
import ProtectedRoute from "@/components/ProtectedRoute";
import { ToastContainer, ToastMessage } from "@/components/Toast";
import { authApi, dashboardApi, workoutApi } from "@/lib/api";
import { AdminDashboardData, User, Workout, WorkoutCategory } from "@/types";
import {
  ShieldCheck,
  Users,
  Dumbbell,
  BarChart3,
  Plus,
  Trash2,
  UserCheck,
  UserX,
  Flame,
  Utensils,
  Scale,
} from "lucide-react";

const emptyWorkoutForm = {
  title: "",
  description: "",
  category: "cardio" as WorkoutCategory,
  difficulty: "beginner",
  duration_minutes: "30",
  calories_burned: "250",
  image_url: "",
};

function AdminDashboardContent() {
  const [stats, setStats] = useState<AdminDashboardData | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [tab, setTab] = useState<"stats" | "users" | "workouts">("stats");
  const [workoutModalOpen, setWorkoutModalOpen] = useState(false);
  const [workoutForm, setWorkoutForm] = useState(emptyWorkoutForm);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const addToast = (type: "success" | "error" | "info", text: string) => {
    setToasts((prev) => [...prev, { id: Date.now().toString(), type, text }]);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const loadAll = async () => {
    try {
      const [statsRes, usersRes, workoutsRes] = await Promise.all([
        dashboardApi.getAdminSummary(),
        authApi.getAdminUsers(),
        workoutApi.getWorkouts(),
      ]);
      setStats(statsRes);
      setUsers(Array.isArray(usersRes) ? usersRes : (usersRes as any).results || []);
      setWorkouts(Array.isArray(workoutsRes) ? workoutsRes : (workoutsRes as any).results || []);
    } catch {
      addToast("error", "Failed to load admin data.");
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleToggleRole = async (user: User) => {
    const newRole = user.role === "admin" ? "user" : "admin";
    try {
      await authApi.updateAdminUserRole(user.id, newRole);
      addToast("success", `Updated ${user.username}'s role to ${newRole}.`);
      loadAll();
    } catch {
      addToast("error", "Failed to update user role.");
    }
  };

  const handleDeleteUser = async (id: number) => {
    try {
      await authApi.deleteAdminUser(id);
      addToast("info", "User deleted.");
      loadAll();
    } catch {
      addToast("error", "Failed to delete user.");
    }
  };

  const createWorkout = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await workoutApi.createWorkout({
        ...workoutForm,
        duration_minutes: Number(workoutForm.duration_minutes),
        calories_burned: Number(workoutForm.calories_burned),
      } as any);
      addToast("success", "Workout routine added to system!");
      setWorkoutModalOpen(false);
      setWorkoutForm(emptyWorkoutForm);
      loadAll();
    } catch {
      addToast("error", "Failed to create workout.");
    }
  };

  const deleteWorkout = async (id: number) => {
    try {
      await workoutApi.deleteWorkout(id);
      addToast("info", "Workout removed from catalog.");
      loadAll();
    } catch {
      addToast("error", "Failed to delete workout.");
    }
  };

  return (
    <div className="space-y-8">
      <ToastContainer toasts={toasts} onClose={removeToast} />

      {/* Header */}
      <div>
        <h1 className="text-3xl font-black text-white tracking-tight flex items-center gap-2">
          System Administration Hub <ShieldCheck className="w-6 h-6 text-amber-400" />
        </h1>
        <p className="text-sm text-slate-400 mt-1">
          Platform-wide metrics, user role management, system workout catalog management.
        </p>
      </div>

      {/* Navigation Tabs */}
      <div className="flex gap-2 bg-slate-900 p-1.5 rounded-xl border border-slate-800 self-start">
        {[
          { id: "stats", label: "Platform Overview", icon: BarChart3 },
          { id: "users", label: "User Management", icon: Users },
          { id: "workouts", label: "Workout Catalog", icon: Dumbbell },
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              onClick={() => setTab(t.id as any)}
              className={`flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-bold transition ${
                tab === t.id
                  ? "bg-amber-500 text-slate-950 shadow-md"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              <Icon className="w-4 h-4" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* Tab 1: Stats */}
      {tab === "stats" && stats && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          <div className="glass-card p-4 border-slate-800">
            <span className="text-xs text-slate-400 font-bold uppercase block">Total Users</span>
            <span className="text-3xl font-black text-white mt-1 block">{stats.total_users}</span>
          </div>
          <div className="glass-card p-4 border-amber-500/30">
            <span className="text-xs text-amber-400 font-bold uppercase block">Admins</span>
            <span className="text-3xl font-black text-amber-300 mt-1 block">{stats.total_admins}</span>
          </div>
          <div className="glass-card p-4 border-slate-800">
            <span className="text-xs text-slate-400 font-bold uppercase block">Workouts</span>
            <span className="text-3xl font-black text-violet-300 mt-1 block">{stats.total_workouts}</span>
          </div>
          <div className="glass-card p-4 border-emerald-500/30">
            <span className="text-xs text-emerald-400 font-bold uppercase block">Sessions Completed</span>
            <span className="text-3xl font-black text-emerald-300 mt-1 block">{stats.total_workouts_completed}</span>
          </div>
          <div className="glass-card p-4 border-slate-800">
            <span className="text-xs text-slate-400 font-bold uppercase block">Meals Logged</span>
            <span className="text-3xl font-black text-cyan-300 mt-1 block">{stats.total_meals_logged}</span>
          </div>
          <div className="glass-card p-4 border-slate-800">
            <span className="text-xs text-slate-400 font-bold uppercase block">Weight Logs</span>
            <span className="text-3xl font-black text-white mt-1 block">{stats.total_weight_logs}</span>
          </div>
        </div>
      )}

      {/* Tab 2: Users */}
      {tab === "users" && (
        <div className="glass-card p-6 space-y-4">
          <h2 className="text-lg font-bold text-white">Registered Platform Accounts ({users.length})</h2>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400 uppercase tracking-wider">
                  <th className="py-3 px-2">User</th>
                  <th className="py-3 px-2">Email</th>
                  <th className="py-3 px-2">Role</th>
                  <th className="py-3 px-2">Joined Date</th>
                  <th className="py-3 px-2 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {users.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-900/40 transition">
                    <td className="py-3 px-2 font-bold text-white">{u.username}</td>
                    <td className="py-3 px-2 text-slate-400">{u.email}</td>
                    <td className="py-3 px-2">
                      <span className={u.role === "admin" ? "badge-amber uppercase" : "badge-emerald uppercase"}>
                        {u.role}
                      </span>
                    </td>
                    <td className="py-3 px-2 text-slate-400">{new Date(u.date_joined).toLocaleDateString()}</td>
                    <td className="py-3 px-2 text-right space-x-2">
                      <button
                        onClick={() => handleToggleRole(u)}
                        className="btn-outline text-[10px] py-1 px-2 text-slate-300"
                        title="Toggle role"
                      >
                        Toggle Role
                      </button>
                      <button
                        onClick={() => handleDeleteUser(u.id)}
                        className="p-1.5 text-slate-500 hover:text-rose-400 transition"
                        title="Delete user"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 3: Workouts */}
      {tab === "workouts" && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-lg font-bold text-white">System Workout Catalog ({workouts.length})</h2>
            <button className="btn-emerald text-xs" onClick={() => setWorkoutModalOpen(true)}>
              <Plus className="w-4 h-4" /> Add System Workout
            </button>
          </div>

          <div className="glass-card p-6 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400 uppercase tracking-wider">
                  <th className="py-3 px-2">Title</th>
                  <th className="py-3 px-2">Category</th>
                  <th className="py-3 px-2">Difficulty</th>
                  <th className="py-3 px-2">Duration</th>
                  <th className="py-3 px-2">Est. Calories</th>
                  <th className="py-3 px-2 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {workouts.map((w) => (
                  <tr key={w.id} className="hover:bg-slate-900/40 transition">
                    <td className="py-3 px-2 font-bold text-white">{w.title}</td>
                    <td className="py-3 px-2 capitalize"><span className="badge-violet">{w.category}</span></td>
                    <td className="py-3 px-2 capitalize"><span className="badge-amber">{w.difficulty}</span></td>
                    <td className="py-3 px-2 text-slate-300">{w.duration_minutes} min</td>
                    <td className="py-3 px-2 font-bold text-emerald-400">{w.calories_burned} kcal</td>
                    <td className="py-3 px-2 text-right">
                      <button
                        onClick={() => deleteWorkout(w.id)}
                        className="p-1.5 text-slate-500 hover:text-rose-400 transition"
                        title="Delete workout"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add Workout Modal */}
      <Modal open={workoutModalOpen} onClose={() => setWorkoutModalOpen(false)} title="Add System Workout">
        <form onSubmit={createWorkout} className="space-y-4">
          <div>
            <label className="label">Title</label>
            <input
              className="input-field"
              value={workoutForm.title}
              onChange={(e) => setWorkoutForm({ ...workoutForm, title: e.target.value })}
              required
            />
          </div>
          <div>
            <label className="label">Description</label>
            <textarea
              className="input-field min-h-[70px]"
              value={workoutForm.description}
              onChange={(e) => setWorkoutForm({ ...workoutForm, description: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Category</label>
              <select
                className="input-field"
                value={workoutForm.category}
                onChange={(e) => setWorkoutForm({ ...workoutForm, category: e.target.value as WorkoutCategory })}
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
                value={workoutForm.difficulty}
                onChange={(e) => setWorkoutForm({ ...workoutForm, difficulty: e.target.value })}
              >
                <option value="beginner">Beginner</option>
                <option value="intermediate">Intermediate</option>
                <option value="advanced">Advanced</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Duration (min)</label>
              <input
                type="number"
                className="input-field"
                value={workoutForm.duration_minutes}
                onChange={(e) => setWorkoutForm({ ...workoutForm, duration_minutes: e.target.value })}
              />
            </div>
            <div>
              <label className="label">Calories Burned</label>
              <input
                type="number"
                className="input-field"
                value={workoutForm.calories_burned}
                onChange={(e) => setWorkoutForm({ ...workoutForm, calories_burned: e.target.value })}
              />
            </div>
          </div>

          <button type="submit" className="btn-emerald w-full py-2.5">
            Add to System Catalog
          </button>
        </form>
      </Modal>
    </div>
  );
}

export default function AdminDashboardPage() {
  return (
    <ProtectedRoute adminOnly>
      <Layout>
        <AdminDashboardContent />
      </Layout>
    </ProtectedRoute>
  );
}
