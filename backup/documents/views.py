from django.shortcuts import render
from django.http import JsonResponse, HttpResponse
from django.views.decorators.csrf import csrf_exempt
from django.contrib.auth.decorators import login_required
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.response import Response
from rest_framework import status
from django.db.models import Q
import json
import os
import uuid
from datetime import datetime
from .models import Document
from .serializers import DocumentSerializer

def home(request):
    """Home page with API documentation"""
    doc_count = Document.objects.filter(is_deleted=False).count() if hasattr(Document, 'objects') else 0
    return render(request, 'index.html', {'doc_count': doc_count})

@api_view(['GET'])
@permission_classes([AllowAny])
def api_root(request):
    """API root endpoint showing available endpoints"""
    doc_count = Document.objects.filter(is_deleted=False).count() if hasattr(Document, 'objects') else 0
    return Response({
        'name': 'DocArchive API',
        'version': '2.0.0',
        'status': 'running',
        'documentation': 'http://localhost:8000/api/',
        'total_documents': doc_count,
        'endpoints': {
            'documents': {
                'list': '/api/documents/',
                'create': '/api/documents/',
                'detail': '/api/documents/{id}/',
                'search': '/api/documents/search/',
                'statistics': '/api/documents/statistics/',
            },
            'categories': '/api/categories/',
            'tags': '/api/tags/',
            'comments': '/api/comments/',
            'versions': '/api/versions/',
            'upload': '/api/upload/',
            'health': '/api/health/',
        },
        'default_credentials': {
            'username': 'admin',
            'password': 'admin123'
        }
    })

@api_view(['GET'])
@permission_classes([AllowAny])
def health_check(request):
    """Health check endpoint"""
    doc_count = Document.objects.filter(is_deleted=False).count() if hasattr(Document, 'objects') else 0
    return Response({
        'status': 'healthy',
        'database': 'connected',
        'server': 'running',
        'documents': doc_count,
        'timestamp': datetime.now().isoformat()
    })

@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])
def document_list(request):
    """List all documents or create a new one"""
    if request.method == 'GET':
        documents = Document.objects.filter(is_deleted=False) if hasattr(Document, 'objects') else []
        serializer = DocumentSerializer(documents, many=True)
        return Response({
            'documents': serializer.data,
            'count': len(documents) if hasattr(documents, 'count') else 0,
            'message': f'Found {len(documents) if hasattr(documents, "count") else 0} documents'
        })
    
    elif request.method == 'POST':
        serializer = DocumentSerializer(data=request.data)
        if serializer.is_valid():
            document = serializer.save(uploaded_by=request.user)
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

@api_view(['GET', 'PUT', 'DELETE'])
@permission_classes([IsAuthenticated])
def document_detail(request, pk):
    """Get, update or delete a specific document"""
    try:
        document = Document.objects.get(pk=pk, is_deleted=False)
    except Document.DoesNotExist:
        return Response({'error': 'Document not found'}, status=status.HTTP_404_NOT_FOUND)
    
    if request.method == 'GET':
        serializer = DocumentSerializer(document)
        return Response(serializer.data)
    
    elif request.method == 'PUT':
        serializer = DocumentSerializer(document, data=request.data, partial=True)
        if serializer.is_valid():
            document = serializer.save(last_modified_by=request.user)
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    
    elif request.method == 'DELETE':
        document.is_deleted = True
        document.deleted_at = datetime.now()
        document.save()
        return Response({'message': 'Document deleted successfully'}, status=status.HTTP_204_NO_CONTENT)

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def search_documents(request):
    """Advanced document search"""
    query = request.query_params.get('q', '')
    doc_type = request.query_params.get('type')
    status_filter = request.query_params.get('status')
    date_from = request.query_params.get('date_from')
    date_to = request.query_params.get('date_to')
    
    documents = Document.objects.filter(is_deleted=False) if hasattr(Document, 'objects') else []
    
    if query:
        documents = documents.filter(
            Q(title__icontains=query) |
            Q(document_number__icontains=query) |
            Q(description__icontains=query)
        )
    
    if doc_type:
        documents = documents.filter(document_type=doc_type)
    if status_filter:
        documents = documents.filter(status=status_filter)
    if date_from:
        documents = documents.filter(document_date__gte=date_from)
    if date_to:
        documents = documents.filter(document_date__lte=date_to)
    
    serializer = DocumentSerializer(documents, many=True)
    return Response({
        'results': serializer.data,
        'count': len(documents) if hasattr(documents, 'count') else 0,
        'query': query
    })

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def document_statistics(request):
    """Get document statistics"""
    total = Document.objects.filter(is_deleted=False).count() if hasattr(Document, 'objects') else 0
    
    by_type = {}
    if hasattr(Document, 'objects'):
        for doc_type in Document.DOCUMENT_TYPES:
            count = Document.objects.filter(document_type=doc_type[0], is_deleted=False).count()
            if count > 0:
                by_type[doc_type[1]] = count
    
    by_status = {}
    if hasattr(Document, 'objects'):
        for status in Document.STATUS_CHOICES:
            count = Document.objects.filter(status=status[0], is_deleted=False).count()
            if count > 0:
                by_status[status[1]] = count
    
    return Response({
        'total_documents': total,
        'by_type': by_type,
        'by_status': by_status,
        'total_size': Document.objects.aggregate(total=sum('file_size'))['total'] if hasattr(Document, 'objects') else 0
    })

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def upload_document(request):
    """Upload a document file"""
    if 'file' not in request.FILES:
        return Response({'error': 'No file provided'}, status=status.HTTP_400_BAD_REQUEST)
    
    file = request.FILES['file']
    
    # Create document
    document = Document.objects.create(
        title=request.data.get('title', file.name),
        document_number=f"DOC-{datetime.now().strftime('%Y%m%d')}-{uuid.uuid4().hex[:6].upper()}",
        document_date=datetime.now().date(),
        file_path=file,
        file_size=file.size,
        file_extension=os.path.splitext(file.name)[1].lower()[1:],
        mime_type=file.content_type,
        uploaded_by=request.user,
        status='PENDING'
    )
    
    serializer = DocumentSerializer(document)
    return Response(serializer.data, status=status.HTTP_201_CREATED)

@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])
def category_list(request):
    """List or create categories"""
    # Placeholder - implement when Category model is created
    return Response({
        'message': 'Categories endpoint',
        'categories': []
    })

@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])
def tag_list(request):
    """List or create tags"""
    # Placeholder - implement when Tag model is created
    return Response({
        'message': 'Tags endpoint',
        'tags': []
    })

@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])
def comment_list(request, document_id):
    """Get or create comments for a document"""
    # Placeholder - implement when Comment model is created
    return Response({
        'message': 'Comments endpoint',
        'comments': []
    })
