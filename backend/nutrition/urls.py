from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .views import MealViewSet, WaterLogViewSet

router = DefaultRouter()
router.register("meals", MealViewSet, basename="meal")
router.register("water", WaterLogViewSet, basename="water-log")

urlpatterns = [
    path("", include(router.urls)),
]
