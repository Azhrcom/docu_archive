from django.contrib.auth import authenticate, login
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
import json

def cors_response(data=None, status=200):
    """Helper to create CORS-enabled responses"""
    response = JsonResponse(data, status=status)
    response['Access-Control-Allow-Origin'] = '*'
    response['Access-Control-Allow-Methods'] = 'GET, POST, OPTIONS'
    response['Access-Control-Allow-Headers'] = 'Content-Type'
    return response

def test_view(request):
    """Test endpoint"""
    return cors_response({'message': 'API test successful!'})

@csrf_exempt
def login_view(request):
    """Handle login with CORS support"""
    
    # Handle preflight OPTIONS request
    if request.method == 'OPTIONS':
        return cors_response({})
    
    if request.method != 'POST':
        return cors_response({'error': 'Method not allowed'}, 405)
    
    try:
        data = json.loads(request.body)
        username = data.get('username')
        password = data.get('password')
        
        if not username or not password:
            return cors_response({'error': 'Username and password required'}, 400)
        
        user = authenticate(username=username, password=password)
        
        if user is None:
            return cors_response({'error': 'Invalid credentials'}, 401)
        
        login(request, user)
        
        return cors_response({
            'success': True,
            'message': 'Login successful',
            'user': {
                'id': user.id,
                'username': user.username,
                'email': user.email
            }
        })
        
    except json.JSONDecodeError:
        return cors_response({'error': 'Invalid JSON'}, 400)
    except Exception as e:
        return cors_response({'error': str(e)}, 500)
