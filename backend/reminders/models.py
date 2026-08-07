from django.conf import settings
from django.db import models


class Reminder(models.Model):
    class ReminderType(models.TextChoices):
        WATER = "water", "Hydration Warning"
        WORKOUT = "workout", "Workout Session"
        MEAL = "meal", "Meal Log Reminder"
        WEIGH_IN = "weigh_in", "Weigh-in Check"
        STRETCHING = "stretching", "Stretching / Break"

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="reminders"
    )
    title = models.CharField(max_length=150)
    reminder_type = models.CharField(
        max_length=20, choices=ReminderType.choices, default=ReminderType.WATER
    )
    time = models.TimeField()
    days = models.CharField(
        max_length=100, default="Mon,Tue,Wed,Thu,Fri,Sat,Sun", help_text="Comma-separated days"
    )
    is_enabled = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["time"]

    def __str__(self):
        return f"{self.user.username} - {self.title} ({self.time})"
