from django.contrib.auth import get_user_model
from rest_framework import serializers
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer

from profiles.models import Profile

User = get_user_model()


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ["id", "username", "email", "first_name", "last_name", "role", "date_joined"]
        read_only_fields = ["id", "role", "date_joined"]


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=8)
    height_cm = serializers.FloatField(write_only=True, required=False, allow_null=True)
    weight_kg = serializers.FloatField(write_only=True, required=False, allow_null=True)
    target_weight_kg = serializers.FloatField(write_only=True, required=False, allow_null=True)
    age = serializers.IntegerField(write_only=True, required=False, allow_null=True)
    gender = serializers.CharField(write_only=True, required=False, allow_blank=True)
    activity_level = serializers.CharField(write_only=True, required=False, allow_blank=True)
    fitness_goal = serializers.CharField(write_only=True, required=False, allow_blank=True)
    daily_step_goal = serializers.IntegerField(write_only=True, required=False)
    weekly_workout_goal = serializers.IntegerField(write_only=True, required=False)

    class Meta:
        model = User
        fields = [
            "id",
            "username",
            "email",
            "password",
            "first_name",
            "last_name",
            "height_cm",
            "weight_kg",
            "target_weight_kg",
            "age",
            "gender",
            "activity_level",
            "fitness_goal",
            "daily_step_goal",
            "weekly_workout_goal",
        ]

    def create(self, validated_data):
        profile_fields = {
            "height_cm": validated_data.pop("height_cm", None),
            "weight_kg": validated_data.pop("weight_kg", None),
            "target_weight_kg": validated_data.pop("target_weight_kg", None),
            "age": validated_data.pop("age", None),
            "gender": validated_data.pop("gender", ""),
            "activity_level": validated_data.pop("activity_level", Profile.ActivityLevel.MODERATE),
            "fitness_goal": validated_data.pop("fitness_goal", Profile.FitnessGoal.MAINTENANCE),
            "daily_step_goal": validated_data.pop("daily_step_goal", 10000),
            "weekly_workout_goal": validated_data.pop("weekly_workout_goal", 4),
        }
        password = validated_data.pop("password")
        user = User(**validated_data)
        user.set_password(password)
        user.save()
        clean_profile = {k: v for k, v in profile_fields.items() if v is not None and v != ""}
        Profile.objects.update_or_create(user=user, defaults=clean_profile)
        return user


class CustomTokenObtainPairSerializer(TokenObtainPairSerializer):
    """Adds basic user info to the JWT response payload."""

    def validate(self, attrs):
        data = super().validate(attrs)
        data["user"] = UserSerializer(self.user).data
        return data
