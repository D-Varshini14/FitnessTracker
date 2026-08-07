from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .views import WorkoutHistoryViewSet, WorkoutViewSet

router = DefaultRouter()
router.register("history", WorkoutHistoryViewSet, basename="workout-history")
router.register("", WorkoutViewSet, basename="workout")

urlpatterns = [
    path("", include(router.urls)),
]
