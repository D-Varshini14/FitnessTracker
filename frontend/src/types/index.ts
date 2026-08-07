export type Role = "user" | "admin";

export interface User {
  id: number;
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  role: Role;
  date_joined: string;
}

export type ActivityLevel = "sedentary" | "light" | "moderate" | "very_active" | "extra_active";
export type FitnessGoal = "weight_loss" | "maintenance" | "muscle_gain";

export interface Profile {
  id: number;
  username: string;
  email: string;
  height_cm: number | null;
  weight_kg: number | null;
  target_weight_kg: number | null;
  age: number | null;
  gender: "male" | "female" | "other" | "";
  activity_level: ActivityLevel;
  fitness_goal: FitnessGoal;
  daily_step_goal: number;
  weekly_workout_goal: number;
  bmi: number | null;
  bmi_category: string | null;
  bmr: number | null;
  tdee: number | null;
  target_calories: number;
  target_protein_g: number;
  target_carbs_g: number;
  target_fats_g: number;
  target_fiber_g: number;
  target_water_ml: number;
  created_at: string;
  updated_at: string;
}

export interface NutritionRecommendation {
  fitness_goal: FitnessGoal;
  bmr: number | null;
  tdee: number | null;
  target_calories: number;
  target_protein_g: number;
  target_carbs_g: number;
  target_fats_g: number;
  target_fiber_g: number;
  target_water_ml: number;
  recommendations: string[];
  suggested_meals: SuggestedMeal[];
}

export interface SuggestedMeal {
  name: string;
  meal_type: MealType;
  calories: number;
  protein_g: number;
  carbs_g: number;
  fats_g: number;
  fiber_g: number;
  description: string;
}

export type WorkoutCategory = "cardio" | "strength" | "yoga";
export type Difficulty = "beginner" | "intermediate" | "advanced";

export interface Workout {
  id: number;
  title: string;
  description: string;
  category: WorkoutCategory;
  difficulty: Difficulty;
  duration_minutes: number;
  calories_burned: number;
  image_url: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface WorkoutHistoryEntry {
  id: number;
  workout: number;
  workout_title: string;
  workout_category: WorkoutCategory;
  calories_burned: number;
  status: "completed";
  completed_at: string;
  notes: string;
}

export type MealType = "breakfast" | "lunch" | "dinner" | "snack";

export interface Meal {
  id: number;
  name: string;
  meal_type: MealType;
  calories: number;
  protein_g: number;
  carbs_g: number;
  fats_g: number;
  fiber_g: number;
  date: string;
  created_at: string;
}

export interface WaterLog {
  id: number;
  amount_ml: number;
  date: string;
  created_at: string;
}

export interface WeightLog {
  id: number;
  weight_kg: number;
  date: string;
  notes: string;
  created_at: string;
}

export interface HealthInsight {
  type: "warning" | "success" | "info";
  title: string;
  message: string;
}

export interface DashboardData {
  welcome_message: string;
  current_weight_kg: number | null;
  target_weight_kg: number | null;
  height_cm: number | null;
  age: number | null;
  gender: string;
  activity_level: ActivityLevel;
  fitness_goal: FitnessGoal;
  bmi: number | null;
  bmi_category: string | null;
  bmr: number | null;
  tdee: number | null;
  health_score: number;
  active_streak_days: number;
  unlocked_badges_count: number;
  targets: {
    calories: number;
    protein_g: number;
    carbs_g: number;
    fats_g: number;
    fiber_g: number;
    water_ml: number;
    step_goal: number;
    weekly_workout_goal: number;
  };
  today_actuals: {
    water_ml: number;
    calories: number;
    protein_g: number;
    carbs_g: number;
    fats_g: number;
    fiber_g: number;
  };
  workout_summary: {
    total_completed: number;
    completed_this_week: number;
    last_completed: { workout__title: string; completed_at: string } | null;
  };
  latest_weight_log: { weight_kg: number; date: string } | null;
  health_insights: HealthInsight[];
}

export interface AnalyticsTrendItem {
  date: string;
  calories: number;
  protein_g: number;
  carbs_g: number;
  fats_g: number;
  water_ml: number;
  workouts: number;
  weight_kg: number | null;
}

export interface AnalyticsData {
  days: number;
  trends: AnalyticsTrendItem[];
}

export interface Badge {
  id: number;
  name: string;
  code: string;
  description: string;
  icon: string;
  category: string;
  unlocked?: boolean;
}

export interface UserBadge {
  id: number;
  badge: Badge;
  unlocked_at: string;
}

export interface Challenge {
  id: number;
  title: string;
  description: string;
  category: string;
  target_value: number;
  unit: string;
  duration_days: number;
  reward_badge: Badge | null;
  is_active: boolean;
}

export interface UserChallenge {
  id: number;
  challenge: Challenge;
  progress: number;
  status: "in_progress" | "completed";
  joined_at: string;
  completed_at: string | null;
}

export interface Reminder {
  id: number;
  title: string;
  reminder_type: "water" | "workout" | "meal" | "weigh_in" | "stretching";
  time: string;
  days: string;
  is_enabled: boolean;
  created_at?: string;
}

export interface AdminDashboardData {
  total_users: number;
  total_admins: number;
  total_workouts: number;
  total_workouts_completed: number;
  total_meals_logged: number;
  total_weight_logs: number;
  workouts_by_category: { category: WorkoutCategory; count: number }[];
  most_completed_workouts: { workout__title: string; count: number }[];
}

export interface Paginated<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}
