from django.urls import path
from . import views

urlpatterns = [
    path('', views.ai_endpoint, name='ai-endpoint'),
]
