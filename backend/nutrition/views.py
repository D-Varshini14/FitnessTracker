from rest_framework import permissions, viewsets

from .models import Meal, WaterLog
from .serializers import MealSerializer, WaterLogSerializer


class MealViewSet(viewsets.ModelViewSet):
    """CRUD for the current user's meals. GET supports ?date=YYYY-MM-DD filter."""

    serializer_class = MealSerializer
    permission_classes = [permissions.IsAuthenticated]
    filterset_fields = ["date", "meal_type"]

    def get_queryset(self):
        return Meal.objects.filter(user=self.request.user)


class WaterLogViewSet(viewsets.ModelViewSet):
    """CRUD for the current user's water intake logs."""

    serializer_class = WaterLogSerializer
    permission_classes = [permissions.IsAuthenticated]
    filterset_fields = ["date"]

    def get_queryset(self):
        return WaterLog.objects.filter(user=self.request.user)
