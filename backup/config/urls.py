from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static
from django.http import JsonResponse

def home(request):
    return JsonResponse({
        'message': 'DocArchive API',
        'version': '2.0.0',
        'status': 'running',
        'endpoints': {
            'api': '/api/',
            'admin': '/admin/',
            'documents': '/api/documents/',
            'users': '/api/users/',
            'health': '/api/health/',
        },
        'credentials': {
            'username': 'admin',
            'password': 'admin123'
        }
    })

urlpatterns = [
    path('', home),
    path('admin/', admin.site.urls),
    path('api/', include('documents.urls')),
    path('api/users/', include('users.urls')),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
    urlpatterns += static(settings.STATIC_URL, document_root=settings.STATIC_ROOT)
