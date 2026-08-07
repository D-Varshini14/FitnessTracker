import { FormEvent, useEffect, useState } from "react";
import Layout from "@/components/Layout";
import ProtectedRoute from "@/components/ProtectedRoute";
import Modal from "@/components/Modal";
import { ToastContainer, ToastMessage } from "@/components/Toast";
import { reminderApi } from "@/lib/api";
import { Reminder } from "@/types";
import {
  Bell,
  Clock,
  Plus,
  Trash2,
  CheckCircle2,
  Droplets,
  Dumbbell,
  Utensils,
  Scale,
  ShieldCheck,
} from "lucide-react";

export default function RemindersPage() {
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [loading, setLoading] = useState(true);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [modalOpen, setModalOpen] = useState(false);

  const [form, setForm] = useState({
    title: "",
    reminder_type: "water" as Reminder["reminder_type"],
    time: "08:00",
    days: "Mon,Tue,Wed,Thu,Fri,Sat,Sun",
    is_enabled: true,
  });

  const addToast = (type: "success" | "error" | "info", text: string) => {
    setToasts((prev) => [...prev, { id: Date.now().toString(), type, text }]);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const loadReminders = () => {
    setLoading(true);
    reminderApi
      .getReminders()
      .then((res) => {
        const list = Array.isArray(res) ? res : (res as any)?.results || [];
        setReminders(list);
      })
      .catch(() => addToast("error", "Failed to load reminders."))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadReminders();
  }, []);

  const handleToggle = async (r: Reminder) => {
    try {
      await reminderApi.updateReminder(r.id, { is_enabled: !r.is_enabled });
      addToast("success", `Reminder ${!r.is_enabled ? "enabled" : "disabled"}.`);
      loadReminders();
    } catch {
      addToast("error", "Failed to toggle reminder.");
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await reminderApi.deleteReminder(id);
      addToast("info", "Reminder deleted.");
      loadReminders();
    } catch {
      addToast("error", "Failed to delete reminder.");
    }
  };

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await reminderApi.createReminder(form);
      addToast("success", `Reminder "${form.title}" created!`);
      setModalOpen(false);
      setForm({
        title: "",
        reminder_type: "water",
        time: "08:00",
        days: "Mon,Tue,Wed,Thu,Fri,Sat,Sun",
        is_enabled: true,
      });
      loadReminders();
    } catch {
      addToast("error", "Failed to create reminder.");
    }
  };

  const requestBrowserPermission = () => {
    if (typeof window !== "undefined" && "Notification" in window) {
      Notification.requestPermission().then((perm) => {
        if (perm === "granted") {
          addToast("success", "Browser notifications permission granted! Alerts enabled.");
        } else {
          addToast("info", "Browser notification permission denied or dismissed.");
        }
      });
    } else {
      addToast("error", "Browser notifications are not supported in this environment.");
    }
  };

  const typeIcons: Record<string, any> = {
    water: Droplets,
    workout: Dumbbell,
    meal: Utensils,
    weigh_in: Scale,
    stretching: Bell,
  };

  const safeReminders = Array.isArray(reminders) ? reminders : [];

  return (
    <ProtectedRoute>
      <Layout>
        <div className="space-y-8 max-w-4xl mx-auto">
          <ToastContainer toasts={toasts} onClose={removeToast} />

          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-3xl font-black text-white tracking-tight flex items-center gap-2">
                Smart Fitness Reminders <Bell className="w-6 h-6 text-cyan-400" />
              </h1>
              <p className="text-sm text-slate-400 mt-1">
                Configure automated hydration alarms, workout timers, and meal logging notifications.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button onClick={requestBrowserPermission} className="btn-outline text-xs">
                Enable Browser Alerts
              </button>
              <button onClick={() => setModalOpen(true)} className="btn-emerald text-xs">
                <Plus className="w-4 h-4" /> Add Reminder
              </button>
            </div>
          </div>

          {/* Reminders List */}
          {loading ? (
            <p className="text-xs text-slate-400">Loading reminders...</p>
          ) : safeReminders.length === 0 ? (
            <div className="glass-card p-12 text-center text-slate-400 space-y-3">
              <Bell className="w-10 h-10 mx-auto text-slate-600" />
              <p className="text-base font-semibold text-white">No active reminders configured.</p>
              <button onClick={() => setModalOpen(true)} className="btn-emerald text-xs">
                Create Your First Reminder
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {safeReminders.map((r) => {
                const Icon = typeIcons[r.reminder_type] || Bell;
                return (
                  <div
                    key={r.id}
                    className={`glass-card p-4 sm:p-5 flex items-center justify-between gap-4 transition ${
                      r.is_enabled ? "border-slate-800" : "opacity-50"
                    }`}
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-11 h-11 rounded-2xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400 shrink-0">
                        <Icon className="w-5 h-5" />
                      </div>

                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="text-sm font-bold text-white">{r.title}</h3>
                          <span className="badge-cyan capitalize text-[10px]">{r.reminder_type}</span>
                        </div>
                        <p className="text-xs text-slate-400 mt-0.5 flex items-center gap-2">
                          <Clock className="w-3.5 h-3.5 text-slate-500" /> Time: <strong className="text-slate-200">{r.time}</strong> &middot; Days: {r.days}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => handleToggle(r)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                          r.is_enabled
                            ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                            : "bg-slate-800 text-slate-400"
                        }`}
                      >
                        {r.is_enabled ? "ENABLED" : "DISABLED"}
                      </button>

                      <button
                        onClick={() => handleDelete(r.id)}
                        className="p-2 text-slate-500 hover:text-rose-400 transition"
                        title="Delete reminder"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Add Reminder Modal */}
          <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Create Fitness Reminder">
            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="label">Title</label>
                <input
                  className="input-field"
                  placeholder="e.g. Afternoon Water Hydration"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label">Type</label>
                  <select
                    className="input-field"
                    value={form.reminder_type}
                    onChange={(e) => setForm({ ...form, reminder_type: e.target.value as any })}
                  >
                    <option value="water">Hydration Warning</option>
                    <option value="workout">Workout Session</option>
                    <option value="meal">Meal Log Reminder</option>
                    <option value="weigh_in">Weigh-in Check</option>
                    <option value="stretching">Stretching Break</option>
                  </select>
                </div>

                <div>
                  <label className="label">Time (HH:MM)</label>
                  <input
                    type="time"
                    className="input-field"
                    value={form.time}
                    onChange={(e) => setForm({ ...form, time: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div>
                <label className="label">Days Schedule</label>
                <input
                  className="input-field text-xs"
                  placeholder="Mon,Tue,Wed,Thu,Fri,Sat,Sun"
                  value={form.days}
                  onChange={(e) => setForm({ ...form, days: e.target.value })}
                  required
                />
              </div>

              <button type="submit" className="btn-emerald w-full py-2.5">
                Save & Schedule Reminder
              </button>
            </form>
          </Modal>
        </div>
      </Layout>
    </ProtectedRoute>
  );
}
