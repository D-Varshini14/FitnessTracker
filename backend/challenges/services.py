from datetime import date
from django.db.models import Sum, Count

from workouts.models import WorkoutHistory
from nutrition.models import Meal, WaterLog
from weight.models import WeightLog
from .models import Badge, UserBadge, Challenge, UserChallenge


def evaluate_user_badges(user):
    """Evaluates user milestones and awards earned badges automatically."""
    unlocked_new = []

    # Helper to check and grant
    def award_if_eligible(code):
        badge = Badge.objects.filter(code=code).first()
        if badge and not UserBadge.objects.filter(user=user, badge=badge).exists():
            ub = UserBadge.objects.create(user=user, badge=badge)
            unlocked_new.append(badge.name)

    total_workouts = WorkoutHistory.objects.filter(user=user).count()
    if total_workouts >= 1:
        award_if_eligible("first_workout")
    if total_workouts >= 5:
        award_if_eligible("workout_5")
    if total_workouts >= 10:
        award_if_eligible("workout_10")

    strength_count = WorkoutHistory.objects.filter(user=user, workout__category="strength").count()
    if strength_count >= 3:
        award_if_eligible("iron_lifter")

    cardio_count = WorkoutHistory.objects.filter(user=user, workout__category="cardio").count()
    if cardio_count >= 3:
        award_if_eligible("cardio_crusher")

    max_water_day = (
        WaterLog.objects.filter(user=user)
        .values("date")
        .annotate(total=Sum("amount_ml"))
        .order_by("-total")
        .first()
    )
    if max_water_day and max_water_day["total"] >= 2500:
        award_if_eligible("hydration_hero")

    meals_count = Meal.objects.filter(user=user).count()
    if meals_count >= 5:
        award_if_eligible("nutrition_master")

    weight_count = WeightLog.objects.filter(user=user).count()
    if weight_count >= 3:
        award_if_eligible("weight_tracker")

    return unlocked_new
