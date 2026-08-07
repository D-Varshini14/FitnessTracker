from rest_framework import serializers

from .models import Profile


class ProfileSerializer(serializers.ModelSerializer):
    bmi = serializers.ReadOnlyField()
    bmi_category = serializers.ReadOnlyField()
    bmr = serializers.ReadOnlyField()
    tdee = serializers.ReadOnlyField()
    target_calories = serializers.ReadOnlyField()
    target_protein_g = serializers.ReadOnlyField()
    target_carbs_g = serializers.ReadOnlyField()
    target_fats_g = serializers.ReadOnlyField()
    target_fiber_g = serializers.ReadOnlyField()
    target_water_ml = serializers.ReadOnlyField()
    username = serializers.ReadOnlyField(source="user.username")
    email = serializers.ReadOnlyField(source="user.email")

    class Meta:
        model = Profile
        fields = [
            "id",
            "username",
            "email",
            "height_cm",
            "weight_kg",
            "target_weight_kg",
            "age",
            "gender",
            "activity_level",
            "fitness_goal",
            "daily_step_goal",
            "weekly_workout_goal",
            "bmi",
            "bmi_category",
            "bmr",
            "tdee",
            "target_calories",
            "target_protein_g",
            "target_carbs_g",
            "target_fats_g",
            "target_fiber_g",
            "target_water_ml",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "created_at", "updated_at"]

