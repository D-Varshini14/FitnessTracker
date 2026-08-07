import { useEffect, useState } from "react";
import Layout from "@/components/Layout";
import ProtectedRoute from "@/components/ProtectedRoute";
import { ToastContainer, ToastMessage } from "@/components/Toast";
import { challengeApi } from "@/lib/api";
import { Challenge, Badge, UserChallenge } from "@/types";
import {
  Trophy,
  Award,
  Flame,
  Droplets,
  Dumbbell,
  CheckCircle2,
  Lock,
  Zap,
  ArrowRight,
  Sparkles,
  Scale,
  Activity,
  Utensils,
} from "lucide-react";

export default function ChallengesPage() {
  const [challenges, setChallenges] = useState<Challenge[]>([]);
  const [myChallenges, setMyChallenges] = useState<UserChallenge[]>([]);
  const [badges, setBadges] = useState<Badge[]>([]);
  const [loading, setLoading] = useState(true);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const addToast = (type: "success" | "error" | "info", text: string) => {
    setToasts((prev) => [...prev, { id: Date.now().toString(), type, text }]);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const loadData = () => {
    setLoading(true);
    Promise.all([
      challengeApi.getChallenges(),
      challengeApi.getMyChallenges(),
      challengeApi.getBadges(),
    ])
      .then(([cList, myCList, bList]) => {
        setChallenges(Array.isArray(cList) ? cList : (cList as any)?.results || []);
        setMyChallenges(Array.isArray(myCList) ? myCList : (myCList as any)?.results || []);
        setBadges(Array.isArray(bList) ? bList : (bList as any)?.results || []);
      })
      .catch(() => addToast("error", "Failed to load challenges & badges."))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleJoinChallenge = async (id: number) => {
    try {
      await challengeApi.joinChallenge(id);
      addToast("success", "Successfully joined challenge!");
      loadData();
    } catch {
      addToast("error", "Failed to join challenge.");
    }
  };

  const handleEvaluate = async () => {
    try {
      const res = await challengeApi.evaluateBadges();
      if (res.newly_unlocked.length > 0) {
        addToast("success", `Unlocked new badge(s): ${res.newly_unlocked.join(", ")}! 🎉`);
      } else {
        addToast("info", "Badges evaluated. Keep pushing to unlock your next milestone!");
      }
      loadData();
    } catch {
      addToast("error", "Failed to evaluate badges.");
    }
  };

  const iconMap: Record<string, any> = {
    flame: Flame,
    trophy: Trophy,
    award: Award,
    droplet: Droplets,
    utensils: Utensils,
    scale: Scale,
    dumbbell: Dumbbell,
    activity: Activity,
  };

  const safeChallenges = Array.isArray(challenges) ? challenges : [];
  const safeMyChallenges = Array.isArray(myChallenges) ? myChallenges : [];
  const safeBadges = Array.isArray(badges) ? badges : [];

  const joinedChallengeIds = new Set(
    safeMyChallenges.map((mc) => mc.challenge?.id).filter(Boolean)
  );

  return (
    <ProtectedRoute>
      <Layout>
        <div className="space-y-10">
          <ToastContainer toasts={toasts} onClose={removeToast} />

          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-3xl font-black text-white tracking-tight flex items-center gap-2">
                Fitness Challenges & Badges <Trophy className="w-6 h-6 text-amber-400" />
              </h1>
              <p className="text-sm text-slate-400 mt-1">
                Participate in active fitness quests, smash goals, and unlock achievement badges automatically!
              </p>
            </div>

            <button onClick={handleEvaluate} className="btn-emerald text-xs self-start sm:self-auto">
              <Sparkles className="w-4 h-4 text-amber-300" /> Evaluate Badges Now
            </button>
          </div>

          {/* Achievement Badges Showcase */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-extrabold text-white flex items-center gap-2">
                <Award className="w-5 h-5 text-amber-400" /> Milestone Badges Showcase
              </h2>
              <span className="badge-amber">
                {safeBadges.filter((b) => b.unlocked).length} / {safeBadges.length} Unlocked
              </span>
            </div>

            {loading ? (
              <p className="text-xs text-slate-400">Loading badges...</p>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-4">
                {safeBadges.map((b) => {
                  const Icon = iconMap[b.icon] || Trophy;
                  return (
                    <div
                      key={b.id}
                      className={`glass-card p-4 flex flex-col items-center justify-center text-center gap-2 transition ${
                        b.unlocked
                          ? "border-amber-500/40 bg-amber-500/10 shadow-lg shadow-amber-500/10 glow-amber"
                          : "opacity-50 grayscale"
                      }`}
                    >
                      <div
                        className={`w-12 h-12 rounded-2xl flex items-center justify-center ${
                          b.unlocked ? "bg-amber-500/20 text-amber-400" : "bg-slate-800 text-slate-500"
                        }`}
                      >
                        {b.unlocked ? <Icon className="w-6 h-6" /> : <Lock className="w-5 h-5" />}
                      </div>
                      <span className="text-xs font-bold text-white leading-tight">{b.name}</span>
                      <span className="text-[10px] text-slate-400 line-clamp-2">{b.description}</span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Active Challenges Catalog */}
          <div className="space-y-4">
            <h2 className="text-xl font-extrabold text-white flex items-center gap-2">
              <Zap className="w-5 h-5 text-emerald-400" /> Active Platform Quests & Challenges
            </h2>

            {loading ? (
              <p className="text-xs text-slate-400">Loading challenges...</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {safeChallenges.map((c) => {
                  const isJoined = joinedChallengeIds.has(c.id);
                  const userEntry = safeMyChallenges.find((mc) => mc.challenge?.id === c.id);
                  const progressPct = userEntry
                    ? Math.min(100, Math.round((userEntry.progress / Math.max(1, c.target_value)) * 100))
                    : 0;

                  return (
                    <div
                      key={c.id}
                      className={`glass-card p-6 flex flex-col justify-between space-y-4 ${
                        isJoined ? "border-emerald-500/30" : "border-slate-800"
                      }`}
                    >
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="badge-emerald capitalize">{c.category}</span>
                          <span className="text-xs font-semibold text-slate-400">{c.duration_days} Days Quest</span>
                        </div>

                        <h3 className="text-lg font-extrabold text-white">{c.title}</h3>
                        <p className="text-xs text-slate-400 leading-relaxed">{c.description}</p>
                      </div>

                      {/* Reward Badge */}
                      {c.reward_badge && (
                        <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800 flex items-center gap-3">
                          <Trophy className="w-5 h-5 text-amber-400 shrink-0" />
                          <div className="text-xs">
                            <span className="text-slate-400 block">Reward Badge:</span>
                            <span className="font-bold text-amber-300">{c.reward_badge.name}</span>
                          </div>
                        </div>
                      )}

                      {/* Progress or Join Button */}
                      {isJoined ? (
                        <div className="space-y-2">
                          <div className="flex justify-between text-xs font-semibold">
                            <span className="text-emerald-400">Progress Status</span>
                            <span className="text-white">{progressPct}% Complete</span>
                          </div>
                          <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
                            <div
                              style={{ width: `${progressPct}%` }}
                              className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full transition-all duration-500"
                            />
                          </div>
                        </div>
                      ) : (
                        <button
                          onClick={() => handleJoinChallenge(c.id)}
                          className="btn-emerald w-full py-2.5 text-xs flex items-center justify-center gap-2"
                        >
                          Join Challenge <ArrowRight className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </Layout>
    </ProtectedRoute>
  );
}
