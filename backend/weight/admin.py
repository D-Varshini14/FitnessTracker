from django.contrib import admin

from .models import WeightLog


@admin.register(WeightLog)
class WeightLogAdmin(admin.ModelAdmin):
    list_display = ["user", "weight_kg", "date"]
    list_filter = ["date"]
