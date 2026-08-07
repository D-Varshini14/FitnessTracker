from django.contrib import admin

from .models import Meal, WaterLog


@admin.register(Meal)
class MealAdmin(admin.ModelAdmin):
    list_display = ["name", "user", "meal_type", "calories", "date"]
    list_filter = ["meal_type", "date"]


@admin.register(WaterLog)
class WaterLogAdmin(admin.ModelAdmin):
    list_display = ["user", "amount_ml", "date"]
    list_filter = ["date"]
