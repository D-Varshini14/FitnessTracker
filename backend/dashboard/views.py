from datetime import date, timedelta

from django.contrib.auth import get_user_model
from django.db.models import Count, Sum
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from accounts.permissions import IsAdminRole
from challenges.models import UserBadge
from challenges.services import evaluate_user_badges
from nutrition.models import Meal, WaterLog
from profiles.models import Profile
from weight.models import WeightLog
from workouts.models import Workout, WorkoutHistory

User = get_user_model()


class UserDashboardView(APIView):
    """
    GET /api/dashboard/ - aggregated data for the logged-in user's dashboard:
    welcome message, current weight, BMI, BMR, TDEE, macros, health score, streak, workout summary.
    """

    permission_classes = [IsAuthenticated]

    def get(self, request):
        user = request.user
        today = date.today()
        profile, _ = Profile.objects.get_or_create(user=user)

        # Trigger badge evaluation silently
        evaluate_user_badges(user)

        today_water = (
            WaterLog.objects.filter(user=user, date=today).aggregate(total=Sum("amount_ml"))["total"]
            or 0
        )
        today_meals = Meal.objects.filter(user=user, date=today)
        today_calories = today_meals.aggregate(total=Sum("calories"))["total"] or 0
        today_protein = today_meals.aggregate(total=Sum("protein_g"))["total"] or 0.0
        today_carbs = today_meals.aggregate(total=Sum("carbs_g"))["total"] or 0.0
        today_fats = today_meals.aggregate(total=Sum("fats_g"))["total"] or 0.0
        today_fiber = today_meals.aggregate(total=Sum("fiber_g"))["total"] or 0.0

        workouts_completed_total = WorkoutHistory.objects.filter(user=user).count()
        workouts_completed_this_week = WorkoutHistory.objects.filter(
            user=user, completed_at__date__gte=today - timedelta(days=7)
        ).count()
        latest_weight = WeightLog.objects.filter(user=user).order_by("-date").first()

        unlocked_badges_count = UserBadge.objects.filter(user=user).count()

        # Streak calculation
        streak = 0
        cur_date = today
        while True:
            had_activity = (
                Meal.objects.filter(user=user, date=cur_date).exists()
                or WaterLog.objects.filter(user=user, date=cur_date).exists()
                or WorkoutHistory.objects.filter(user=user, completed_at__date=cur_date).exists()
                or WeightLog.objects.filter(user=user, date=cur_date).exists()
            )
            if had_activity:
                streak += 1
                cur_date -= timedelta(days=1)
            else:
                break

        # Health Score (0-100)
        cal_score = min(1.0, today_calories / max(1, profile.target_calories)) * 30
        water_score = min(1.0, today_water / max(1, profile.target_water_ml)) * 30
        workout_score = min(1.0, workouts_completed_this_week / max(1, profile.weekly_workout_goal)) * 25
        weight_score = 15 if latest_weight else 5
        health_score = int(min(100, cal_score + water_score + workout_score + weight_score))

        # Health Insights generator
        insights = []
        if today_water < profile.target_water_ml:
            rem = profile.target_water_ml - today_water
            insights.append({
                "type": "warning",
                "title": "Hydration Reminder",
                "message": f"You need {rem}ml more water to reach your daily goal of {profile.target_water_ml}ml."
            })
        else:
            insights.append({
                "type": "success",
                "title": "Hydration Goal Hit!",
                "message": f"Great job hitting your daily water target of {profile.target_water_ml}ml."
            })

        if today_protein < profile.target_protein_g:
            rem_p = round(profile.target_protein_g - today_protein, 1)
            insights.append({
                "type": "info",
                "title": "Protein Intake",
                "message": f"Aim for {rem_p}g more protein to support muscle recovery and satiety."
            })
        else:
            insights.append({
                "type": "success",
                "title": "Protein Target Reached",
                "message": "Excellent protein fueling today!"
            })

        if workouts_completed_this_week < profile.weekly_workout_goal:
            rem_w = profile.weekly_workout_goal - workouts_completed_this_week
            insights.append({
                "type": "info",
                "title": "Weekly Workouts",
                "message": f"You are {rem_w} workout(s) away from your weekly goal of {profile.weekly_workout_goal}."
            })

        return Response({
            "welcome_message": f"Welcome back, {user.first_name or user.username}!",
            "current_weight_kg": profile.weight_kg,
            "target_weight_kg": profile.target_weight_kg,
            "height_cm": profile.height_cm,
            "age": profile.age,
            "gender": profile.gender,
            "activity_level": profile.activity_level,
            "fitness_goal": profile.fitness_goal,
            "bmi": profile.bmi,
            "bmi_category": profile.bmi_category,
            "bmr": profile.bmr,
            "tdee": profile.tdee,
            "health_score": health_score,
            "active_streak_days": streak,
            "unlocked_badges_count": unlocked_badges_count,
            "targets": {
                "calories": profile.target_calories,
                "protein_g": profile.target_protein_g,
                "carbs_g": profile.target_carbs_g,
                "fats_g": profile.target_fats_g,
                "fiber_g": profile.target_fiber_g,
                "water_ml": profile.target_water_ml,
                "step_goal": profile.daily_step_goal,
                "weekly_workout_goal": profile.weekly_workout_goal,
            },
            "today_actuals": {
                "water_ml": today_water,
                "calories": today_calories,
                "protein_g": round(today_protein, 1),
                "carbs_g": round(today_carbs, 1),
                "fats_g": round(today_fats, 1),
                "fiber_g": round(today_fiber, 1),
            },
            "workout_summary": {
                "total_completed": workouts_completed_total,
                "completed_this_week": workouts_completed_this_week,
                "last_completed": (
                    WorkoutHistory.objects.filter(user=user)
                    .order_by("-completed_at")
                    .values("workout__title", "completed_at")
                    .first()
                ),
            },
            "latest_weight_log": (
                {"weight_kg": latest_weight.weight_kg, "date": latest_weight.date}
                if latest_weight
                else None
            ),
            "health_insights": insights,
        })


