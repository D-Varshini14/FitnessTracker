from django.contrib import admin

from .models import Profile


@admin.register(Profile)
class ProfileAdmin(admin.ModelAdmin):
    list_display = ["user", "height_cm", "weight_kg", "age", "gender", "bmi"]
    search_fields = ["user__username", "user__email"]
