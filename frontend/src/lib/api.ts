import axios, { AxiosError, InternalAxiosRequestConfig } from "axios";
import {
  User,
  Profile,
  NutritionRecommendation,
  Workout,
  WorkoutHistoryEntry,
  Meal,
  WaterLog,
  WeightLog,
  DashboardData,
  AnalyticsData,
  Badge,
  Challenge,
  UserChallenge,
  Reminder,
  AdminDashboardData,
  Paginated,
} from "../types";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000/api";

export const ACCESS_TOKEN_KEY = "fittrack_access_token";
export const REFRESH_TOKEN_KEY = "fittrack_refresh_token";

export const tokenStorage = {
  getAccess: () =>
    typeof window !== "undefined" ? localStorage.getItem(ACCESS_TOKEN_KEY) : null,
  getRefresh: () =>
    typeof window !== "undefined" ? localStorage.getItem(REFRESH_TOKEN_KEY) : null,
  setTokens: (access: string, refresh: string) => {
    localStorage.setItem(ACCESS_TOKEN_KEY, access);
    localStorage.setItem(REFRESH_TOKEN_KEY, refresh);
  },
  clear: () => {
    localStorage.removeItem(ACCESS_TOKEN_KEY);
    localStorage.removeItem(REFRESH_TOKEN_KEY);
  },
};

const api = axios.create({ baseURL: API_BASE_URL });

api.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = tokenStorage.getAccess();
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

let isRefreshing = false;
let pendingQueue: Array<() => void> = [];

api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & {
      _retry?: boolean;
    };

    if (
      error.response?.status === 401 &&
      originalRequest &&
      !originalRequest._retry &&
      tokenStorage.getRefresh()
    ) {
      originalRequest._retry = true;

      if (isRefreshing) {
        await new Promise<void>((resolve) => pendingQueue.push(resolve));
        return api(originalRequest);
      }

      isRefreshing = true;
      try {
        const refresh = tokenStorage.getRefresh();
        const { data } = await axios.post(`${API_BASE_URL}/auth/login/refresh/`, {
          refresh,
        });
        tokenStorage.setTokens(data.access, refresh as string);
        pendingQueue.forEach((cb) => cb());
        pendingQueue = [];
        return api(originalRequest);
      } catch (refreshError) {
        tokenStorage.clear();
        if (typeof window !== "undefined") window.location.href = "/login";
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  }
);

// --- Helper ---
export function unwrapList<T>(data: T[] | Paginated<T> | any): T[] {
  if (!data) return [];
  if (Array.isArray(data)) return data;
  if (data && Array.isArray(data.results)) return data.results;
  return [];
}

// --- API Methods ---
export const authApi = {
  getCurrentUser: () => api.get<User>("/auth/me/").then((r) => r.data),
  getAdminUsers: () => api.get<User[] | Paginated<User>>("/auth/admin/users/").then((r) => unwrapList<User>(r.data)),
  updateAdminUserRole: (id: number, role: "user" | "admin") =>
    api.put<User>(`/auth/admin/users/${id}/`, { role }).then((r) => r.data),
  deleteAdminUser: (id: number) => api.delete(`/auth/admin/users/${id}/`),
};

export const profileApi = {
  getProfile: () => api.get<Profile>("/profile/me/").then((r) => r.data),
  updateProfile: (data: Partial<Profile>) => api.patch<Profile>("/profile/me/", data).then((r) => r.data),
  getRecommendations: () => api.get<NutritionRecommendation>("/profile/recommendations/").then((r) => r.data),
};

export const dashboardApi = {
  getSummary: () => api.get<DashboardData>("/dashboard/").then((r) => r.data),
  getAnalytics: (days = 7) => api.get<AnalyticsData>(`/dashboard/analytics/?days=${days}`).then((r) => r.data),
  getAdminSummary: () => api.get<AdminDashboardData>("/dashboard/admin/").then((r) => r.data),
};

export const workoutApi = {
  getWorkouts: (params?: { category?: string; search?: string }) =>
    api.get<Paginated<Workout> | Workout[]>("/workouts/", { params }).then((r) => unwrapList<Workout>(r.data)),
  getWorkout: (id: number) => api.get<Workout>(`/workouts/${id}/`).then((r) => r.data),
  createWorkout: (data: Partial<Workout>) => api.post<Workout>("/workouts/", data).then((r) => r.data),
  updateWorkout: (id: number, data: Partial<Workout>) => api.put<Workout>(`/workouts/${id}/`, data).then((r) => r.data),
  deleteWorkout: (id: number) => api.delete(`/workouts/${id}/`),
  getHistory: () => api.get<WorkoutHistoryEntry[] | Paginated<WorkoutHistoryEntry>>("/workouts/history/").then((r) => unwrapList<WorkoutHistoryEntry>(r.data)),
  logCompletedWorkout: (data: { workout: number; notes?: string }) =>
    api.post<WorkoutHistoryEntry>("/workouts/history/", data).then((r) => r.data),
};

export const nutritionApi = {
  getMeals: (date?: string) =>
    api.get<Meal[] | Paginated<Meal>>("/nutrition/meals/", { params: { date } }).then((r) => unwrapList<Meal>(r.data)),
  logMeal: (data: Partial<Meal>) => api.post<Meal>("/nutrition/meals/", data).then((r) => r.data),
  deleteMeal: (id: number) => api.delete(`/nutrition/meals/${id}/`),
  getWaterLogs: (date?: string) =>
    api.get<WaterLog[] | Paginated<WaterLog>>("/nutrition/water/", { params: { date } }).then((r) => unwrapList<WaterLog>(r.data)),
  logWater: (amount_ml: number, dateStr: string) =>
    api.post<WaterLog>("/nutrition/water/", { amount_ml, date: dateStr }).then((r) => r.data),
  deleteWater: (id: number) => api.delete(`/nutrition/water/${id}/`),
};

export const weightApi = {
  getWeightLogs: () => api.get<WeightLog[] | Paginated<WeightLog>>("/weight/logs/").then((r) => unwrapList<WeightLog>(r.data)),
  logWeight: (data: { weight_kg: number; date: string; notes?: string }) =>
    api.post<WeightLog>("/weight/logs/", data).then((r) => r.data),
  deleteWeightLog: (id: number) => api.delete(`/weight/logs/${id}/`),
};

export const challengeApi = {
  getBadges: () => api.get<Badge[] | Paginated<Badge>>("/challenges/badges/").then((r) => unwrapList<Badge>(r.data)),
  getChallenges: () => api.get<Challenge[] | Paginated<Challenge>>("/challenges/").then((r) => unwrapList<Challenge>(r.data)),
  getMyChallenges: () => api.get<UserChallenge[] | Paginated<UserChallenge>>("/challenges/my/").then((r) => unwrapList<UserChallenge>(r.data)),
  joinChallenge: (id: number) => api.post<UserChallenge>(`/challenges/${id}/join/`).then((r) => r.data),
  evaluateBadges: () => api.post<{ message: string; newly_unlocked: string[] }>("/challenges/evaluate/").then((r) => r.data),
};

export const reminderApi = {
  getReminders: () => api.get<Reminder[] | Paginated<Reminder>>("/reminders/").then((r) => unwrapList<Reminder>(r.data)),
  createReminder: (data: Partial<Reminder>) => api.post<Reminder>("/reminders/", data).then((r) => r.data),
  updateReminder: (id: number, data: Partial<Reminder>) => api.patch<Reminder>(`/reminders/${id}/`, data).then((r) => r.data),
  deleteReminder: (id: number) => api.delete(`/reminders/${id}/`),
};

export default api;
