from django.urls import path

from .views import AdminDashboardView, UserDashboardView, AnalyticsDashboardView

urlpatterns = [
    path("", UserDashboardView.as_view(), name="user-dashboard"),
    path("analytics/", AnalyticsDashboardView.as_view(), name="analytics-dashboard"),
    path("admin/", AdminDashboardView.as_view(), name="admin-dashboard"),
]