class AnalyticsDashboardView(APIView):
    """GET /api/dashboard/analytics/?days=7 - historical data for charts."""

    permission_classes = [IsAuthenticated]

    def get(self, request):
        user = request.user
        num_days = int(request.query_params.get("days", 7))
        today = date.today()
        start_date = today - timedelta(days=num_days - 1)

        dates = [(start_date + timedelta(days=i)) for i in range(num_days)]
        daily_trends = []

        for d in dates:
            d_meals = Meal.objects.filter(user=user, date=d)
            cals = d_meals.aggregate(total=Sum("calories"))["total"] or 0
            prot = d_meals.aggregate(total=Sum("protein_g"))["total"] or 0.0
            carbs = d_meals.aggregate(total=Sum("carbs_g"))["total"] or 0.0
            fats = d_meals.aggregate(total=Sum("fats_g"))["total"] or 0.0

            water = (
                WaterLog.objects.filter(user=user, date=d).aggregate(total=Sum("amount_ml"))["total"]
                or 0
            )
            workout_count = WorkoutHistory.objects.filter(user=user, completed_at__date=d).count()
            weight_entry = WeightLog.objects.filter(user=user, date=d).first()

            daily_trends.append({
                "date": d.strftime("%b %d"),
                "calories": cals,
                "protein_g": round(prot, 1),
                "carbs_g": round(carbs, 1),
                "fats_g": round(fats, 1),
                "water_ml": water,
                "workouts": workout_count,
                "weight_kg": weight_entry.weight_kg if weight_entry else None,
            })

        return Response({"days": num_days, "trends": daily_trends})


class AdminDashboardView(APIView):
    """GET /api/dashboard/admin/ - platform-wide statistics for admins."""

    permission_classes = [IsAdminRole]

    def get(self, request):
        return Response(
            {
                "total_users": User.objects.count(),
                "total_admins": User.objects.filter(role="admin").count(),
                "total_workouts": Workout.objects.count(),
                "total_workouts_completed": WorkoutHistory.objects.count(),
                "total_meals_logged": Meal.objects.count(),
                "total_weight_logs": WeightLog.objects.count(),
                "workouts_by_category": list(
                    Workout.objects.values("category").annotate(count=Count("id"))
                ),
                "most_completed_workouts": list(
                    WorkoutHistory.objects.values("workout__title")
                    .annotate(count=Count("id"))
                    .order_by("-count")[:5]
                ),
            }
        )

