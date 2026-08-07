from django.urls import path

from .views import (
    BadgeListView,
    ChallengeListView,
    MyChallengesView,
    JoinChallengeView,
    EvaluateBadgesView,
)

urlpatterns = [
    path("", ChallengeListView.as_view(), name="challenge-list"),
    path("badges/", BadgeListView.as_view(), name="badge-list"),
    path("my/", MyChallengesView.as_view(), name="my-challenges"),
    path("<int:pk>/join/", JoinChallengeView.as_view(), name="join-challenge"),
    path("evaluate/", EvaluateBadgesView.as_view(), name="evaluate-badges"),
]
