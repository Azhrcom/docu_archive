from django.urls import path
from . import views

urlpatterns = [
    # Root & Health
    path('', views.api_root, name='api-root'),
    path('health/', views.health_check, name='health-check'),
    
    # Documents
    path('documents/', views.document_list, name='document-list'),
    path('documents/<uuid:pk>/', views.document_detail, name='document-detail'),
    path('documents/search/', views.search_documents, name='document-search'),
    path('documents/statistics/', views.document_statistics, name='document-statistics'),
    
    # Upload
    path('upload/', views.upload_document, name='upload-document'),
    
    # Categories
    path('categories/', views.category_list, name='category-list'),
    
    # Tags
    path('tags/', views.tag_list, name='tag-list'),
    
    # Comments
    path('documents/<uuid:document_id>/comments/', views.comment_list, name='comment-list'),
]
