from django.urls import path
from . import views

app_name = 'documents'

urlpatterns = [
    path('', views.dashboard, name='dashboard'),
    path('documents/', views.DocumentListView.as_view(), name='list'),
    path('documents/upload/', views.DocumentUploadView.as_view(), name='upload'),
    path('documents/<int:pk>/', views.DocumentDetailView.as_view(), name='detail'),
    path('documents/<int:pk>/edit/', views.DocumentUpdateView.as_view(), name='edit'),
    path('documents/<int:pk>/delete/', views.DocumentDeleteView.as_view(), name='delete'),
    path('documents/<int:pk>/favorite/', views.toggle_favorite, name='toggle_favorite'),
    path('search/', views.search_documents, name='search'),
]
