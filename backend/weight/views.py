from rest_framework import permissions, viewsets

from profiles.models import Profile

from .models import WeightLog
from .serializers import WeightLogSerializer


class WeightLogViewSet(viewsets.ModelViewSet):
    """
    CRUD for the current user's weight history.
    Saving a log also updates the user's current weight on their Profile.
    """

    serializer_class = WeightLogSerializer
    permission_classes = [permissions.IsAuthenticated]
    filterset_fields = ["date"]

    def get_queryset(self):
        return WeightLog.objects.filter(user=self.request.user)

    def perform_create(self, serializer):
        instance = serializer.save()
        self._sync_profile_weight(instance)

    def perform_update(self, serializer):
        instance = serializer.save()
        self._sync_profile_weight(instance)

    def _sync_profile_weight(self, log_entry):
        latest = WeightLog.objects.filter(user=log_entry.user).order_by("-date").first()
        if latest:
            Profile.objects.update_or_create(
                user=log_entry.user, defaults={"weight_kg": latest.weight_kg}
            )
