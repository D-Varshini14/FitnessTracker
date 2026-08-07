from django.conf import settings
from django.db import models


class Badge(models.Model):
    name = models.CharField(max_length=100)
    code = models.CharField(max_length=50, unique=True)
    description = models.TextField()
    icon = models.CharField(max_length=50, default="trophy")
    category = models.CharField(max_length=30, default="general")
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.name


class UserBadge(models.Model):
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="badges"
    )
    badge = models.ForeignKey(Badge, on_delete=models.CASCADE, related_name="unlocked_users")
    unlocked_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ["user", "badge"]
        ordering = ["-unlocked_at"]

    def __str__(self):
        return f"{self.user.username} - {self.badge.name}"


class Challenge(models.Model):
    class Category(models.TextChoices):
        WORKOUT = "workout", "Workout"
        HYDRATION = "hydration", "Hydration"
        NUTRITION = "nutrition", "Nutrition"
        WEIGHT = "weight", "Weight Tracking"

    title = models.CharField(max_length=150)
    description = models.TextField()
    category = models.CharField(max_length=20, choices=Category.choices)
    target_value = models.PositiveIntegerField(help_text="Target goal amount (e.g. 5 workouts, 3000ml water)")
    unit = models.CharField(max_length=30, default="units")
    duration_days = models.PositiveIntegerField(default=7)
    reward_badge = models.ForeignKey(Badge, on_delete=models.SET_NULL, null=True, blank=True)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.title


class UserChallenge(models.Model):
    class Status(models.TextChoices):
        IN_PROGRESS = "in_progress", "In Progress"
        COMPLETED = "completed", "Completed"

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="challenges"
    )
    challenge = models.ForeignKey(Challenge, on_delete=models.CASCADE, related_name="user_entries")
    progress = models.PositiveIntegerField(default=0)
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.IN_PROGRESS)
    joined_at = models.DateTimeField(auto_now_add=True)
    completed_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        unique_together = ["user", "challenge"]
        ordering = ["-joined_at"]

    def __str__(self):
        return f"{self.user.username} - {self.challenge.title} ({self.status})"
