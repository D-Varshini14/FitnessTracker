from datetime import datetime
from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Badge, UserBadge, Challenge, UserChallenge
from .serializers import (
    BadgeSerializer,
    UserBadgeSerializer,
    ChallengeSerializer,
    UserChallengeSerializer,
)
from .services import evaluate_user_badges


class BadgeListView(APIView):
    """GET /api/challenges/badges/ - List all system badges and current user unlocked status."""

    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        evaluate_user_badges(request.user)
        badges = Badge.objects.all()
        user_badge_ids = set(
            UserBadge.objects.filter(user=request.user).values_list("badge_id", flat=True)
        )
        data = []
        for b in badges:
            b_data = BadgeSerializer(b).data
            b_data["unlocked"] = b.id in user_badge_ids
            data.append(b_data)
        return Response(data)


class ChallengeListView(generics.ListAPIView):
    """GET /api/challenges/ - List active challenges."""

    serializer_class = ChallengeSerializer
    permission_classes = [permissions.IsAuthenticated]
    queryset = Challenge.objects.filter(is_active=True)


class MyChallengesView(APIView):
    """GET /api/challenges/my/ - List logged-in user's joined challenges."""

    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        user_challenges = UserChallenge.objects.filter(user=request.user)
        serializer = UserChallengeSerializer(user_challenges, many=True)
        return Response(serializer.data)


class JoinChallengeView(APIView):
    """POST /api/challenges/{id}/join/ - Join a challenge."""

    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, pk):
        try:
            challenge = Challenge.objects.get(pk=pk, is_active=True)
        except Challenge.DoesNotExist:
            return Response({"error": "Challenge not found"}, status=status.HTTP_404_NOT_FOUND)

        uc, created = UserChallenge.objects.get_or_create(
            user=request.user, challenge=challenge
        )
        serializer = UserChallengeSerializer(uc)
        return Response(serializer.data, status=status.HTTP_201_CREATED if created else status.HTTP_200_OK)


class EvaluateBadgesView(APIView):
    """POST /api/challenges/evaluate/ - Manually trigger badge evaluation."""

    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        newly_unlocked = evaluate_user_badges(request.user)
        return Response({
            "message": f"Evaluated badges successfully.",
            "newly_unlocked": newly_unlocked
        })
