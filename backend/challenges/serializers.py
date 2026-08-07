from rest_framework import serializers

from .models import Badge, UserBadge, Challenge, UserChallenge


class BadgeSerializer(serializers.ModelSerializer):
    class Meta:
        model = Badge
        fields = ["id", "name", "code", "description", "icon", "category"]


class UserBadgeSerializer(serializers.ModelSerializer):
    badge = BadgeSerializer(read_only=True)

    class Meta:
        model = UserBadge
        fields = ["id", "badge", "unlocked_at"]


class ChallengeSerializer(serializers.ModelSerializer):
    reward_badge = BadgeSerializer(read_only=True)

    class Meta:
        model = Challenge
        fields = [
            "id",
            "title",
            "description",
            "category",
            "target_value",
            "unit",
            "duration_days",
            "reward_badge",
            "is_active",
        ]


class UserChallengeSerializer(serializers.ModelSerializer):
    challenge = ChallengeSerializer(read_only=True)

    class Meta:
        model = UserChallenge
        fields = ["id", "challenge", "progress", "status", "joined_at", "completed_at"]
