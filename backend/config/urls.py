from django.contrib import admin
from django.urls import path, include
from django.http import JsonResponse
from users.views import test_view

def home(request):
    response = JsonResponse({
        'message': 'DocArchive API',
        'status': 'running',
        'endpoints': {
            'api_root': '/api/',
            'test': '/api/test/',
            'login': '/api/users/login/',
            'admin': '/admin/'
        },
        'documentation': 'http://localhost:8000/api/',
        'default_credentials': {
            'username': 'admin',
            'password': 'admin123'
        }
    })
    response['Access-Control-Allow-Origin'] = '*'
    return response

def api_root(request):
    response = JsonResponse({
        'message': 'DocArchive API Root',
        'version': '2.0.0',
        'status': 'running',
        'endpoints': {
            'test': '/api/test/',
            'login': '/api/users/login/',
            'admin': '/admin/'
        },
        'credentials': {
            'username': 'admin',
            'password': 'admin123'
        }
    })
    response['Access-Control-Allow-Origin'] = '*'
    return response

urlpatterns = [
    path('', home, name='home'),
    path('api/', api_root, name='api-root'),
    path('admin/', admin.site.urls),
    path('api/test/', test_view, name='test'),
    path('api/users/', include('users.urls')),
]
