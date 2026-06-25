from django.urls import path
from . import views

urlpatterns = [
    path('', views.get_notifications, name='notifications'),
    path('<int:notification_id>/read/', views.mark_as_read, name='mark-read'),
    path('mark-all-read/', views.mark_all_read, name='mark-all-read'),
]
