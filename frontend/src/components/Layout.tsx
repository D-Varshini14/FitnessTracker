import { ReactNode } from "react";
import Navbar from "./Navbar";

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col selection:bg-emerald-500 selection:text-slate-950">
      <Navbar />
      <main className="mx-auto max-w-7xl w-full px-4 sm:px-6 py-8 flex-1">
        {children}
      </main>
      <footer className="border-t border-slate-900 bg-slate-950/60 py-6 text-center text-xs text-slate-500">
        <div className="mx-auto max-w-7xl px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <span className="font-semibold text-slate-400">
            FitTrack Production Platform © {new Date().getFullYear()} — Built for Peak Performance
          </span>
          <div className="flex gap-4 text-slate-400">
            <span>Dynamic Nutrition (BMR/TDEE)</span>
            <span>•</span>
            <span>Workout Tracking</span>
            <span>•</span>
            <span>Challenges & Badges</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
