from rest_framework import permissions, viewsets

from accounts.permissions import IsAdminRole

from .models import Workout, WorkoutHistory
from .serializers import WorkoutHistorySerializer, WorkoutSerializer


class IsAdminOrReadOnly(permissions.BasePermission):
    """Any authenticated user can read; only admins can create/update/delete."""

    def has_permission(self, request, view):
        if request.method in permissions.SAFE_METHODS:
            return bool(request.user and request.user.is_authenticated)
        return bool(
            request.user
            and request.user.is_authenticated
            and (getattr(request.user, "role", None) == "admin" or request.user.is_superuser)
        )


class WorkoutViewSet(viewsets.ModelViewSet):
    """
    GET /api/workouts/            - list workouts (filter by ?category=)
    GET /api/workouts/{id}/       - workout details
    POST/PUT/PATCH/DELETE         - admin only, manage workouts
    """

    queryset = Workout.objects.filter(is_active=True)
    serializer_class = WorkoutSerializer
    permission_classes = [IsAdminOrReadOnly]
    filterset_fields = ["category", "difficulty"]

    def get_queryset(self):
        qs = Workout.objects.all() if self._is_admin() else Workout.objects.filter(is_active=True)
        return qs

    def _is_admin(self):
        user = self.request.user
        return bool(
            user.is_authenticated and (getattr(user, "role", None) == "admin" or user.is_superuser)
        )


class WorkoutHistoryViewSet(viewsets.ModelViewSet):
    """
    GET  /api/workouts/history/         - the current user's workout history
    POST /api/workouts/history/         - mark a workout as completed
    """

    serializer_class = WorkoutHistorySerializer
    permission_classes = [permissions.IsAuthenticated]
    filterset_fields = ["workout"]

    def get_queryset(self):
        return WorkoutHistory.objects.filter(user=self.request.user)
