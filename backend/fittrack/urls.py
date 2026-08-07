from django.contrib import admin
from django.urls import include, path

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/auth/", include("accounts.urls")),
    path("api/profile/", include("profiles.urls")),
    path("api/workouts/", include("workouts.urls")),
    path("api/nutrition/", include("nutrition.urls")),
    path("api/weight/", include("weight.urls")),
    path("api/dashboard/", include("dashboard.urls")),
    path("api/challenges/", include("challenges.urls")),
    path("api/reminders/", include("reminders.urls")),
]

