import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import Layout from "@/components/Layout";
import ProtectedRoute from "@/components/ProtectedRoute";
import { ToastContainer, ToastMessage } from "@/components/Toast";
import { workoutApi } from "@/lib/api";
import { Workout, WorkoutHistoryEntry } from "@/types";
import {
  ArrowLeft,
  Clock,
  Flame,
  Play,
  Pause,
  RotateCcw,
  CheckCircle2,
  Dumbbell,
  Calendar,
  Sparkles,
} from "lucide-react";

function WorkoutDetailContent() {
  const router = useRouter();
  const { id } = router.query;

  const [workout, setWorkout] = useState<Workout | null>(null);
  const [history, setHistory] = useState<WorkoutHistoryEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // Live Timer State
  const [timerSeconds, setTimerSeconds] = useState(0);
  const [timerActive, setTimerActive] = useState(false);
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const addToast = (type: "success" | "error" | "info", text: string) => {
    setToasts((prev) => [...prev, { id: Date.now().toString(), type, text }]);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const loadData = (workoutId: number) => {
    setLoading(true);
    Promise.all([workoutApi.getWorkout(workoutId), workoutApi.getHistory()])
      .then(([wData, hData]) => {
        setWorkout(wData);
        setHistory((hData || []).filter((h: WorkoutHistoryEntry) => h.workout === workoutId));
      })
      .catch(() => addToast("error", "Failed to load workout details."))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    if (id) {
      loadData(Number(id));
    }
  }, [id]);

  // Timer Effect
  useEffect(() => {
    let interval: any = null;
    if (timerActive) {
      interval = setInterval(() => {
        setTimerSeconds((prev) => prev + 1);
      }, 1000);
    } else {
      clearInterval(interval);
    }
    return () => clearInterval(interval);
  }, [timerActive]);

  const handleFinishWorkout = async () => {
    if (!workout) return;
    setSubmitting(true);
    try {
      await workoutApi.logCompletedWorkout({
        workout: workout.id,
        notes: notes || `Completed ${Math.round(timerSeconds / 60)} min workout session.`,
      });
      addToast("success", `Workout "${workout.title}" completed & saved!`);
      setTimerActive(false);
      setTimerSeconds(0);
      setNotes("");
      loadData(workout.id);
    } catch {
      addToast("error", "Failed to log workout completion.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading && !workout) {
    return <div className="flex h-48 items-center justify-center text-slate-400 text-sm">Loading workout session...</div>;
  }

  if (!workout) return <div className="text-slate-400 text-sm">Workout routine not found.</div>;

  // Calorie estimation while live session is running
  const calPerSec = workout.calories_burned / (workout.duration_minutes * 60 || 1800);
  const liveCalsBurned = Math.round(timerSeconds * calPerSec);

  const formatTimer = (sec: number) => {
    const mins = Math.floor(sec / 60);
    const remainingSec = sec % 60;
    return `${mins.toString().padStart(2, "0")}:${remainingSec.toString().padStart(2, "0")}`;
  };

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      <ToastContainer toasts={toasts} onClose={removeToast} />

      <button
        onClick={() => router.push("/workouts")}
        className="text-xs font-semibold text-slate-400 hover:text-white flex items-center gap-1.5 transition"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Workouts Studio
      </button>

      {/* Hero Header */}
      <div className="glass-card overflow-hidden relative border-slate-800">
        {workout.image_url && (
          <div className="h-56 w-full relative">
            <img src={workout.image_url} alt={workout.title} className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/60 to-transparent" />
          </div>
        )}

        <div className="p-6 sm:p-8 space-y-4">
          <div className="flex items-center gap-2">
            <span className="badge-violet uppercase">{workout.category}</span>
            <span className="badge-amber uppercase">{workout.difficulty}</span>
          </div>

          <h1 className="text-3xl font-black text-white">{workout.title}</h1>
          <p className="text-sm text-slate-300 leading-relaxed max-w-2xl">{workout.description}</p>

          <div className="flex items-center gap-6 text-xs font-bold text-slate-300 pt-2">
            <span className="flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-cyan-400" /> Target Duration: {workout.duration_minutes} min
            </span>
            <span className="flex items-center gap-1.5">
              <Flame className="w-4 h-4 text-amber-400" /> Target Calories: {workout.calories_burned} kcal
            </span>
          </div>
        </div>
      </div>

      {/* Live Interactive Workout Session Controller */}
      <div className="glass-card p-6 sm:p-8 border-emerald-500/40 glow-emerald flex flex-col items-center justify-center gap-6 text-center">
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-emerald-400" />
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">Live Session Timer</span>
        </div>

        <div className="text-5xl font-black text-white tracking-widest font-mono">
          {formatTimer(timerSeconds)}
        </div>

        <div className="flex items-center gap-4 text-xs font-semibold text-slate-400">
          <span>Est. Burned: <strong className="text-amber-400 text-base">{liveCalsBurned}</strong> kcal</span>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setTimerActive(!timerActive)}
            className={`btn-emerald py-3 px-6 text-sm flex items-center gap-2 ${
              timerActive ? "from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500" : ""
            }`}
          >
            {timerActive ? (
              <>
                <Pause className="w-4 h-4" /> Pause Timer
              </>
            ) : (
              <>
                <Play className="w-4 h-4" /> Start Workout Session
              </>
            )}
          </button>

          <button
            onClick={() => {
              setTimerActive(false);
              setTimerSeconds(0);
            }}
            className="btn-outline py-3 px-4 text-slate-400"
            title="Reset Timer"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>

        <div className="w-full max-w-md pt-4 border-t border-slate-800 space-y-3 text-left">
          <label className="label">Session Notes (Optional)</label>
          <input
            className="input-field text-xs"
            placeholder="e.g. Completed 4 sets, felt great endurance!"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
          <button
            onClick={handleFinishWorkout}
            disabled={submitting}
            className="btn-emerald w-full py-3 text-sm flex items-center justify-center gap-2"
          >
            <CheckCircle2 className="w-5 h-5" />
            {submitting ? "Logging Completion..." : "Complete & Save Workout"}
          </button>
        </div>
      </div>

      {/* Completion History for this Workout */}
      <div className="glass-card p-6 space-y-4">
        <h3 className="text-base font-bold text-white flex items-center gap-2">
          <Calendar className="w-5 h-5 text-cyan-400" /> Your History for this Workout ({history.length})
        </h3>

        {history.length === 0 ? (
          <p className="text-xs text-slate-400 italic">No completed entries logged for this workout yet.</p>
        ) : (
          <div className="space-y-2">
            {history.map((h) => (
              <div key={h.id} className="bg-slate-950/60 p-3.5 rounded-xl border border-slate-800 flex items-center justify-between text-xs">
                <div className="flex items-center gap-3">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <div>
                    <span className="font-semibold text-white">{new Date(h.completed_at).toLocaleString()}</span>
                    {h.notes && <p className="text-[11px] text-slate-400 mt-0.5">{h.notes}</p>}
                  </div>
                </div>
                <span className="badge-emerald font-bold">Completed</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default function WorkoutDetailPage() {
  return (
    <ProtectedRoute>
      <Layout>
        <WorkoutDetailContent />
      </Layout>
    </ProtectedRoute>
  );
}
