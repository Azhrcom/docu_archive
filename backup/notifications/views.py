from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_notifications(request):
    """Get user's notifications"""
    return Response({
        'notifications': [],
        'unread_count': 0,
        'message': 'Notifications endpoint'
    })

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def mark_as_read(request, notification_id):
    """Mark a notification as read"""
    return Response({
        'message': 'Notification marked as read'
    })

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def mark_all_read(request):
    """Mark all notifications as read"""
    return Response({
        'message': 'All notifications marked as read'
    })
