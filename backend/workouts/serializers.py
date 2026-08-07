from rest_framework import serializers

from .models import Workout, WorkoutHistory


class WorkoutSerializer(serializers.ModelSerializer):
    class Meta:
        model = Workout
        fields = [
            "id",
            "title",
            "description",
            "category",
            "difficulty",
            "duration_minutes",
            "calories_burned",
            "image_url",
            "is_active",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "created_at", "updated_at"]


class WorkoutHistorySerializer(serializers.ModelSerializer):
    workout_title = serializers.ReadOnlyField(source="workout.title")
    workout_category = serializers.ReadOnlyField(source="workout.category")
    calories_burned = serializers.ReadOnlyField(source="workout.calories_burned")

    class Meta:
        model = WorkoutHistory
        fields = [
            "id",
            "workout",
            "workout_title",
            "workout_category",
            "calories_burned",
            "status",
            "completed_at",
            "notes",
        ]
        read_only_fields = ["id", "completed_at"]

    def create(self, validated_data):
        validated_data["user"] = self.context["request"].user
        return super().create(validated_data)
