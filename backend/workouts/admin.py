from django.contrib import admin

from .models import Workout, WorkoutHistory


@admin.register(Workout)
class WorkoutAdmin(admin.ModelAdmin):
    list_display = ["title", "category", "difficulty", "duration_minutes", "calories_burned", "is_active"]
    list_filter = ["category", "difficulty", "is_active"]
    search_fields = ["title"]


@admin.register(WorkoutHistory)
class WorkoutHistoryAdmin(admin.ModelAdmin):
    list_display = ["user", "workout", "status", "completed_at"]
    list_filter = ["status"]
