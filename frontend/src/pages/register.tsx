import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import { useAuth } from "@/context/AuthContext";
import { Flame, ArrowRight } from "lucide-react";

export default function RegisterPage() {
  const { register } = useAuth();
  const router = useRouter();
  const [form, setForm] = useState({
    username: "",
    email: "",
    password: "",
    first_name: "",
    last_name: "",
    height_cm: "175",
    weight_kg: "70",
    target_weight_kg: "68",
    age: "25",
    gender: "male",
    activity_level: "moderate",
    fitness_goal: "weight_loss",
  });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const update = (key: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm((prev) => ({ ...prev, [key]: e.target.value }));

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const payload: Record<string, unknown> = { ...form };
      ["height_cm", "weight_kg", "target_weight_kg", "age"].forEach((key) => {
        if (payload[key] === "") delete payload[key];
        else payload[key] = Number(payload[key]);
      });

      await register(payload);
      router.push("/dashboard");
    } catch (err: any) {
      const data = err?.response?.data;
      if (!data) {
        setError("Could not register. Please check your network connection.");
      } else if (typeof data === "string") {
        setError(data);
      } else if (data.detail) {
        setError(data.detail);
      } else {
        const entries = Object.entries(data);
        if (entries.length > 0) {
          const [field, val] = entries[0];
          const fieldName = field.replace("_", " ");
          const msg = Array.isArray(val) ? val[0] : String(val);
          setError(`${fieldName.charAt(0).toUpperCase() + fieldName.slice(1)}: ${msg}`);
        } else {
          setError("Could not register. Please check your details.");
        }
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col justify-center items-center px-4 py-12 relative overflow-hidden">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[550px] h-[350px] bg-emerald-500/10 rounded-full blur-[110px] pointer-events-none" />

      <div className="w-full max-w-xl relative z-10">
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2 group mb-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-tr from-emerald-500 to-teal-400 text-slate-950 font-black shadow-xl shadow-emerald-500/25">
              <Flame className="w-6 h-6 fill-slate-950" />
            </div>
            <span className="text-3xl font-black tracking-tight text-white">FitTrack</span>
          </Link>
          <p className="text-sm text-slate-400">Join FitTrack to start your personalized fitness & macro journey</p>
        </div>

        <div className="glass-card p-8 border-slate-800 shadow-2xl">
          {error && (
            <div className="mb-5 p-3.5 rounded-xl border border-rose-500/30 bg-rose-500/10 text-xs font-semibold text-rose-300">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="label">First name</label>
                <input className="input-field" placeholder="John" value={form.first_name} onChange={update("first_name")} />
              </div>
              <div>
                <label className="label">Last name</label>
                <input className="input-field" placeholder="Doe" value={form.last_name} onChange={update("last_name")} />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="label">Username *</label>
                <input className="input-field" placeholder="fit_hero" value={form.username} onChange={update("username")} required />
              </div>
              <div>
                <label className="label">Email *</label>
                <input type="email" className="input-field" placeholder="john@example.com" value={form.email} onChange={update("email")} required />
              </div>
            </div>

            <div>
              <label className="label">Password (min 8 characters) *</label>
              <input
                type="password"
                className="input-field"
                placeholder="••••••••"
                value={form.password}
                onChange={update("password")}
                minLength={8}
                required
              />
            </div>

            <div className="pt-3 border-t border-slate-800">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-400 block mb-3">
                Fitness & Biological Parameters
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="label">Height (cm)</label>
                  <input type="number" className="input-field" value={form.height_cm} onChange={update("height_cm")} />
                </div>
                <div>
                  <label className="label">Weight (kg)</label>
                  <input type="number" className="input-field" value={form.weight_kg} onChange={update("weight_kg")} />
                </div>
                <div>
                  <label className="label">Target (kg)</label>
                  <input type="number" className="input-field" value={form.target_weight_kg} onChange={update("target_weight_kg")} />
                </div>
                <div>
                  <label className="label">Age</label>
                  <input type="number" className="input-field" value={form.age} onChange={update("age")} />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="label">Gender</label>
                <select className="input-field" value={form.gender} onChange={update("gender")}>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                </select>
              </div>
              <div>
                <label className="label">Activity Level</label>
                <select className="input-field" value={form.activity_level} onChange={update("activity_level")}>
                  <option value="sedentary">Sedentary (1.2x)</option>
                  <option value="light">Light (1.375x)</option>
                  <option value="moderate">Moderate (1.55x)</option>
                  <option value="very_active">Very Active (1.725x)</option>
                </select>
              </div>
              <div>
                <label className="label">Fitness Goal</label>
                <select className="input-field" value={form.fitness_goal} onChange={update("fitness_goal")}>
                  <option value="weight_loss">Weight Loss</option>
                  <option value="maintenance">Maintenance</option>
                  <option value="muscle_gain">Muscle Gain</option>
                </select>
              </div>
            </div>

            <button type="submit" className="btn-emerald w-full py-3 mt-4" disabled={submitting}>
              {submitting ? "Creating Profile..." : "Complete Registration"} <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        </div>

        <p className="mt-6 text-center text-xs text-slate-400">
          Already registered?{" "}
          <Link href="/login" className="font-semibold text-emerald-400 hover:underline">
            Log in to account
          </Link>
        </p>
      </div>
    </div>
  );
}
