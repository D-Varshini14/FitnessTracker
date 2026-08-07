from django.conf import settings
from django.db import models


class Workout(models.Model):
    class Category(models.TextChoices):
        CARDIO = "cardio", "Cardio"
        STRENGTH = "strength", "Strength"
        YOGA = "yoga", "Yoga"

    class Difficulty(models.TextChoices):
        BEGINNER = "beginner", "Beginner"
        INTERMEDIATE = "intermediate", "Intermediate"
        ADVANCED = "advanced", "Advanced"

    title = models.CharField(max_length=150)
    description = models.TextField(blank=True)
    category = models.CharField(max_length=20, choices=Category.choices)
    difficulty = models.CharField(
        max_length=20, choices=Difficulty.choices, default=Difficulty.BEGINNER
    )
    duration_minutes = models.PositiveIntegerField(default=30)
    calories_burned = models.PositiveIntegerField(default=0, help_text="Estimated calories burned")
    image_url = models.URLField(blank=True)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["category", "title"]

    def __str__(self):
        return self.title


class WorkoutHistory(models.Model):
    class Status(models.TextChoices):
        COMPLETED = "completed", "Completed"

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="workout_history"
    )
    workout = models.ForeignKey(Workout, on_delete=models.CASCADE, related_name="history_entries")
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.COMPLETED)
    completed_at = models.DateTimeField(auto_now_add=True)
    notes = models.CharField(max_length=255, blank=True)

    class Meta:
        ordering = ["-completed_at"]
        verbose_name_plural = "Workout histories"

    def __str__(self):
        return f"{self.user.username} - {self.workout.title} ({self.completed_at:%Y-%m-%d})"
