import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import { useAuth } from "@/context/AuthContext";
import {
  Flame,
  Activity,
  Dumbbell,
  Utensils,
  Trophy,
  LineChart,
  ArrowRight,
  CheckCircle2,
  Zap,
  ShieldCheck,
  Calculator,
} from "lucide-react";

export default function Home() {
  const { user } = useAuth();
  const router = useRouter();

  // Interactive dynamic BMR/TDEE calculator state on landing page
  const [calcAge, setCalcAge] = useState(25);
  const [calcGender, setCalcGender] = useState<"male" | "female">("male");
  const [calcHeight, setCalcHeight] = useState(175);
  const [calcWeight, setCalcWeight] = useState(70);
  const [calcActivity, setCalcActivity] = useState(1.55); // Moderate
  const [calcGoal, setCalcGoal] = useState<"loss" | "maintain" | "gain">("loss");

  // Calculations
  const baseBmr =
    calcGender === "male"
      ? 10 * calcWeight + 6.25 * calcHeight - 5 * calcAge + 5
      : 10 * calcWeight + 6.25 * calcHeight - 5 * calcAge - 161;
  const tdee = Math.round(baseBmr * calcActivity);
  const targetCals =
    calcGoal === "loss" ? Math.max(1200, tdee - 500) : calcGoal === "gain" ? tdee + 400 : tdee;
  const targetProtein = Math.round(calcWeight * (calcGoal === "gain" ? 2.2 : calcGoal === "loss" ? 2.0 : 1.8));

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 selection:bg-emerald-500 selection:text-slate-950">
      {/* Header Bar */}
      <header className="border-b border-slate-900 bg-slate-950/80 backdrop-blur-xl sticky top-0 z-50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-400 text-slate-950 font-black shadow-lg shadow-emerald-500/20">
              <Flame className="w-6 h-6 fill-slate-950" />
            </div>
            <span className="text-2xl font-black tracking-tight text-white">FitTrack</span>
          </div>

          <div className="flex items-center gap-3">
            {user ? (
              <Link href="/dashboard" className="btn-emerald">
                Go to Dashboard <ArrowRight className="w-4 h-4" />
              </Link>
            ) : (
              <>
                <Link href="/login" className="btn-ghost">
                  Sign In
                </Link>
                <Link href="/register" className="btn-emerald">
                  Get Started <ArrowRight className="w-4 h-4" />
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative pt-16 pb-20 px-4 sm:px-6 overflow-hidden">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-gradient-to-tr from-emerald-500/20 to-cyan-500/10 rounded-full blur-[120px] pointer-events-none" />

        <div className="mx-auto max-w-5xl text-center flex flex-col items-center gap-6 relative z-10">
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-4 py-1.5 text-xs font-semibold text-emerald-400 shadow-inner">
            <Zap className="w-4 h-4" /> Production-Ready Fitness & Macro Intelligence Platform
          </div>

          <h1 className="text-4xl sm:text-6xl font-black tracking-tight text-white leading-tight">
            Master Your Fitness with <br />
            <span className="bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-400 bg-clip-text text-transparent">
              Precision Macro Intelligence
            </span>
          </h1>

          <p className="text-lg sm:text-xl text-slate-400 max-w-2xl font-normal leading-relaxed">
            Automated BMR & TDEE calculations, dynamic macro targets, personalized meal suggestions, workout tracking, fitness challenges, and real-time health analytics.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-4 pt-4">
            <Link href="/register" className="btn-emerald text-base px-8 py-3.5 shadow-xl shadow-emerald-500/25">
              Start Free Trial <ArrowRight className="w-5 h-5" />
            </Link>
            <Link href="/login" className="btn-outline text-base px-8 py-3.5">
              Demo Login Account
            </Link>
          </div>

          {/* Highlights */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-12 w-full max-w-4xl text-left">
            {[
              { label: "BMR & TDEE Engine", desc: "Scientific Mifflin-St Jeor formulas", icon: Calculator },
              { label: "Personalized Meals", desc: "Goal-tailored protein & carb plans", icon: Utensils },
              { label: "Workout Studio", desc: "Live timer & calorie burn tracker", icon: Dumbbell },
              { label: "Badges & Streaks", desc: "Milestones & fitness challenges", icon: Trophy },
            ].map((item, idx) => {
              const Icon = item.icon;
              return (
                <div key={idx} className="glass-card p-4 flex flex-col gap-2">
                  <Icon className="w-6 h-6 text-emerald-400" />
                  <span className="text-sm font-bold text-white">{item.label}</span>
                  <span className="text-xs text-slate-400">{item.desc}</span>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Interactive Macro Calculator Demo Section */}
      <section className="py-16 px-4 sm:px-6 bg-slate-900/60 border-y border-slate-900 relative">
        <div className="mx-auto max-w-6xl">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-extrabold text-white">Instant Macro & Calorie Calculator</h2>
            <p className="text-slate-400 text-sm mt-2">
              Try our algorithm below — adjust your parameters to instantly see your daily requirements.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Input Form */}
            <div className="lg:col-span-7 glass-card p-6 sm:p-8 flex flex-col gap-6">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <Calculator className="w-5 h-5 text-emerald-400" /> Your Biological Parameters
              </h3>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                <div>
                  <label className="label">Gender</label>
                  <select
                    value={calcGender}
                    onChange={(e) => setCalcGender(e.target.value as "male" | "female")}
                    className="input-field"
                  >
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                  </select>
                </div>
                <div>
                  <label className="label">Age</label>
                  <input
                    type="number"
                    value={calcAge}
                    onChange={(e) => setCalcAge(Number(e.target.value))}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="label">Height (cm)</label>
                  <input
                    type="number"
                    value={calcHeight}
                    onChange={(e) => setCalcHeight(Number(e.target.value))}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="label">Weight (kg)</label>
                  <input
                    type="number"
                    value={calcWeight}
                    onChange={(e) => setCalcWeight(Number(e.target.value))}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="label">Activity Level</label>
                  <select
                    value={calcActivity}
                    onChange={(e) => setCalcActivity(Number(e.target.value))}
                    className="input-field"
                  >
                    <option value={1.2}>Sedentary (1.2x)</option>
                    <option value={1.375}>Lightly Active (1.375x)</option>
                    <option value={1.55}>Moderately Active (1.55x)</option>
                    <option value={1.725}>Very Active (1.725x)</option>
                  </select>
                </div>
                <div>
                  <label className="label">Fitness Goal</label>
                  <select
                    value={calcGoal}
                    onChange={(e) => setCalcGoal(e.target.value as "loss" | "maintain" | "gain")}
                    className="input-field"
                  >
                    <option value="loss">Weight Loss (-500 kcal)</option>
                    <option value="maintain">Maintenance</option>
                    <option value="gain">Muscle Gain (+400 kcal)</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Calculated Output Card */}
            <div className="lg:col-span-5 glass-card p-6 sm:p-8 border-emerald-500/40 glow-emerald flex flex-col gap-6 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 rounded-full blur-2xl pointer-events-none" />

              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">Calculated Metrics</span>
                <h4 className="text-2xl font-black text-white mt-1">Your Daily Nutrition Target</h4>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="bg-slate-950/70 p-4 rounded-xl border border-slate-800">
                  <span className="text-xs text-slate-400 block">Basal Metabolic (BMR)</span>
                  <span className="text-2xl font-bold text-white">{Math.round(baseBmr)}</span>
                  <span className="text-[10px] text-slate-500 block">kcal/day</span>
                </div>
                <div className="bg-slate-950/70 p-4 rounded-xl border border-slate-800">
                  <span className="text-xs text-slate-400 block">Daily Expenditure (TDEE)</span>
                  <span className="text-2xl font-bold text-cyan-400">{tdee}</span>
                  <span className="text-[10px] text-slate-500 block">kcal/day</span>
                </div>
              </div>

              <div className="bg-gradient-to-r from-emerald-950/80 to-teal-950/80 p-5 rounded-xl border border-emerald-500/30 flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">Target Calories</span>
                  <div className="text-3xl font-black text-white">{targetCals} <span className="text-xs font-semibold text-slate-400">kcal/day</span></div>
                </div>
                <div className="text-right">
                  <span className="text-xs font-bold uppercase tracking-wider text-amber-400">Target Protein</span>
                  <div className="text-2xl font-bold text-amber-300">{targetProtein}g</div>
                </div>
              </div>

              <Link href="/register" className="btn-emerald text-center justify-center">
                Create Account to Lock In Targets <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-4 text-center text-xs text-slate-500 border-t border-slate-900">
        FitTrack Production Platform — Built for Performance, Precision & Results.
      </footer>
    </div>
  );
}
