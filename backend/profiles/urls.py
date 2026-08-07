from django.urls import path

from .views import MyProfileView, NutritionRecommendationsView

urlpatterns = [
    path("me/", MyProfileView.as_view(), name="my-profile"),
    path("recommendations/", NutritionRecommendationsView.as_view(), name="nutrition-recommendations"),
]

